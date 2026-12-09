import { sumSquadReturns } from "@pbd/lib/fpl/stats/squadReturns"
import type { ExplainAwards, SquadWeekStats } from "@pbd/lib/fpl/stats/squadWeek"
import { describe, expect, it } from "vitest"

const NO_TALLY = { value: 0, points: 0 }

const NO_AWARDS: ExplainAwards = {
  cleanSheets: NO_TALLY,
  defcon: NO_TALLY,
  bonus: NO_TALLY,
  saves: NO_TALLY,
  yellowCards: NO_TALLY,
  redCards: NO_TALLY,
  penaltySaves: NO_TALLY,
  ownGoals: NO_TALLY,
}

const week = (overrides: Partial<SquadWeekStats>): SquadWeekStats => ({
  event: 1,
  benchPoints: 0,
  starterGoals: 0,
  starterAssists: 0,
  starterSaves: 0,
  starterExpectedGoals: 0,
  starterExpectedAssists: 0,
  starterAwards: NO_AWARDS,
  ...overrides,
})

describe("sumSquadReturns", () => {
  it("adds goals, assists and saves across the season", () => {
    const result = sumSquadReturns([
      week({ starterGoals: 2, starterAssists: 1, starterSaves: 4 }),
      week({ event: 2, starterGoals: 1, starterAssists: 2, starterSaves: 7 }),
    ])

    expect(result).toMatchObject({ goals: 3, assists: 3, saves: 11 })
  })

  it("adds each award's count and points across the season", () => {
    const result = sumSquadReturns([
      week({
        starterAwards: {
          ...NO_AWARDS,
          cleanSheets: { value: 3, points: 9 },
          redCards: { value: 1, points: -3 },
        },
      }),
      week({
        event: 2,
        starterAwards: {
          ...NO_AWARDS,
          cleanSheets: { value: 1, points: 4 },
          penaltySaves: { value: 1, points: 5 },
        },
      }),
    ])

    expect(result.awards).toEqual({
      ...NO_AWARDS,
      cleanSheets: { value: 4, points: 13 },
      redCards: { value: 1, points: -3 },
      penaltySaves: { value: 1, points: 5 },
    })
  })

  it("rounds the expected numbers to one decimal place", () => {
    const result = sumSquadReturns([
      week({ starterExpectedGoals: 0.44, starterExpectedAssists: 0.4 }),
      week({ event: 2, starterExpectedGoals: 0.19, starterExpectedAssists: 0.3 }),
    ])

    expect(result.expectedGoals).toBe(0.6)
    expect(result.expectedAssists).toBe(0.7)
  })

  it("ignores bench points entirely", () => {
    const result = sumSquadReturns([week({ benchPoints: 40, starterGoals: 1 })])

    expect(result.goals).toBe(1)
  })

  it("returns zeroes for a manager with no finished weeks", () => {
    expect(sumSquadReturns([])).toEqual({
      goals: 0,
      assists: 0,
      saves: 0,
      expectedGoals: 0,
      expectedAssists: 0,
      awards: NO_AWARDS,
    })
  })
})
