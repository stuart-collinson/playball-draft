import { selectContenders, summariseLeagueWeek } from "@pbd/lib/fpl/gameweek/gameweekSummary"
import { buildFixtureProgress } from "@pbd/lib/fpl/gameweek/toPlay"
import type { EntryEventPick, EventLiveFixture } from "@pbd/types/fpl.types"
import type { SummaryContext, SummarySquad } from "@pbd/types/gameweekSummary.types"
import { describe, expect, it } from "vitest"

type Line = { name: string; points: number; toPlay: number }

type Member = {
  element: number
  position: number
  team: number
  elementType: number
  minutes: number
  points: number
  goals?: number
  pointsPerGame?: number
  name: string
}

const FORWARD = 4
const MIDFIELDER = 3

const line = (name: string, points: number, toPlay: number): Line => ({ name, points, toPlay })

const shownNames = (lines: Line[]): string[] =>
  selectContenders(lines).shown.map((shownLine) => shownLine.name)

const shownStandings = (lines: Line[]): string[] =>
  selectContenders(lines).shown.map((shownLine) => `${shownLine.name}:${shownLine.standing}`)

const fixture = (
  id: number,
  teamHome: number,
  teamAway: number,
  state: "upcoming" | "played",
): EventLiveFixture => ({
  id,
  team_h: teamHome,
  team_a: teamAway,
  started: state === "played",
  finished: false,
  finished_provisional: state === "played",
  kickoff_time: "2026-12-06T14:00:00Z",
  team_h_score: null,
  team_a_score: null,
})

const pick = (member: Member): EntryEventPick => ({
  element: member.element,
  position: member.position,
  multiplier: 1,
  is_captain: false,
  is_vice_captain: false,
})

const contextFor = (members: Member[], fixtures: EventLiveFixture[]): SummaryContext => ({
  progress: buildFixtureProgress(fixtures),
  lookups: {
    teamByElement: new Map(members.map((member) => [member.element, member.team])),
    typeByElement: new Map(members.map((member) => [member.element, member.elementType])),
    minutesByElement: new Map(members.map((member) => [member.element, member.minutes])),
    pointsByElement: new Map(members.map((member) => [member.element, member.points])),
    returnsByElement: new Map(
      members.map((member) => [
        member.element,
        { goals: member.goals ?? 0, assists: 0, cleanSheets: 0, goalsConceded: 0 },
      ]),
    ),
  },
  playerNames: new Map(
    members.map((member) => [member.element, { name: member.name, club: "ARS" }]),
  ),
  pointsPerGame: new Map(members.map((member) => [member.element, member.pointsPerGame ?? 0])),
})

const squadOf = (
  entryApiId: number,
  fullName: string,
  members: Member[],
  tablePosition = entryApiId,
): SummarySquad => ({
  entryApiId,
  fullName,
  picks: members.map(pick),
  leaguePoints: 600,
  tablePosition,
})

const AT_RORYS_MESSAGE: Line[] = [
  line("Wan", 8, 5),
  line("Rob", 18, 4),
  line("Teece", 22, 3),
  line("Smyff", 28, 3),
  line("Stu", 33, 4),
  line("Rory", 34, 0),
  line("Jakers", 44, 4),
  line("Pete", 57, 1),
]

const SATURDAY_LUNCHTIME: Line[] = [
  line("Wan", 0, 9),
  line("Jakers", 0, 11),
  line("Pete", 1, 10),
  line("Teece", 2, 10),
  line("Rob", 3, 10),
  line("Smyff", 5, 9),
  line("Stu", 5, 10),
  line("Rory", 10, 8),
]

const FULL_TIME: Line[] = [
  line("Wan", 24, 0),
  line("Rob", 33, 0),
  line("Rory", 34, 0),
  line("Smyff", 36, 0),
  line("Teece", 36, 0),
  line("Stu", 42, 0),
  line("Pete", 59, 0),
  line("Jakers", 70, 0),
]

