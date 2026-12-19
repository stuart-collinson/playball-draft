import { describeOwnership, listOwnedPlayers } from "@pbd/lib/fpl/playerHub/ownership"
import type { DraftChoice, ElementStatusResponse } from "@pbd/types/fpl.types"
import type { LeagueMoves } from "@pbd/types/playerHub.types"
import { describe, expect, it } from "vitest"

const PALMER = 154

const OWNER = 19443

const LEAGUE = 4683

const statuses = (owner: number | null, status = owner ? "o" : "a"): ElementStatusResponse => ({
  element_status: [
    { element: 1, in_accepted_trade: false, owner: 77, status: "o" },
    { element: PALMER, in_accepted_trade: false, owner, status },
  ],
})

const DRAFTED_BY_OWNER: DraftChoice = {
  choice_time: "2026-08-20T20:01:33Z",
  element: PALMER,
  entry: OWNER,
  entry_name: "",
  id: 1,
  index: 3,
  draft: 1,
  league: LEAGUE,
  pick: 3,
  player_first_name: "",
  player_last_name: "",
  round: 1,
  seconds_to_pick: null,
  was_auto: false,
}

const MOVES: LeagueMoves = {
  startEvent: 1,
  choices: [DRAFTED_BY_OWNER],
  transactions: [],
  trades: [],
}

const pointsFromGameweek = (event: number): number => 100 - event

describe("describeOwnership", () => {
  it("names the owner and tells how they got him", () => {
    const result = describeOwnership(
      PALMER,
      { leagueId: LEAGUE, statuses: statuses(OWNER), moves: MOVES },
      pointsFromGameweek,
    )

    expect(result).toEqual({
      leagueId: LEAGUE,
      status: "owned",
      ownerEntryId: OWNER,
      story: { acquisition: { kind: "draft", event: 1, round: 1, pick: 3 }, pointsSince: 99 },
    })
  })

  it("calls a player nobody owns a free agent", () => {
    const result = describeOwnership(
      PALMER,
      { leagueId: LEAGUE, statuses: statuses(null), moves: MOVES },
      pointsFromGameweek,
    )

    expect(result).toEqual({ leagueId: LEAGUE, status: "freeAgent" })
  })

  it("says a freshly dropped player is on waivers rather than up for grabs", () => {
    const result = describeOwnership(
      PALMER,
      { leagueId: LEAGUE, statuses: statuses(null, "w"), moves: MOVES },
      pointsFromGameweek,
    )

    expect(result).toEqual({ leagueId: LEAGUE, status: "onWaivers" })
  })

  it("calls a player missing from the league's list a free agent", () => {
    const result = describeOwnership(
      999,
      { leagueId: LEAGUE, statuses: statuses(OWNER), moves: MOVES },
      pointsFromGameweek,
    )

    expect(result).toEqual({ leagueId: LEAGUE, status: "freeAgent" })
  })

  it("says the owner is unknown rather than free when ownership could not be read", () => {
    const result = describeOwnership(
      PALMER,
      { leagueId: LEAGUE, statuses: null, moves: MOVES },
      pointsFromGameweek,
    )

    expect(result).toEqual({ leagueId: LEAGUE, status: "unknown" })
  })

  it("still names the owner but tells no story when the league's moves could not be read", () => {
    const result = describeOwnership(
      PALMER,
      { leagueId: LEAGUE, statuses: statuses(OWNER), moves: null },
      pointsFromGameweek,
    )

    expect(result).toEqual({ leagueId: LEAGUE, status: "owned", ownerEntryId: OWNER, story: null })
  })

  it("keeps the story but leaves points blank when the player's history could not be read", () => {
    const result = describeOwnership(
      PALMER,
      { leagueId: LEAGUE, statuses: statuses(OWNER), moves: MOVES },
      () => null,
    )

    expect(result).toMatchObject({ status: "owned", story: { pointsSince: null } })
  })
})

describe("listOwnedPlayers", () => {
  it("pairs each owned player with the entry that owns him", () => {
    const owned = listOwnedPlayers(statuses(OWNER))

    expect(owned).toEqual([
      { elementId: 1, entryId: 77 },
      { elementId: PALMER, entryId: OWNER },
    ])
  })

  it("leaves out free agents and players on waivers", () => {
    const owned = listOwnedPlayers({
      element_status: [
        { element: 1, in_accepted_trade: false, owner: null, status: "a" },
        { element: 2, in_accepted_trade: false, owner: null, status: "w" },
        { element: 3, in_accepted_trade: false, owner: OWNER, status: "o" },
      ],
    })

    expect(owned).toEqual([{ elementId: 3, entryId: OWNER }])
  })
})
