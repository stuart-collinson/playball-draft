import { swipeStep } from "@pbd/lib/gestures"
import { describe, expect, it } from "vitest"

describe("swipeStep", () => {
  it("steps forward when the finger travels left", () => {
    expect(swipeStep(-80, 10)).toBe(1)
  })

  it("steps back when the finger travels right", () => {
    expect(swipeStep(80, -10)).toBe(-1)
  })

  it("ignores a short drag, so a tap or a wobble never changes month", () => {
    expect(swipeStep(-30, 0)).toBe(0)
  })

  it("ignores a mostly vertical drag, so scrolling the page never changes month", () => {
    expect(swipeStep(-60, 90)).toBe(0)
  })
})
