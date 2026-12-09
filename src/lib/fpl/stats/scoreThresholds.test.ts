import { countScoreThresholds } from "@pbd/lib/fpl/stats/scoreThresholds"
import { describe, expect, it } from "vitest"

describe("countScoreThresholds", () => {
  it("counts gameweeks at or above each threshold", () => {
    const result = countScoreThresholds([49, 50, 60, 70, 71])

    expect(result).toEqual({ over50: 4, over60: 3, over70: 2 })
  })

  it("returns zero counts for an empty season", () => {
    const result = countScoreThresholds([])

    expect(result).toEqual({ over50: 0, over60: 0, over70: 0 })
  })
})
