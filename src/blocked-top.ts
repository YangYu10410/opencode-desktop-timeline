// 2.4.x 起没有 [data-session-title]。只扣除从滚动视口顶部连续遮住正文的部分。
export function blockedTop(scroller: HTMLElement) {
  const box = scroller.getBoundingClientRect()
  const bars: DOMRect[] = []
  const tolerance = 1 // 相邻标题的亚像素取整误差

  for (const el of scroller.querySelectorAll<HTMLElement>("*")) {
    const style = getComputedStyle(el)
    if (style.position !== "sticky" && style.position !== "fixed") continue
    const rect = el.getBoundingClientRect()
    if (rect.right <= box.left || rect.left >= box.right || rect.right <= rect.left) continue
    if (rect.bottom <= box.top || rect.top >= box.bottom || rect.bottom <= rect.top) continue

    // 已更改文件的标题在吸顶前还在正文中。fixed 相对窗口定位，只看实际交叠。
    if (style.position === "sticky") {
      const inset = Number.parseFloat(style.top)
      if (!Number.isFinite(inset) || rect.top > box.top + inset + tolerance) continue
    }
    bars.push(rect)
  }

  // DOM 顺序可能与堆叠顺序不同。遇到空隙后，后续浮层和底栏都不影响顶端对齐。
  let edge = box.top
  for (const bar of bars.sort((a, b) => a.top - b.top)) {
    if (bar.top > edge + tolerance) break
    edge = Math.max(edge, bar.bottom)
  }
  return Math.min(edge, box.bottom) - box.top
}
