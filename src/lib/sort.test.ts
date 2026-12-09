import { byMetricsDescending, sharedRankOf } from "@pbd/lib/sort"
import { describe, expect, it } from "vitest"

type Manager = { name: string; reds: number; yellows: number }

const byReds = byMetricsDescending<Manager>([
  (manager) => manager.reds,
  (manager) => manager.yellows,
])

describe("byMetricsDescending", () => {
  it("puts the biggest first metric at the top", () => {
    const managers = [
      { name: "calm", reds: 0, yellows: 9 },
      { name: "hot", reds: 2, yellows: 1 },
    ]

    const sorted = [...managers].sort(byReds)

    expect(sorted.map((manager) => manager.name)).toEqual(["hot", "calm"])
  })

  it("falls through to the next metric when the first is level", () => {
    const managers = [
      { name: "tidy", reds: 1, yellows: 2 },
      { name: "rash", reds: 1, yellows: 6 },
    ]

    const sorted = [...managers].sort(byReds)

    expect(sorted.map((manager) => manager.name)).toEqual(["rash", "tidy"])
  })

  it("keeps the original order when every metric is level", () => {
    const managers = [
      { name: "first", reds: 1, yellows: 1 },
      { name: "second", reds: 1, yellows: 1 },
    ]

    const sorted = [...managers].sort(byReds)

    expect(sorted.map((manager) => manager.name)).toEqual(["first", "second"])
  })
})

describe("sharedRankOf", () => {
  it("gives managers level on the metric the same rank and skips past the tie", () => {
    const sorted = [
      { name: "hot", reds: 2, yellows: 1 },
      { name: "rash", reds: 1, yellows: 6 },
      { name: "tidy", reds: 1, yellows: 2 },
      { name: "calm", reds: 0, yellows: 9 },
    ]

    const rankOf = sharedRankOf(sorted, (manager) => manager.reds)

    expect(sorted.map(rankOf)).toEqual([1, 2, 2, 4])
  })
})