describe("selectContenders", () => {
  it("picks the same five managers the group chat did on the sunday of gameweek 14", () => {
    expect(shownStandings(AT_RORYS_MESSAGE)).toEqual([
      "Wan:bottom",
      "Rob:in-it",
      "Teece:in-it",
      "Smyff:in-it",
      "Rory:in-it",
    ])
  })

  it("leaves out a manager whose players left should lift them above someone already finished", () => {
    expect(shownNames(AT_RORYS_MESSAGE)).not.toContain("Stu")
  })

  it("caps the list at five and counts everyone else still in it", () => {
    const { shown, hiddenContenders } = selectContenders(SATURDAY_LUNCHTIME)

    expect(shown.map((shownLine) => shownLine.name)).toEqual([
      "Wan",
      "Jakers",
      "Pete",
      "Teece",
      "Rob",
    ])
    expect(hiddenContenders).toBe(3)
  })

  it("pads a settled week to three rows with the next lowest marked clear", () => {
    const { shown, hiddenContenders } = selectContenders(FULL_TIME)

    expect(shown.map((shownLine) => `${shownLine.name}:${shownLine.standing}`)).toEqual([
      "Wan:bottom",
      "Rob:clear",
      "Rory:clear",
    ])
    expect(hiddenContenders).toBe(0)
  })

  it("still shows whoever is bottom right now even if their players left should lift them clear", () => {
    const lines = [line("Climber", 30, 5), line("Finished", 32, 0), line("Comfortable", 50, 0)]

    expect(shownStandings(lines)).toEqual(["Climber:bottom", "Finished:in-it", "Comfortable:clear"])
  })
})

describe("summariseLeagueWeek", () => {
  const tzolis: Member = {
    element: 1,
    position: 1,
    team: 8,
    elementType: FORWARD,
    minutes: 0,
    points: 0,
    name: "Tzolis",
  }

  it("shows a pending auto-sub and counts the sub as still to play", () => {
    const kostoulas: Member = {
      element: 2,
      position: 12,
      team: 3,
      elementType: FORWARD,
      minutes: 0,
      points: 0,
      name: "Kostoulas",
    }
    const fixtures = [fixture(11, 8, 15, "played"), fixture(12, 3, 9, "upcoming")]

    const [manager] = summariseLeagueWeek(
      [squadOf(1, "Rob McNutt", [tzolis, kostoulas])],
      contextFor([tzolis, kostoulas], fixtures),
    ).managers

    expect(manager?.toPlay).toBe(1)
    expect(manager?.playersLeft.map((player) => player.name)).toEqual(["Kostoulas"])
    expect(manager?.autoSubs).toEqual([
      expect.objectContaining({
        outgoing: expect.objectContaining({ name: "Tzolis" }),
        incoming: expect.objectContaining({ name: "Kostoulas", fixturesLeft: 1 }),
        points: 0,
        isPending: true,
      }),
    ])
  })

  it("adds the sub's points once his match is over", () => {
    const kostoulas: Member = {
      element: 2,
      position: 12,
      team: 3,
      elementType: FORWARD,
      minutes: 20,
      points: 1,
      name: "Kostoulas",
    }
    const fixtures = [fixture(11, 8, 15, "played"), fixture(12, 3, 9, "played")]

    const [manager] = summariseLeagueWeek(
      [squadOf(1, "Rob McNutt", [tzolis, kostoulas])],
      contextFor([tzolis, kostoulas], fixtures),
    ).managers

    expect(manager?.points).toBe(1)
    expect(manager?.playersLeft).toEqual([])
    expect(manager?.autoSubs[0]).toMatchObject({ points: 1, isPending: false })
  })

  it("breaks a tie on points with the real tiebreakers, so fewer goals sits lower", () => {
    const scorer: Member = {
      element: 1,
      position: 1,
      team: 8,
      elementType: MIDFIELDER,
      minutes: 90,
      points: 5,
      goals: 1,
      name: "Scorer",
    }
    const grinder: Member = { ...scorer, element: 2, goals: 0, name: "Grinder" }
    const fixtures = [fixture(11, 8, 15, "played")]

    const { managers } = summariseLeagueWeek(
      [squadOf(1, "Goal Getter", [scorer], 1), squadOf(2, "Nil Return", [grinder], 2)],
      contextFor([scorer, grinder], fixtures),
    )

    expect(managers.map((manager) => `${manager.name}:${manager.standing}`)).toEqual([
      "Nil Return:bottom",
      "Goal Getter:in-it",
    ])
  })

  it("projects the finish from the season points per game of each player still to play", () => {
    const finished: Member = {
      ...tzolis,
      minutes: 90,
      points: 7,
      pointsPerGame: 9.9,
      name: "Finished",
    }
    const waiting: Member = {
      ...tzolis,
      element: 2,
      position: 2,
      minutes: 0,
      team: 3,
      pointsPerGame: 4.6,
      name: "Waiting",
    }
    const fixtures = [fixture(11, 8, 15, "played"), fixture(12, 3, 9, "upcoming")]

    const [manager] = summariseLeagueWeek(
      [squadOf(1, "Solo Manager", [finished, waiting])],
      contextFor([finished, waiting], fixtures),
    ).managers

    expect(manager).toMatchObject({ points: 7, toPlay: 1, projected: 12 })
  })
})
