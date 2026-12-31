import assert from "node:assert/strict"
import { after, test } from "node:test"
import { blockedTop } from "../src/blocked-top.ts"

globalThis.getComputedStyle = (element) => element.style
after(() => delete globalThis.getComputedStyle)

const viewport = { top: 80, bottom: 580, left: 20, right: 320 }
const scroller = (...children) => ({
  getBoundingClientRect: () => viewport,
  querySelectorAll: () => children,
})

function bar(top, bottom, { position = "sticky", inset = "0px", left = 20, right = 320 } = {}) {
  return {
    style: { position, top: inset },
    getBoundingClientRect: () => ({ top, bottom, left, right }),
  }
}

test("正文中未吸顶的已更改文件标题不会让跳转回到第一条消息", () => {
  const files = bar(920, 960)
  assert.equal(blockedTop(scroller(files)), 0)
  const offset = blockedTop(scroller(bar(80, 120), bar(340, 380), files))
  assert.equal(offset, 40)
  // scrollTop = 600，目标消息在视口顶部以下 160px。
  assert.equal(Math.max(0, 600 + 160 - offset), 720)
})

test("普通标题经过固定栏下方时仍未吸顶", () => {
  const title = bar(60, 120, { position: "fixed", inset: "60px" })
  assert.equal(blockedTop(scroller(title, bar(110, 155))), 40)
  assert.equal(blockedTop(scroller(title, bar(80, 150, { inset: "auto" }))), 40)
})

test("按屏幕位置合并连续遮挡，忽略 DOM 顺序和断开的悬浮栏", () => {
  const first = bar(80, 110)
  const second = bar(106, 140, { position: "fixed", inset: "auto" })
  const third = bar(140.5, 164, { inset: "60px" })
  const gap = bar(210, 250, { inset: "130px" })
  assert.equal(blockedTop(scroller(third, gap, second, first)), 84)
  assert.equal(blockedTop(scroller(first, second, third, gap)), 84)
})

test("排除两侧、零宽、视口外、非定位元素和底栏", () => {
  assert.equal(blockedTop(scroller(
    bar(80, 160, { right: 20, left: 0 }),
    bar(80, 160, { left: 320, right: 360 }),
    bar(80, 160, { left: 140, right: 140 }),
    bar(40, 80),
    bar(80, 160, { position: "relative" }),
    bar(540, 580, { position: "fixed" }),
    bar(580, 610, { position: "fixed" }),
  )), 0)
})

test("遮挡只计滚动视口内的部分", () => {
  assert.equal(blockedTop(scroller(bar(65, 96, { left: 310, right: 345 }))), 16)
  assert.equal(blockedTop(scroller(bar(45, 720, { position: "fixed" }))), 500)
})
