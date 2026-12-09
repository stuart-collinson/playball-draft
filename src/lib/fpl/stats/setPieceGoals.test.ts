import {
  lookUpSetPieceGoals,
  matchCoverage,
  matchPlayerKey,
  sumSetPieceGoals,
  toMatchPlayer,
  uniqueMatchPlayers,
} from "@pbd/lib/fpl/stats/setPieceGoals"
import type {
  MatchPlayer,
  MatchPlayerLookup,
  ScoringFixture,
  SetPieceGoals,
} from "@pbd/types/setPieces.types"
import { afterEach, describe, expect, it, vi } from "vitest"

const KICKOFF_TIME = "2026-11-29T15:00:00Z"

const matchPlayer = (matchCode: number, playerCode: number): MatchPlayer => ({
  matchCode,
  playerCode,
  kickoffTime: KICKOFF_TIME,
})

const scoringFixture = (matchCode: number, playerCode: number, goals = 1): ScoringFixture => ({
  element: playerCode,
  fixture: matchCode,
  goals,
  matchCode,
  playerCode,
  kickoffTime: KICKOFF_TIME,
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
      matchPlayer(100, 7),
      matchPlayer(100, 7),
      matchPlayer(200, 7),
    ])

    expect(result).toEqual([matchPlayer(100, 7), matchPlayer(200, 7)])
  })
})

describe("matchPlayerKey", () => {
  it("keys a player by the match they scored in", () => {
    expect(matchPlayerKey(matchPlayer(2645241, 223094))).toBe("2645241-223094")
  })
})

describe("toMatchPlayer", () => {
  it("pairs the Premier League match and player codes of a scoring fixture", () => {
    expect(toMatchPlayer(scoringFixture(100, 7))).toEqual({
      matchCode: 100,
      playerCode: 7,
      kickoffTime: KICKOFF_TIME,
    })
  })

  it("gives nothing when the fixture has no Premier League match code", () => {
    expect(toMatchPlayer({ ...scoringFixture(100, 7), matchCode: null })).toBeNull()
  })

  it("gives nothing when the player has no Premier League player code", () => {
    expect(toMatchPlayer({ ...scoringFixture(100, 7), playerCode: null })).toBeNull()
  })
})

const lookup = (matchCode: number, playerCode: number, loaded: boolean): MatchPlayerLookup => ({
  matchPlayer: matchPlayer(matchCode, playerCode),
  goals: loaded ? { penaltyGoals: 0, freeKickGoals: 0 } : null,
})

describe("matchCoverage", () => {
  it("counts each match with a failed lookup once, however many of its scorers failed", () => {
    const fixtures = [scoringFixture(100, 7), scoringFixture(100, 9), scoringFixture(200, 7)]
    const lookups = [lookup(100, 7, false), lookup(100, 9, false), lookup(200, 7, true)]

    expect(matchCoverage(fixtures, lookups)).toEqual({ unavailableMatches: 1, scoringMatches: 2 })
  })

  it("counts a scorer with no Premier League code as a match that didn't load", () => {
    const fixtures = [{ ...scoringFixture(100, 7), playerCode: null }, scoringFixture(200, 9)]
    const lookups = [lookup(200, 9, true)]

    expect(matchCoverage(fixtures, lookups)).toEqual({ unavailableMatches: 1, scoringMatches: 2 })
  })

  it("still flags a match with no Premier League match code when nothing was looked up", () => {
    const fixtures = [{ ...scoringFixture(100, 7), matchCode: null }]

    expect(matchCoverage(fixtures, [])).toEqual({ unavailableMatches: 1, scoringMatches: 1 })
  })

  it("reports full coverage when every lookup loaded", () => {
    const fixtures = [scoringFixture(100, 7), scoringFixture(200, 9)]
    const lookups = [lookup(100, 7, true), lookup(200, 9, true)]

    expect(matchCoverage(fixtures, lookups)).toEqual({ unavailableMatches: 0, scoringMatches: 2 })
  })
})

describe("lookUpSetPieceGoals", () => {
  const NOW = 1_000_000
  const PENALTY = { penaltyGoals: 1, freeKickGoals: 0 }
  const REFUSED = new Error("rate limited")
  const isRefusal = (error: unknown): boolean => error === REFUSED
  const limitsUntil = (giveUpAt: number) => ({ giveUpAt, isRefusal })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it("records what the Premier League returned for the player", async () => {
    vi.spyOn(Date, "now").mockReturnValue(NOW)
    const lookUp = lookUpSetPieceGoals(async () => PENALTY, limitsUntil(NOW + 1))

    const result = await lookUp(matchPlayer(100, 7))

    expect(result).toEqual({ matchPlayer: matchPlayer(100, 7), goals: PENALTY })
  })

  it("marks the match unavailable when the request fails", async () => {
    vi.spyOn(Date, "now").mockReturnValue(NOW)
    const lookUp = lookUpSetPieceGoals(
      async () => {
        throw new Error("upstream failed")
      },
      limitsUntil(NOW + 1),
    )

    const result = await lookUp(matchPlayer(100, 7))

    expect(result.goals).toBeNull()
  })

  it("gives up on a lookup still running when the budget runs out", async () => {
    vi.useFakeTimers()
    const stalled = (): Promise<SetPieceGoals> => new Promise(() => {})
    const lookUp = lookUpSetPieceGoals(stalled, limitsUntil(Date.now() + 1000))

    const pending = lookUp(matchPlayer(100, 7))
    await vi.advanceTimersByTimeAsync(1000)

    expect((await pending).goals).toBeNull()
  })

  it("stops asking once the time budget is spent", async () => {
    vi.spyOn(Date, "now").mockReturnValue(NOW)
    const fetchGoals = vi.fn(async () => PENALTY)
    const lookUp = lookUpSetPieceGoals(fetchGoals, limitsUntil(NOW))

    const result = await lookUp(matchPlayer(100, 7))

    expect(result.goals).toBeNull()
    expect(fetchGoals).not.toHaveBeenCalled()
  })

  it("stops asking once the Premier League refuses a lookup", async () => {
    vi.spyOn(Date, "now").mockReturnValue(NOW)
    const fetchGoals = vi.fn().mockRejectedValueOnce(REFUSED).mockResolvedValue(PENALTY)
    const lookUp = lookUpSetPieceGoals(fetchGoals, limitsUntil(NOW + 1))

    await lookUp(matchPlayer(100, 7))
    const afterRefusal = await lookUp(matchPlayer(101, 8))

    expect(afterRefusal.goals).toBeNull()
    expect(fetchGoals).toHaveBeenCalledTimes(1)
  })

  it("keeps asking after a failure that wasn't a refusal", async () => {
    vi.spyOn(Date, "now").mockReturnValue(NOW)
    const fetchGoals = vi
      .fn()
      .mockRejectedValueOnce(new Error("not found"))
      .mockResolvedValue(PENALTY)
    const lookUp = lookUpSetPieceGoals(fetchGoals, limitsUntil(NOW + 1))

    await lookUp(matchPlayer(100, 7))
    const afterFailure = await lookUp(matchPlayer(101, 8))

    expect(afterFailure.goals).toEqual(PENALTY)
  })
})
