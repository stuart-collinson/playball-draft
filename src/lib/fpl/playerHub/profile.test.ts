import {
  availabilityOf,
  buildSeasonStats,
  buildUpcomingFixtures,
  countAppearances,
  groupHistoryByGameweek,
} from "@pbd/lib/fpl/playerHub/profile"
import type {
  ElementSummaryFixture,
  ElementSummaryHistoryEntry,
  FplElement,
} from "@pbd/types/fpl.types"
import { describe, expect, it } from "vitest"

const CLUBS = new Map([
  [1, "ARS"],
  [2, "AVL"],
  [15, "MCI"],
])

const match = (overrides: Partial<ElementSummaryHistoryEntry>): ElementSummaryHistoryEntry => ({
  element: 154,
  event: 1,
  total_points: 2,
  minutes: 90,
  opponent_team: 1,
  ...overrides,
})

const fixture = (overrides: Partial<ElementSummaryFixture>): ElementSummaryFixture => ({
  event: 16,
  is_home: true,
  team_h: 6,
  team_a: 2,
  difficulty: 3,
  started: false,
  finished: false,
  ...overrides,
})

const element = (overrides: Partial<FplElement>): FplElement =>
  ({
    status: "a",
    news: "",
    chance_of_playing_next_round: null,
    ...overrides,
  }) as FplElement

describe("groupHistoryByGameweek", () => {
  it("adds both matches of a double gameweek together", () => {
    const gameweeks = groupHistoryByGameweek(
      [
        match({ event: 5, total_points: 6, opponent_team: 1 }),
        match({ event: 5, total_points: 3, opponent_team: 15 }),
      ],
      CLUBS,
    )

    expect(gameweeks).toEqual([{ event: 5, points: 9, opponents: ["ARS", "MCI"] }])
  })

  it("orders gameweeks from earliest to latest", () => {
    const gameweeks = groupHistoryByGameweek(
      [match({ event: 9 }), match({ event: 2 }), match({ event: 5 })],
      CLUBS,
    )

    expect(gameweeks.map((gameweek) => gameweek.event)).toEqual([2, 5, 9])
  })
})

describe("countAppearances", () => {
  it("counts only matches the player got on the pitch in", () => {
    expect(
      countAppearances([match({ minutes: 90 }), match({ minutes: 0 }), match({ minutes: 1 })]),
    ).toBe(2)
  })
})

describe("buildUpcomingFixtures", () => {
  it("names the opponent and venue from the player's side of the fixture", () => {
    const fixtures = buildUpcomingFixtures(
      [
        fixture({ event: 16, is_home: true, team_h: 6, team_a: 2 }),
        fixture({ event: 17, is_home: false, team_h: 15, team_a: 6, difficulty: 5 }),
      ],
      CLUBS,
      3,
    )

    expect(fixtures).toEqual([
      { event: 16, opponent: "AVL", isHome: true, difficulty: 3 },
      { event: 17, opponent: "MCI", isHome: false, difficulty: 5 },
    ])
  })

  it("skips fixtures already under way, finished or not yet given a gameweek", () => {
    const fixtures = buildUpcomingFixtures(
      [
        fixture({ event: 15, started: true }),
        fixture({ event: 14, finished: true }),
        fixture({ event: null }),
        fixture({ event: 18 }),
      ],
      CLUBS,
      3,
    )

    expect(fixtures.map((upcoming) => upcoming.event)).toEqual([18])
  })

  it("keeps only the soonest fixtures up to the count", () => {
    const fixtures = buildUpcomingFixtures(
      [fixture({ event: 19 }), fixture({ event: 17 }), fixture({ event: 18 })],
      CLUBS,
      2,
    )

    expect(fixtures.map((upcoming) => upcoming.event)).toEqual([17, 18])
  })
})

describe("availabilityOf", () => {
  it("says nothing about an available player", () => {
    expect(availabilityOf(element({ status: "a" }))).toBeNull()
  })

  it("flags a doubtful player amber with FPL's news", () => {
    const availability = availabilityOf(
      element({ status: "d", chance_of_playing_next_round: 75, news: "Knock - 75% chance" }),
    )

    expect(availability).toEqual({ flag: "amber", news: "Knock - 75% chance" })
  })

  it("flags an injured player red", () => {
    expect(availabilityOf(element({ status: "i", news: "Hamstring" }))?.flag).toBe("red")
  })
})

describe("buildSeasonStats", () => {
  it("reads FPL's decimal strings as numbers and falls back to zero", () => {
    const stats = buildSeasonStats(
      element({
        expected_goals: "11.51",
        expected_assists: "",
        expected_goal_involvements: "12.54",
        points_per_game: "6.7",
        form: "abc",
      }),
      15,
    )

    expect(stats).toMatchObject({
      appearances: 15,
      expectedGoals: 11.51,
      expectedAssists: 0,
      expectedGoalInvolvements: 12.54,
      pointsPerGame: 6.7,
      form: 0,
    })
  })
})
