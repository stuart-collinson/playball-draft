import { buildFixtureProgress, countSquadToPlay, resolveLineup } from "@pbd/lib/fpl/gameweek/toPlay"
import type { SquadLookups } from "@pbd/types/fpl.types"
import type { EntryEventPick, EventLiveFixture } from "@pbd/types/fpl.types"
import { describe, expect, it } from "vitest"

const fixture = (
  id: number,
  teamHome: number,
  teamAway: number,
  state: "upcoming" | "played",
): EventLiveFixture =>
  ({
    id,
    code: id,
    team_h: teamHome,
    team_a: teamAway,
    started: state === "played",
    finished: false,
    finished_provisional: state === "played",
    kickoff_time: "2026-08-28T19:00:00Z",
    minutes: state === "played" ? 90 : 0,
    team_h_score: null,
    team_a_score: null,
  }) as EventLiveFixture

const pick = (element: number, position: number): EntryEventPick =>
  ({
    element,
    position,
    multiplier: 1,
    is_captain: false,
    is_vice_captain: false,
  }) as EntryEventPick

type SquadMember = {
  element: number
  position: number
  team: number
  elementType: number
  minutes: number
}

const buildLookups = (squad: SquadMember[]): SquadLookups => ({
  teamByElement: new Map(squad.map((member) => [member.element, member.team])),
  typeByElement: new Map(squad.map((member) => [member.element, member.elementType])),
  minutesByElement: new Map(squad.map((member) => [member.element, member.minutes])),
})

const countFor = (squad: SquadMember[], fixtures: EventLiveFixture[]): number =>
  countSquadToPlay(
    squad.map((member) => pick(member.element, member.position)),
    buildFixtureProgress(fixtures),
    buildLookups(squad),
  )

const substituteFor = (
  squad: SquadMember[],
  fixtures: EventLiveFixture[],
  starterElement: number,
): number | null => {
  const resolved = resolveLineup(
    squad.map((member) => pick(member.element, member.position)),
    buildFixtureProgress(fixtures),
    buildLookups(squad),
  ).find((entry) => entry.starter.element === starterElement)

  return resolved?.substitute?.element ?? null
}

const GOALKEEPER = 1
const DEFENDER = 2
const MIDFIELDER = 3
const FORWARD = 4

const PLAYED = fixture(11, 8, 15, "played")

const starter = (element: number, elementType: number, minutes = 90): SquadMember => ({
  element,
  position: element,
  team: 8,
  elementType,
  minutes,
})

const benchPlayer = (
  element: number,
  elementType: number,
  minutes: number,
  team = 8,
): SquadMember => ({ element, position: element, team, elementType, minutes })

const startingEleven = (defenders: number, absentElement: number): SquadMember[] => {
  const midfielders = 10 - defenders - 2
  const elementTypes = [
    GOALKEEPER,
    ...Array.from({ length: defenders }, () => DEFENDER),
    ...Array.from({ length: midfielders }, () => MIDFIELDER),
    FORWARD,
    FORWARD,
  ]

  return elementTypes.map((elementType, index) =>
    starter(index + 1, elementType, index + 1 === absentElement ? 0 : 90),
  )
}

