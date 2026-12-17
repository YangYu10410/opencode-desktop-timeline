"use strict"
// Turns Timeline (rebuilt for the Psychoscript GUI API) — port of
// opencode-desktop-timeline. Uses the host's official Timeline service:
// Turns() lists user/assistant turns, ActiveMessage() anchors the visible
// turn, ScrollToMessage() jumps (paging older history itself). The rail
// lives in the "window.right" slot (full-height trailing column); hovering
// it expands into a clickable list. A side-panel tab offers the same list.
const plugin = require("@opencode/plugin")
const ui = require("@opencode/ui")

const MAX_TICKS = 80

function pad(n) {
  return n < 10 ? `0${n}` : String(n)
}

function fmtClock(ts) {
  const d = new Date(ts)
  if (Number.isNaN(d.getTime())) return ""
  const clock = `${pad(d.getHours())}:${pad(d.getMinutes())}`
  const now = new Date()
  const sameDay =
    d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate()
  return sameDay ? clock : `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${clock}`
}

function snippet(text, max) {
  const flat = String(text ?? "").replace(/\s+/g, " ").trim()
  return flat.length > max ? `${flat.slice(0, max)}…` : flat
}

module.exports = plugin.defineWindow((ctx) => {
  const Timeline = ctx.GetService("Timeline")
  const Layout = ctx.GetService("Layout")
  const changed = ctx.CreateSignal()
  let expanded = false

  Timeline.Changed.Connect(() => changed.Fire())
  Timeline.ActiveMessageChanged.Connect(() => changed.Fire())

  function userTurns(sessionId) {
    let turns = []
    try {
      turns = Timeline.Turns(sessionId) ?? []
    } catch {
      return { users: [], activeIndex: -1 }
    }
    const users = turns.filter((t) => t.role === "user")
    const activeId = Timeline.ActiveMessage()
    let activeIndex = users.length - 1
    if (activeId) {
      const pos = turns.findIndex((t) => t.messageId === activeId)
      if (pos >= 0) {
        let found = -1
        turns.forEach((t, i) => {
          if (i <= pos && t.role === "user") found = i
        })
        if (found >= 0) {
          let userIdx = -1
          turns.forEach((t, i) => {
            if (i <= found && t.role === "user") userIdx++
          })
          activeIndex = userIdx
        }
      } else {
        const byMsg = users.findIndex((t) => t.messageId === activeId)
        if (byMsg >= 0) activeIndex = byMsg
      }
    }
    return { users, activeIndex }
  }

  function jump(sessionId, messageId) {
    try {
      Timeline.ScrollToMessage(sessionId, messageId, { highlight: true })
    } catch {
      // Unknown session or empty id: host returns false, nothing to do.
    }
  }

  function railNode(sessionId, users, activeIndex) {
    const shown = users.slice(-MAX_TICKS)
    const offset = users.length - shown.length
    return ui.col(
      { gap: 5, py: 10, px: 5, align: "center" },
      shown.map((turn, i) => {
        const index = offset + i
        const active = index === activeIndex
        return ui.box({
          key: turn.id ?? turn.messageId,
          w: active ? 16 : 10,
          h: 3,
          radius: 2,
          fill: "text-base",
          opacity: active ? 1 : 0.35,
          help: snippet(turn.text, 80),
          onPress: () => jump(sessionId, turn.messageId),
        })
      }),
    )
  }

  function listNode(sessionId, users, activeIndex, width) {
    const w = Math.min(300, Math.max(220, width || 280))
    return ui.col(
      {
        w,
        py: 8,
        px: 8,
        gap: 2,
        fill: "surface-1",
        radius: 10,
        border: "border-weak",
        scrollY: true,
        stickBottom: true,
      },
      users.map((turn, i) =>
        ui.row(
          {
            key: turn.id ?? turn.messageId,
            py: 5,
            px: 8,
            gap: 8,
            radius: 6,
            fill: i === activeIndex ? "surface-selected" : undefined,
            hover: "surface-1",
            onPress: () => jump(sessionId, turn.messageId),
          },
          [
            ui.text(fmtClock(turn.timestamp), { size: 11, color: "text-weak", tabular: true, noWrap: true }),
            ui.text(snippet(turn.text, 48), { size: 12, truncate: true, grow: 1 }),
          ],
        ),
      ),
    )
  }

  ctx.AddSlot({
    id: "rail",
    at: "window.right",
    order: 10,
    render: (view, props) => {
      const sessionId = props.sessionId
      if (!sessionId) return null
      const { users, activeIndex } = userTurns(sessionId)
      if (users.length === 0) return null
      void changed.Version()
      return view.Memo(
        "rail",
        `${sessionId}|${users.length}|${activeIndex}|${expanded ? 1 : 0}`,
        () =>
          ui.box(
            {
              onHover: (event) => {
                const next = !!event?.entered
                if (next !== expanded) {
                  expanded = next
                  changed.Fire()
                }
              },
            },
            [
              expanded
                ? listNode(sessionId, users, activeIndex, props.width)
                : railNode(sessionId, users, activeIndex),
            ],
          ),
      )
    },
  })

  ctx.AddPanel({
    id: "turns",
    title: "Turns",
    icon: "window-analytics",
    description: "User turns in this session — click to jump",
    render: (view, props) => {
      const { users, activeIndex } = userTurns(props.sessionId)
      void changed.Version()
      if (users.length === 0) {
        return ui.text("No user turns yet.", { size: 13, color: "text-weak" })
      }
      return view.Memo(
        "turns-panel",
        `${props.sessionId}|${users.length}|${activeIndex}`,
        () =>
          ui.col(
            { gap: 2, py: 8, px: 10, scrollY: true, stickBottom: true },
            users.map((turn, i) =>
              ui.row(
                {
                  key: turn.id ?? turn.messageId,
                  py: 5,
                  px: 8,
                  gap: 8,
                  radius: 6,
                  fill: i === activeIndex ? "surface-selected" : undefined,
                  hover: "surface-1",
                  onPress: () => jump(props.sessionId, turn.messageId),
                },
                [
                  ui.text(fmtClock(turn.timestamp), {
                    size: 11,
                    color: "text-weak",
                    tabular: true,
                    noWrap: true,
                  }),
                  ui.text(snippet(turn.text, 60), { size: 12, truncate: true, grow: 1 }),
                ],
              ),
            ),
          ),
      )
    },
  })

  ctx.AddCommand({
    id: "toggle-turns",
    title: "Turns: Toggle panel",
    run: () => Layout.TogglePanel("turns"),
  })
})
