import {
  awardedFromExplain,
  creditedGoalFixtures,
  isBenchPosition,
  sumAwards,
  summariseSquadWeek,
} from "@pbd/lib/fpl/stats/squadWeek"
import type { ExplainAwards, SquadWeekElement } from "@pbd/lib/fpl/stats/squadWeek"
import type { EventLiveExplainEntry } from "@pbd/types/fpl.types"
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

const stat = (name: string, points: number, value: number) => ({ name, points, value, stat: name })

const fixture = (
  items: { name: string; points: number; value: number }[],
  fixtureId = 1,
): EventLiveExplainEntry => [items.map((item) => ({ ...item, stat: item.name })), fixtureId]

const element = (
  overrides: Partial<SquadWeekElement["stats"]> = {},
  explain?: EventLiveExplainEntry[],
): SquadWeekElement => ({
  stats: {
    total_points: 0,
    goals_scored: 0,
    assists: 0,
    saves: 0,
    expected_goals: 0,
    expected_assists: 0,
    ...overrides,
  },
  explain,
})

describe("isBenchPosition", () => {
  it("treats positions twelve and above as bench", () => {
    expect([11, 12, 15].map(isBenchPosition)).toEqual([false, true, true])
  })
})

describe("awardedFromExplain", () => {
  it("sums clean sheet points from what FPL awarded, so a midfielder's clean sheet is worth one", () => {
    const result = awardedFromExplain([fixture([stat("clean_sheets", 1, 1)])])

    expect(result.cleanSheets).toEqual({ value: 1, points: 1 })
  })

  it("sums defensive contribution from points, never from the action count", () => {
    const result = awardedFromExplain([fixture([stat("defensive_contribution", 2, 13)])])

    expect(result.defcon.points).toBe(2)
  })

  it("tallies the bonus points a player was given", () => {
    const result = awardedFromExplain([fixture([stat("bonus", 3, 3)])])

    expect(result.bonus).toEqual({ value: 3, points: 3 })
  })

  it("takes save points from what FPL awarded, so six saves earn two", () => {
    const result = awardedFromExplain([fixture([stat("saves", 2, 6)])])

    expect(result.saves).toEqual({ value: 6, points: 2 })
  })

  it("counts yellow and red cards along with the points they cost", () => {
    const result = awardedFromExplain([
      fixture([stat("yellow_cards", -1, 1)]),
      fixture([stat("red_cards", -3, 1)], 2),
    ])

    expect(result.yellowCards).toEqual({ value: 1, points: -1 })
    expect(result.redCards).toEqual({ value: 1, points: -3 })
  })

  it("counts penalty saves and own goals along with their points", () => {
    const result = awardedFromExplain([
      fixture([stat("penalties_saved", 5, 1), stat("own_goals", -2, 1)]),
    ])

    expect(result.penaltySaves).toEqual({ value: 1, points: 5 })
    expect(result.ownGoals).toEqual({ value: 1, points: -2 })
  })

  it("adds up both fixtures of a double gameweek", () => {
    const result = awardedFromExplain([
      fixture([stat("clean_sheets", 4, 1), stat("bonus", 1, 1)]),
      fixture([stat("clean_sheets", 4, 1), stat("defensive_contribution", 2, 10)], 2),
    ])

    expect(result).toEqual({
      ...NO_AWARDS,
      cleanSheets: { value: 2, points: 8 },
      defcon: { value: 10, points: 2 },
      bonus: { value: 1, points: 1 },
    })
  })

  it("ignores stats that are not tracked as awards", () => {
    const result = awardedFromExplain([
      fixture([stat("minutes", 2, 90), stat("goals_scored", 6, 1)]),
    ])

    expect(result).toEqual(NO_AWARDS)
  })

  it("returns zero tallies when explain is missing", () => {
    expect(awardedFromExplain(undefined)).toEqual(NO_AWARDS)
  })
})

describe("sumAwards", () => {
  it("adds each award's count and points together", () => {
    const result = sumAwards([
      { ...NO_AWARDS, bonus: { value: 3, points: 3 }, yellowCards: { value: 1, points: -1 } },
      { ...NO_AWARDS, bonus: { value: 2, points: 2 }, yellowCards: { value: 2, points: -2 } },
    ])

    expect(result.bonus).toEqual({ value: 5, points: 5 })
    expect(result.yellowCards).toEqual({ value: 3, points: -3 })
  })

  it("returns zero tallies for nothing to add", () => {
    expect(sumAwards([])).toEqual(NO_AWARDS)
  })
})

