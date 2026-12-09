import {
  matchPlayerKey,
  sumSetPieceGoals,
  toMatchPlayer,
  uniqueMatchPlayers,
} from "@pbd/lib/fpl/stats/setPieceGoals"
import type { ScoringFixture, SetPieceGoals } from "@pbd/types/setPieces.types"
import { describe, expect, it } from "vitest"

const scoringFixture = (matchCode: number, playerCode: number, goals = 1): ScoringFixture => ({
  element: playerCode,
  fixture: matchCode,
  goals,
  matchCode,
  playerCode,
})

const goalsByKey = new Map<string, SetPieceGoals>([
  ["100-7", { penaltyGoals: 1, freeKickGoals: 0 }],
  ["200-7", { penaltyGoals: 0, freeKickGoals: 1 }],
  ["300-9", { penaltyGoals: 2, freeKickGoals: 0 }],
])

const goalsIn = (fixture: ScoringFixture): SetPieceGoals =>
  goalsByKey.get(`${fixture.matchCode}-${fixture.playerCode}`) ?? {
    penaltyGoals: 0,
    freeKickGoals: 0,
  }

describe("sumSetPieceGoals", () => {
  it("adds penalty and free kick goals across every scoring fixture of the season", () => {
    const weeks = [
      { starterGoals: 3, scoringFixtures: [scoringFixture(100, 7), scoringFixture(300, 9, 2)] },
      { starterGoals: 1, scoringFixtures: [scoringFixture(200, 7)] },
    ]

    const result = sumSetPieceGoals(weeks, goalsIn)

    expect(result).toEqual({ goals: 4, penaltyGoals: 3, freeKickGoals: 1 })
  })

  it("counts each match of a double gameweek on its own", () => {
    const weeks = [
      { starterGoals: 2, scoringFixtures: [scoringFixture(100, 7), scoringFixture(200, 7)] },
    ]

    const result = sumSetPieceGoals(weeks, goalsIn)

    expect(result).toMatchObject({ penaltyGoals: 1, freeKickGoals: 1 })
  })

  it("totals goals from the starters' FPL goals so it matches the Goals stat", () => {
    const weeks = [{ starterGoals: 5, scoringFixtures: [scoringFixture(100, 7)] }]

    const result = sumSetPieceGoals(weeks, goalsIn)

    expect(result.goals).toBe(5)
  })

  it("never counts more set piece goals in a match than FPL credited, penalties first", () => {
    const generousGoalsIn = (): SetPieceGoals => ({ penaltyGoals: 1, freeKickGoals: 1 })
    const weeks = [{ starterGoals: 1, scoringFixtures: [scoringFixture(100, 7, 1)] }]

    const result = sumSetPieceGoals(weeks, generousGoalsIn)

    expect(result).toEqual({ goals: 1, penaltyGoals: 1, freeKickGoals: 0 })
  })

  it("returns zeroes for a manager with no finished weeks", () => {
    expect(sumSetPieceGoals([], goalsIn)).toEqual({ goals: 0, penaltyGoals: 0, freeKickGoals: 0 })
  })
})

describe("uniqueMatchPlayers", () => {
  it("asks once for a player started by managers in both leagues", () => {
    const result = uniqueMatchPlayers([
      { matchCode: 100, playerCode: 7 },
      { matchCode: 100, playerCode: 7 },
      { matchCode: 200, playerCode: 7 },
    ])

    expect(result).toEqual([
      { matchCode: 100, playerCode: 7 },
      { matchCode: 200, playerCode: 7 },
    ])
  })
})

describe("matchPlayerKey", () => {
  it("keys a player by the match they scored in", () => {
    expect(matchPlayerKey({ matchCode: 2645241, playerCode: 223094 })).toBe("2645241-223094")
  })
})

describe("toMatchPlayer", () => {
  it("pairs the Premier League match and player codes of a scoring fixture", () => {
    expect(toMatchPlayer(scoringFixture(100, 7))).toEqual({ matchCode: 100, playerCode: 7 })
  })

  it("gives nothing when the fixture has no Premier League match code", () => {
    expect(toMatchPlayer({ ...scoringFixture(100, 7), matchCode: null })).toBeNull()
  })

  it("gives nothing when the player has no Premier League player code", () => {
    expect(toMatchPlayer({ ...scoringFixture(100, 7), playerCode: null })).toBeNull()
  })
})