describe("countSquadToPlay", () => {
  it("counts a starter whose match has not kicked off", () => {
    const squad: SquadMember[] = [
      { element: 1, position: 1, team: 3, elementType: GOALKEEPER, minutes: 0 },
      { element: 2, position: 2, team: 8, elementType: MIDFIELDER, minutes: 81 },
    ]

    expect(countFor(squad, [fixture(12, 3, 9, "upcoming"), fixture(11, 8, 15, "played")])).toBe(1)
  })

  it("counts the bench player who replaces a starter that never played", () => {
    const squad: SquadMember[] = [
      { element: 1, position: 1, team: 8, elementType: GOALKEEPER, minutes: 90 },
      { element: 2, position: 2, team: 8, elementType: MIDFIELDER, minutes: 0 },
      { element: 3, position: 12, team: 3, elementType: MIDFIELDER, minutes: 0 },
    ]

    expect(countFor(squad, [fixture(11, 8, 15, "played"), fixture(12, 3, 9, "upcoming")])).toBe(1)
  })

  it("ignores a starter with no fixture this gameweek", () => {
    const squad: SquadMember[] = [
      { element: 1, position: 1, team: 20, elementType: GOALKEEPER, minutes: 0 },
    ]

    expect(countFor(squad, [fixture(11, 8, 15, "played")])).toBe(0)
  })

  it("leaves nothing to play once every match has finished", () => {
    const squad: SquadMember[] = [
      { element: 1, position: 1, team: 8, elementType: GOALKEEPER, minutes: 90 },
      { element: 2, position: 2, team: 15, elementType: MIDFIELDER, minutes: 90 },
      { element: 3, position: 12, team: 8, elementType: MIDFIELDER, minutes: 0 },
    ]

    expect(countFor(squad, [fixture(11, 8, 15, "played")])).toBe(0)
  })

  it("uses the reserve goalkeeper for a keeper who did not play", () => {
    const squad: SquadMember[] = [
      { element: 1, position: 1, team: 8, elementType: GOALKEEPER, minutes: 0 },
      { element: 2, position: 12, team: 3, elementType: GOALKEEPER, minutes: 0 },
      { element: 3, position: 13, team: 3, elementType: MIDFIELDER, minutes: 0 },
    ]

    expect(countFor(squad, [fixture(11, 8, 15, "played"), fixture(12, 3, 9, "upcoming")])).toBe(1)
  })
})

describe("resolveLineup", () => {
  it("skips a bench forward that would leave fewer than three defenders", () => {
    const squad = [
      ...startingEleven(3, 4),
      benchPlayer(12, GOALKEEPER, 90),
      benchPlayer(13, FORWARD, 90),
      benchPlayer(14, DEFENDER, 90),
    ]

    expect(substituteFor(squad, [PLAYED], 4)).toBe(14)
  })

  it("brings on a bench forward when the defence can spare a player", () => {
    const squad = [
      ...startingEleven(4, 5),
      benchPlayer(12, GOALKEEPER, 90),
      benchPlayer(13, FORWARD, 90),
      benchPlayer(14, DEFENDER, 90),
    ]

    expect(substituteFor(squad, [PLAYED], 5)).toBe(13)
  })

  it("subs out a starter whose club has no fixture this gameweek", () => {
    const squad: SquadMember[] = [
      { element: 1, position: 1, team: 20, elementType: MIDFIELDER, minutes: 0 },
      { element: 2, position: 12, team: 3, elementType: MIDFIELDER, minutes: 0 },
    ]
    const fixtures = [PLAYED, fixture(12, 3, 9, "upcoming")]

    expect(substituteFor(squad, fixtures, 1)).toBe(2)
    expect(countFor(squad, fixtures)).toBe(1)
  })

  it("passes over a bench player whose match went by without them playing", () => {
    const squad = [
      starter(1, MIDFIELDER, 0),
      benchPlayer(12, MIDFIELDER, 0),
      benchPlayer(13, MIDFIELDER, 90),
    ]

    expect(substituteFor(squad, [PLAYED], 1)).toBe(13)
  })

  it("only swaps a goalkeeper for a goalkeeper", () => {
    const squad = [
      starter(1, GOALKEEPER, 0),
      starter(2, MIDFIELDER, 0),
      benchPlayer(12, GOALKEEPER, 90),
      benchPlayer(13, MIDFIELDER, 90),
    ]

    expect(substituteFor(squad, [PLAYED], 1)).toBe(12)
    expect(substituteFor(squad, [PLAYED], 2)).toBe(13)
  })

  it("leaves a starter without a sub when nobody on the bench can come on", () => {
    const squad = [starter(1, MIDFIELDER, 0), benchPlayer(12, MIDFIELDER, 0)]

    expect(substituteFor(squad, [PLAYED], 1)).toBeNull()
  })
})