describe("summariseSquadWeek", () => {
  const squad = new Map<number, SquadWeekElement>([
    [
      1,
      element(
        {
          total_points: 9,
          goals_scored: 1,
          assists: 1,
          expected_goals: 0.4,
          expected_assists: 0.2,
        },
        [fixture([stat("clean_sheets", 4, 1), stat("defensive_contribution", 2, 11)])],
      ),
    ],
    [
      2,
      element({
        total_points: 2,
        goals_scored: 0,
        assists: 0,
        expected_goals: 0.1,
        expected_assists: 0.3,
      }),
    ],
    [
      3,
      element(
        {
          total_points: 8,
          goals_scored: 2,
          assists: 1,
          expected_goals: 1.5,
          expected_assists: 0.9,
        },
        [fixture([stat("clean_sheets", 4, 1), stat("yellow_cards", -1, 1)])],
      ),
    ],
    [4, element({ total_points: 3, saves: 2 }, [fixture([stat("bonus", 1, 1)])])],
  ])
  const lookup = (id: number) => squad.get(id)

  it("counts goals, assists, awards and expected numbers for starters only", () => {
    const week = summariseSquadWeek(
      4,
      [
        { element: 1, position: 1 },
        { element: 2, position: 11 },
      ],
      lookup,
    )

    expect(week).toEqual({
      event: 4,
      benchPoints: 0,
      starterGoals: 1,
      starterAssists: 1,
      starterSaves: 0,
      starterExpectedGoals: 0.5,
      starterExpectedAssists: 0.5,
      starterAwards: {
        ...NO_AWARDS,
        cleanSheets: { value: 1, points: 4 },
        defcon: { value: 11, points: 2 },
      },
    })
  })

  it("weights clean sheets by position, so a defender and a midfielder earn five points from two", () => {
    const positions = new Map<number, SquadWeekElement>([
      [10, element({}, [fixture([stat("clean_sheets", 4, 1)])])],
      [11, element({}, [fixture([stat("clean_sheets", 1, 1)])])],
    ])

    const week = summariseSquadWeek(
      1,
      [
        { element: 10, position: 2 },
        { element: 11, position: 6 },
      ],
      (id) => positions.get(id),
    )

    expect(week.starterAwards.cleanSheets).toEqual({ value: 2, points: 5 })
  })

  it("counts saves from the match stats, including a match with too few saves to score", () => {
    const week = summariseSquadWeek(1, [{ element: 4, position: 1 }], lookup)

    expect(week.starterSaves).toBe(2)
    expect(week.starterAwards.saves).toEqual(NO_TALLY)
  })

  it("gives a bench player's points to the bench and none of their returns to the starters", () => {
    const week = summariseSquadWeek(
      1,
      [
        { element: 3, position: 12 },
        { element: 4, position: 13 },
      ],
      lookup,
    )

    expect(week.benchPoints).toBe(11)
    expect(week.starterGoals).toBe(0)
    expect(week.starterAssists).toBe(0)
    expect(week.starterSaves).toBe(0)
    expect(week.starterAwards).toEqual(NO_AWARDS)
  })

  it("counts a substitute who was moved into the eleven, because the picks are post autosub", () => {
    const benched = summariseSquadWeek(1, [{ element: 3, position: 13 }], lookup)
    const subbedOn = summariseSquadWeek(1, [{ element: 3, position: 10 }], lookup)

    expect(benched.starterGoals).toBe(0)
    expect(subbedOn.starterGoals).toBe(2)
    expect(subbedOn.starterAwards.yellowCards).toEqual({ value: 1, points: -1 })
    expect(subbedOn.benchPoints).toBe(0)
  })

  it("skips picks with no live data rather than counting them as zero-point starters", () => {
    const week = summariseSquadWeek(1, [{ element: 99, position: 1 }], lookup)

    expect(week.starterGoals).toBe(0)
    expect(week.benchPoints).toBe(0)
  })

  it("returns an empty week when a manager has no picks", () => {
    expect(summariseSquadWeek(7, [], lookup)).toMatchObject({ event: 7, benchPoints: 0 })
  })
})

describe("creditedGoalFixtures", () => {
  const scorers = new Map<number, SquadWeekElement>([
    [1, element({ goals_scored: 2 }, [fixture([stat("goals_scored", 8, 2)], 31)])],
    [
      2,
      element({ goals_scored: 2 }, [
        fixture([stat("goals_scored", 4, 1)], 41),
        fixture([stat("goals_scored", 4, 1)], 52),
      ]),
    ],
    [3, element({}, [fixture([stat("own_goals", -2, 1), stat("minutes", 2, 90)], 31)])],
  ])
  const lookup = (id: number) => scorers.get(id)

  it("lists each fixture a starter scored in, with how many they scored there", () => {
    const result = creditedGoalFixtures([{ element: 1, position: 9 }], lookup)

    expect(result).toEqual([{ element: 1, fixture: 31, goals: 2 }])
  })

  it("lists both fixtures of a double gameweek separately", () => {
    const result = creditedGoalFixtures([{ element: 2, position: 10 }], lookup)

    expect(result).toEqual([
      { element: 2, fixture: 41, goals: 1 },
      { element: 2, fixture: 52, goals: 1 },
    ])
  })

  it("ignores a scorer left on the bench", () => {
    const result = creditedGoalFixtures([{ element: 1, position: 12 }], lookup)

    expect(result).toEqual([])
  })

  it("includes a substitute who was moved into the eleven", () => {
    const result = creditedGoalFixtures([{ element: 1, position: 11 }], lookup)

    expect(result).toEqual([{ element: 1, fixture: 31, goals: 2 }])
  })

  it("ignores a starter whose only goal was an own goal", () => {
    const result = creditedGoalFixtures([{ element: 3, position: 4 }], lookup)

    expect(result).toEqual([])
  })

  it("skips picks with no live data", () => {
    const result = creditedGoalFixtures([{ element: 99, position: 1 }], lookup)

    expect(result).toEqual([])
  })
})
