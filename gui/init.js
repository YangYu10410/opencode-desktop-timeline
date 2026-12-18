"use strict";

// opencode-desktop-timeline GUI part for OpenCode Desktop 2.6.x (Psychoscript/plugin.toml).
// Floating right-edge overlay: no layout space, above the session.
// Port of the original Electron/Solid rail (src/gui.tsx): one tick per user message on the
// right edge, current turn highlighted, hover expands the list (time + summary tooltip),
// click jumps to the message. Long sessions page older user messages from the server.

const plugin = require("@opencode/plugin");
const ui = require("@opencode/ui");

const PAGE_SIZE = 200;
const AUTO_PAGES = 10;
const RAIL_WIDTH = 32;
const RAIL_RIGHT = 14;
const TICKS_WIDTH = 18;
const HOT_ZONE_PAD = 32;
const CARD_WIDTH = 23.5 * 13;
const CARD_PAD = 0.7 * 13;
const CARD_RADIUS = 13;
const ITEM_HEIGHT = 31;
const STATE_HEIGHT = 24;
const MAX_CARD_FRACTION = 0.58;
const BASE_GAP = 0.64 * 13;
const TICK_BUDGET_FRACTION = 0.62;
const TICK_BUDGET_MAX = 640;
const TICK_CHUNK = 64;
const COLLAPSE_DELAY_MS = 120;
const OVERRIDE_TIMEOUT_S = 30;
const JUMP_POLL_S = 0.25;
const JUMP_IDLE_RETRY_MS = 500;
const JUMP_MAX_ATTEMPTS = 16;
const NO_TEXT = "（无文本）";
const STATE_LOADING = "正在加载更早的消息…";
const STATE_ERROR = "加载失败，继续向上滚动重试";

function pad2(value) {
  return value < 10 ? `0${value}` : String(value);
}

function nowMs() {
  return Date.now();
}

function formatTooltip(message, I18n) {
  const raw = String(message.text || NO_TEXT).replace(/\s+/g, " ").trim() || NO_TEXT;
  const text = raw.length > 64 ? `${raw.slice(0, 64)}…` : raw;
  let timeText = "";
  try {
    if (I18n && typeof I18n.Date === "function") {
      timeText = I18n.Date(message.time.created, "dateTime");
    }
  } catch {
    timeText = "";
  }
  if (!timeText) {
    try {
      timeText = new Date(message.time.created).toLocaleString();
    } catch {
      timeText = "";
    }
  }
  if (!timeText) timeText = String(message.time.created || "");
  return `${timeText}  ${text}`;
}

module.exports = plugin.defineWindow((ctx) => {
  const Timeline = ctx.GetService("Timeline");
  const Sessions = ctx.GetService("Sessions");
  const Server = ctx.GetService("Server");
  const I18n = ctx.GetService("I18n");

  const changed = ctx.CreateSignal();
  const histories = new Map();
  const revertSeen = new Map();

  let disposed = false;
  let expanded = false;
  let hoverTrigger = false;
  let hoverCard = false;
  let hoveredId = null;
  let collapseTimer = null;
  let activeOverride = null; // { sessionId, id, index }
  let overrideTimer = null;
  let jumpSeq = 0;
  let openSeq = 0;
  let openFor = { seq: 0, sessionId: undefined, listKey: "", index: undefined, stickActive: true, alignUntil: 0 };
  let cardVisible = null;
  let lastSessionId = undefined;
  let lastView = { sessionId: undefined, users: [], turns: [] };

  ctx.Disposing.Connect(() => {
    disposed = true;
    if (collapseTimer !== null) {
      task.cancel(collapseTimer);
      collapseTimer = null;
    }
    if (overrideTimer !== null) {
      task.cancel(overrideTimer);
      overrideTimer = null;
    }
  });

  // ---------------------------------------------------------------------------
  // Hover expansion state
  // ---------------------------------------------------------------------------

  function cancelCollapse() {
    if (collapseTimer !== null) {
      task.cancel(collapseTimer);
      collapseTimer = null;
    }
  }

  function scheduleCollapse() {
    if (collapseTimer !== null || !expanded) return;
    collapseTimer = task.delay(COLLAPSE_DELAY_MS / 1000, () => {
      collapseTimer = null;
      if (disposed) return;
      if (!hoverTrigger && !hoverCard && expanded) {
        expanded = false;
        hoveredId = null;
        changed.Fire();
      }
    });
  }

  function expand() {
    cancelCollapse();
    if (expanded) return;
    expanded = true;
    openSeq += 1;
    openFor = {
      seq: openSeq,
      sessionId: undefined,
      listKey: "",
      index: undefined,
      stickActive: true,
      alignUntil: 0,
    };
    cardVisible = null;
    changed.Fire();
  }

  function onTriggerHover(event) {
    const entered = !!(event && event.entered);
    if (entered) {
      hoverTrigger = true;
      expand();
    } else {
      hoverTrigger = false;
      scheduleCollapse();
    }
  }

  function onCardHover(event) {
    const entered = !!(event && event.entered);
    if (entered) {
      hoverCard = true;
      cancelCollapse();
    } else {
      hoverCard = false;
      scheduleCollapse();
    }
  }

  // ---------------------------------------------------------------------------
  // History loading (server-side pagination of user messages)
  // ---------------------------------------------------------------------------

  function historyOf(sessionId) {
    let h = histories.get(sessionId);
    if (!h) {
      h = {
        nodes: new Map(),
        cursor: undefined,
        complete: false,
        loading: false,
        pages: 0,
        error: false,
        gen: 0,
        task: undefined,
        queued: false,
      };
      histories.set(sessionId, h);
    }
    return h;
  }

  function resetHistory(sessionId) {
    const h = historyOf(sessionId);
    h.nodes.clear();
    h.cursor = undefined;
    h.complete = false;
    h.loading = false;
    h.pages = 0;
    h.error = false;
    h.gen += 1;
    h.task = undefined;
    h.queued = false;
  }

  function historyLabel(sessionId) {
    const h = histories.get(sessionId);
    if (!h) return "";
    if (h.loading) return STATE_LOADING;
    if (h.error) return STATE_ERROR;
    return "";
  }

  function loadPage(sessionId, serverKey) {
    const h = historyOf(sessionId);
    if (h.loading || h.complete) return Promise.resolve(false);
    const gen = h.gen;
    h.loading = true;
    h.error = false;
    if (!disposed) changed.Fire();

    return (async () => {
      try {
        const query = `limit=${PAGE_SIZE}&type=user` +
          (h.cursor ? `&cursor=${Server.EncodeUri(h.cursor)}` : "&order=desc");
        const path = `/api/session/${Server.EncodeUri(sessionId)}/message?${query}`;
        const res = await Server.RequestAsync(
          "GET",
          path,
          undefined,
          serverKey ? { server: serverKey } : undefined
        );
        if (disposed || h.gen !== gen) return false;
        if (!res || !res.ok) {
          throw new Error(res && res.error ? res.error : `HTTP ${res ? res.status : 0}`);
        }
        const json = res.json;
        const data = json && Array.isArray(json.data) ? json.data : Array.isArray(json) ? json : [];
        let fresh = 0;
        for (const message of data) {
          if (!message || message.type !== "user" || h.nodes.has(message.id)) continue;
          const time = message.time && typeof message.time.created === "number" ? message.time.created : 0;
          h.nodes.set(message.id, {
            id: message.id,
            type: "user",
            text: typeof message.text === "string" ? message.text : "",
            time: { created: time },
          });
          fresh += 1;
        }
        h.pages += 1;
        const next = json && json.cursor && typeof json.cursor.next === "string" ? json.cursor.next : undefined;
        if (!next || fresh === 0) h.complete = true;
        h.cursor = next;
        return !h.complete;
      } catch (error) {
        if (h.gen === gen) {
          h.error = true;
          console.error("[timeline] failed to load history", sessionId, error);
        }
        return false;
      } finally {
        if (h.gen === gen) {
          h.loading = false;
          if (!disposed) changed.Fire();
        }
      }
    })();
  }

  function startLoad(sessionId, serverKey) {
    const h = historyOf(sessionId);
    if (h.complete || h.task) return;
    const gen = h.gen;
    const token = {};
    h.task = token;
    task.spawn(async () => {
      try {
        for (let i = 0; i < AUTO_PAGES; i++) {
          if (disposed || h.gen !== gen) break;
          const more = await loadPage(sessionId, serverKey);
          if (!more || h.gen !== gen) break;
          await task.wait(0);
        }
      } finally {
        if (h.task === token) {
          h.task = undefined;
          if (!disposed) changed.Fire();
        }
      }
    });
  }

  function ensureSession(sessionId) {
    if (!sessionId) return;
    const h = historyOf(sessionId);
    if (h.complete || h.task || h.queued) return;
    const session = Sessions.Get(sessionId);
    const serverKey = session ? session.serverId : undefined;
    h.queued = true;
    task.defer(() => {
      h.queued = false;
      if (!disposed) startLoad(sessionId, serverKey);
    });
  }

  function loadMore(sessionId, serverKey) {
    const h = historyOf(sessionId);
    if (h.loading || h.task || h.complete) return;
    loadPage(sessionId, serverKey);
  }

  // ---------------------------------------------------------------------------
  // Active turn mapping
  // ---------------------------------------------------------------------------

  function resolveActiveIndex(users, turns, activeId) {
    if (users.length === 0) return -1;
    if (!activeId) return 0;
    for (let i = 0; i < users.length; i++) {
      if (users[i].id === activeId) return i;
    }
    if (Array.isArray(turns)) {
      let turnIdx = -1;
      for (let i = 0; i < turns.length; i++) {
        const turn = turns[i];
        if (turn && turn.messageId === activeId) {
          turnIdx = i;
          break;
        }
      }
      if (turnIdx >= 0) {
        let promptId;
        for (let i = turnIdx; i >= 0; i--) {
          const turn = turns[i];
          if (turn && turn.role === "user") {
            promptId = turn.messageId || turn.id;
            break;
          }
        }
        if (promptId) {
          for (let i = 0; i < users.length; i++) {
            if (users[i].id === promptId) return i;
          }
        }
      }
    }
    // Message ids are time-ordered (msg_ + ascending hex); the active message may be an
    // assistant step inside a turn. The current turn is the last user message at or before it.
    let found = -1;
    for (let i = 0; i < users.length; i++) {
      if (users[i].id <= activeId) found = i;
      else break;
    }
    return found >= 0 ? found : 0;
  }

  function clearOverride() {
    activeOverride = null;
    if (overrideTimer !== null) {
      task.cancel(overrideTimer);
      overrideTimer = null;
    }
  }

  function jumpTo(sessionId, messageId, index) {
    if (!messageId) return;
    clearOverride();
    activeOverride = { sessionId, id: messageId, index };
    const token = activeOverride;
    const jumpId = ++jumpSeq;
    overrideTimer = task.delay(OVERRIDE_TIMEOUT_S, () => {
      overrideTimer = null;
      if (activeOverride === token) {
        activeOverride = null;
        if (!disposed) changed.Fire();
      }
    });
    hoveredId = null;
    Timeline.ScrollToMessage(sessionId, messageId, { highlight: false });
    changed.Fire();

    // ScrollToMessage pages older history itself, capped per call; keep calling while the
    // host makes progress or stops before reaching a very old message.
    task.spawn(async () => {
      let attempts = 1;
      let lastTurns = -1;
      let lastProgressAt = nowMs();
      let lastCallAt = nowMs();
      while (!disposed && attempts < JUMP_MAX_ATTEMPTS) {
        await task.wait(JUMP_POLL_S);
        if (disposed || jumpId !== jumpSeq || activeOverride !== token) return;
        if (Timeline.ActiveMessage() === messageId) return;
        const turns = Timeline.Turns(sessionId);
        const count = Array.isArray(turns) ? turns.length : 0;
        const now = nowMs();
        if (count !== lastTurns) {
          lastTurns = count;
          lastProgressAt = now;
        }
        if (now - lastCallAt > JUMP_IDLE_RETRY_MS && now - lastProgressAt > JUMP_IDLE_RETRY_MS) {
          Timeline.ScrollToMessage(sessionId, messageId, { highlight: false });
          lastCallAt = now;
          lastProgressAt = now;
          attempts += 1;
        }
      }
    });
  }

  Timeline.Changed.Connect(() => {
    if (!disposed) changed.Fire();
  });

  Timeline.ActiveMessageChanged.Connect((activeId) => {
    if (disposed) return;
    if (activeOverride) {
      const state = lastView;
      if (state.sessionId === activeOverride.sessionId && activeId) {
        const index = resolveActiveIndex(state.users, state.turns, activeId);
        if (index !== activeOverride.index) {
          clearOverride();
          changed.Fire();
        }
      }
    }
  });

  // ---------------------------------------------------------------------------
  // Render helpers
  // ---------------------------------------------------------------------------

  function historyUsers(sessionId, turns, revert) {
    const hostUsers = [];
    if (Array.isArray(turns)) {
      for (const turn of turns) {
        if (!turn || turn.role !== "user") continue;
        const id = turn.messageId || turn.id;
        if (!id) continue;
        hostUsers.push({
          id,
          type: "user",
          text: typeof turn.text === "string" ? turn.text : "",
          time: { created: typeof turn.timestamp === "number" ? turn.timestamp : 0 },
        });
      }
    }
    const map = new Map();
    const h = histories.get(sessionId);
    if (h) {
      for (const [id, message] of h.nodes) map.set(id, message);
    }
    for (const message of hostUsers) {
      const existing = map.get(message.id);
      map.set(message.id, {
        id: message.id,
        type: "user",
        text: message.text || (existing ? existing.text : ""),
        time: {
          created: message.time.created || (existing ? existing.time.created : 0),
        },
      });
    }
    let users = Array.from(map.values());
    if (revert) users = users.filter((message) => message.id < revert);
    users.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    return users;
  }

  function railMetrics(count, viewportHeight) {
    if (count < 2) return { gap: BASE_GAP, scale: 1, pad: 0.7 * 13 };
    const budget = Math.max(120, Math.min(viewportHeight * TICK_BUDGET_FRACTION, TICK_BUDGET_MAX) - 24);
    const gap = Math.min(10, Math.max(2, (budget - count * 2) / (count - 1)));
    const natural = count * 2 + (count - 1) * gap;
    const scale = natural > budget ? budget / natural : 1;
    return { gap: gap * scale, scale, pad: 0.7 * 13 * scale };
  }

  function tickNode(index, active, tickHeight) {
    return ui.box({
      key: `tick-${index}`,
      w: active ? 18 : 10,
      h: Math.max(0.5, tickHeight),
      radius: 1,
      fill: active ? "accent" : "text-base",
      opacity: active ? 1 : 0.22,
    });
  }

  function ticksColumn(view, sessionId, users, activeIndex, expandedNow, viewportHeight) {
    const metrics = railMetrics(users.length, viewportHeight);
    const tickHeight = 2 * metrics.scale;
    const chunks = [];
    for (let start = 0; start < users.length; start += TICK_CHUNK) {
      const end = Math.min(users.length, start + TICK_CHUNK);
      const activeInside = activeIndex >= start && activeIndex < end ? activeIndex : -1;
      const version = [
        sessionId,
        users.length,
        start,
        activeInside,
        expandedNow ? 1 : 0,
        view.dark ? 1 : 0,
        metrics.scale,
      ].join(":");
      chunks.push(
        view.Memo(`ticks-${sessionId}-${start}`, version, () => {
          const nodes = [];
          for (let i = start; i < end; i++) {
            nodes.push(tickNode(i, i === activeIndex, tickHeight));
          }
          return ui.col(
            {
              key: `tick-chunk-${start}`,
              align: "end",
              gap: metrics.gap,
            },
            nodes
          );
        })
      );
    }
    return ui.col(
      {
        key: "timeline-ticks",
        w: TICKS_WIDTH,
        mr: RAIL_RIGHT,
        py: metrics.pad,
        align: "end",
        gap: metrics.gap,
        opacity: expandedNow ? 0 : 1,
      },
      chunks
    );
  }

  function displayText(message) {
    const raw = message.text || NO_TEXT;
    return raw.replace(/\s+/g, " ").trim() || NO_TEXT;
  }

  function itemNode(view, sessionId, message, index, active, hovered) {
    const highlighted = active || hovered;
    const text = displayText(message);
    return ui.row(
      {
        key: `item-${message.id}`,
        role: "button",
        label: text,
        help: formatTooltip(message, I18n),
        helpSide: "left",
        w: "full",
        h: ITEM_HEIGHT,
        pl: 8.3,
        pr: 8.3,
        gap: 9.1,
        align: "center",
        radius: 7.4,
        hover: "surface-hover",
        hoverTransition: 0.12,
        opacity: highlighted ? 1 : 0.55,
        onHover: view.Handler((event) => {
          if (event && event.entered) {
            if (hoveredId !== message.id) {
              hoveredId = message.id;
              changed.Fire();
            }
          } else if (hoveredId === message.id) {
            hoveredId = null;
            changed.Fire();
          }
        }),
        onPress: view.Handler(() => jumpTo(sessionId, message.id, index)),
      },
      [
        ui.text(text, {
          size: 12.5,
          lineHeight: 18,
          color: highlighted ? "accent" : "text-base",
          grow: 1,
          shrink: true,
          minW: 0,
          noWrap: true,
          truncate: true,
        }),
        ui.box({
          w: highlighted ? 16 : 11,
          h: 2,
          radius: 1,
          shrink: true,
          fill: highlighted ? "accent" : "text-base",
          opacity: highlighted ? 1 : 0.25,
        }),
      ]
    );
  }

  function cardNode(view, sessionId, serverKey, users, activeIndex, stateLabel, availableHeight) {
    const stateH = stateLabel ? STATE_HEIGHT : 0;
    const contentHeight = CARD_PAD * 2 + stateH + users.length * ITEM_HEIGHT;
    const maxCardHeight = availableHeight * MAX_CARD_FRACTION;
    const cardHeight = Math.min(contentHeight, maxCardHeight);
    const listHeight = Math.max(0, cardHeight - CARD_PAD * 2 - stateH);

    const listKey = [
      users.length,
      users.length > 0 ? users[0].id : "",
      users.length > 0 ? users[users.length - 1].id : "",
      stateLabel,
    ].join(":");

    const rows = Math.max(1, Math.floor(listHeight / ITEM_HEIGHT));
    const half = Math.floor(rows / 2);
    let scrollIndex = openFor.index;
    const isNewOpen = openFor.seq !== openSeq || openFor.sessionId !== sessionId;
    const listChanged = openFor.listKey !== listKey;
    if (isNewOpen || (listChanged && openFor.stickActive)) {
      const seq = openSeq;
      const key = listKey;
      openFor.seq = seq;
      openFor.sessionId = sessionId;
      openFor.listKey = key;
      openFor.index = undefined;
      openFor.stickActive = true;
      openFor.alignUntil = nowMs() + 350;
      const currentActive = Math.max(0, Math.min(users.length - 1, activeIndex >= 0 ? activeIndex : 0));
      const visible = cardVisible || { first: 0, last: rows - 1 };
      // Center the active item in the card like the original scrollTop calculation,
      // accounting for whether the target is reached by scrolling down or up.
      const targetIndex = visible.last >= 0 && currentActive < visible.first
        ? Math.max(0, currentActive - half)
        : Math.min(users.length - 1, currentActive + half);
      task.delay(0.03, () => {
        if (disposed || !expanded) return;
        if (openFor.seq !== seq || openFor.sessionId !== sessionId || openFor.listKey !== key || openFor.index !== undefined) return;
        openFor.index = targetIndex;
        openFor.alignUntil = nowMs() + 350;
        changed.Fire();
      });
    } else if (listChanged) {
      openFor.listKey = listKey;
    }

    const highlightId = hoveredId && users.some((message) => message.id === hoveredId)
      ? hoveredId
      : undefined;
    const highlightIndex = highlightId
      ? users.findIndex((message) => message.id === highlightId)
      : activeIndex;
    const listVersion = [
      sessionId,
      users.length,
      users.length > 0 ? users[0].id : "",
      users.length > 0 ? users[users.length - 1].id : "",
      highlightIndex,
      stateLabel,
      view.dark ? 1 : 0,
      changed.Version(),
    ].join(":");

    const children = [];
    if (stateLabel) {
      children.push(
        ui.box(
          {
            key: "timeline-state",
            w: "full",
            h: STATE_HEIGHT,
            px: 8.3,
            align: "center",
            opacity: 0.55,
          },
          [
            ui.text(stateLabel, {
              size: 10.7,
              lineHeight: 15,
              color: "text-base",
              noWrap: true,
              truncate: true,
            }),
          ]
        )
      );
    }
    children.push(
      ui.virtualList({
        key: "timeline-list",
        w: "full",
        h: listHeight,
        count: users.length,
        estimatedRowHeight: ITEM_HEIGHT,
        version: listVersion,
        rowKey: (index) => users[index] && users[index].id ? users[index].id : String(index),
        scrollToIndex: scrollIndex,
        renderRow: (index) => {
          const message = users[index];
          return itemNode(view, sessionId, message, index, index === highlightIndex, highlightId === message.id);
        },
        onVisibleRows: view.Handler((event) => {
          if (
            event &&
            typeof event.first === "number" &&
            typeof event.last === "number" &&
            event.first >= 0 &&
            event.last >= event.first
          ) {
            cardVisible = { first: event.first, last: event.last };
          }
        }),
        onScroll: view.Handler((event) => {
          if (!expanded) return;
          if (nowMs() >= openFor.alignUntil) openFor.stickActive = false;
          if (event && typeof event.y === "number" && event.y <= 0.5) {
            loadMore(sessionId, serverKey);
          }
        }),
      })
    );

    return ui.col(
      {
        key: "timeline-card",
        mr: RAIL_RIGHT,
        w: CARD_WIDTH,
        h: cardHeight,
        pad: CARD_PAD,
        radius: CARD_RADIUS,
        fill: view.dark ? "surface-1" : "bg-base",
        border: "border-base",
        shadow: "floating",
        enter: "fade",
        exit: "fade",
        onHover: view.Handler(onCardHover),
      },
      children
    );
  }

  // ---------------------------------------------------------------------------
  // Slot: window.overlay (transparent, above the session, takes no layout space)
  // ---------------------------------------------------------------------------

  ctx.AddSlot({
    id: "timeline-rail",
    at: "window.overlay",
    order: 10,
    render: (view, props) => {
      const sessionId = props && typeof props.sessionId === "string" ? props.sessionId : "";
      if (!sessionId) return null;

      if (lastSessionId !== sessionId) {
        lastSessionId = sessionId;
        hoveredId = null;
        if (activeOverride && activeOverride.sessionId !== sessionId) clearOverride();
      }

      void changed.Version();

      const session = Sessions.Get(sessionId);
      const serverKey = session ? session.serverId : undefined;
      const sessionVersion = session ? session.version : 0;
      const sessionResource = Server.Resource(
        `/api/session/${Server.EncodeUri(sessionId)}`,
        sessionVersion,
        undefined,
        serverKey ? { server: serverKey } : undefined
      );
      const info = sessionResource && sessionResource.json
        ? sessionResource.json.data || sessionResource.json
        : undefined;
      const revert = info && info.revert && typeof info.revert.messageID === "string"
        ? info.revert.messageID
        : undefined;

      if (revertSeen.has(sessionId) && revertSeen.get(sessionId) !== revert) {
        resetHistory(sessionId);
      }
      revertSeen.set(sessionId, revert);

      ensureSession(sessionId);

      const turns = Timeline.Turns(sessionId) || [];
      const users = historyUsers(sessionId, turns, revert);
      lastView = { sessionId, users, turns };

      if (users.length === 0) {
        return null;
      }

      const hostActive = Timeline.ActiveMessage();
      let activeIndex = resolveActiveIndex(users, turns, hostActive);
      if (activeOverride && activeOverride.sessionId === sessionId) {
        const overrideIndex = users.findIndex((message) => message.id === activeOverride.id);
        if (overrideIndex >= 0) activeIndex = overrideIndex;
        else clearOverride();
      }
      if (activeIndex < 0) activeIndex = 0;

      const expandedNow = expanded;
      const stateLabel = historyLabel(sessionId);
      // 2.6.4 passes the available window size to window.overlay; older builds omit it.
      const layoutHeight = typeof props.height === "number" && props.height > 0 ? props.height : 800;

      const version = [
        sessionId,
        users.length,
        users.length > 0 ? users[0].id : "",
        users.length > 0 ? users[users.length - 1].id : "",
        activeIndex,
        hoveredId || "",
        expandedNow ? 1 : 0,
        stateLabel,
        view.dark ? 1 : 0,
        Math.round(layoutHeight),
        changed.Version(),
      ].join("|");

      return view.Memo("timeline-rail", version, () => {
        const ticks = ticksColumn(view, sessionId, users, activeIndex, expandedNow, layoutHeight);
        // Right-edge hot zone: the visible ticks stay at right 14..32pt, and the transparent
        // 14pt strip up to the window edge plus vertical slack around the ticks expands the rail.
        // Keep it tied to the tick stack so it never covers the titlebar caption buttons.
        const trigger = ui.col(
          {
            key: "timeline-trigger",
            w: RAIL_WIDTH,
            py: HOT_ZONE_PAD,
            justify: "center",
            align: "end",
            onHover: view.Handler(onTriggerHover),
          },
          [ticks]
        );
        const layers = [
          ui.col(
            {
              key: "timeline-trigger-layer",
              pin: { left: 0, top: 0, right: 0, bottom: 0 },
              justify: "center",
              align: "end",
            },
            [trigger]
          ),
        ];
        if (expandedNow) {
          layers.push(
            ui.col(
              {
                key: "timeline-card-layer",
                pin: { left: 0, top: 0, right: 0, bottom: 0 },
                justify: "center",
                align: "end",
              },
              [cardNode(view, sessionId, serverKey, users, activeIndex, stateLabel, layoutHeight)]
            )
          );
        }
        return ui.box(
          {
            key: "timeline-overlay-root",
            w: "full",
            h: "full",
          },
          layers
        );
      });
    },
  });
});
