import { buildPlayerSearchIndex } from "@pbd/lib/fpl/playerHub/searchIndex"
import type { FplElement, FplTeam } from "@pbd/types/fpl.types"
import { describe, expect, it } from "vitest"

const element = (id: number, totalPoints: number, overrides: Partial<FplElement> = {}) =>
  ({
    id,
    web_name: `P${id}`,
    first_name: "First",
    second_name: `Last${id}`,
    team: 1,
    element_type: 3,
    total_points: totalPoints,
    ...overrides,
  }) as FplElement

const TEAMS = [{ id: 1, short_name: "CHE", name: "Chelsea" }] as FplTeam[]

describe("buildPlayerSearchIndex", () => {
  it("describes each player by name, club and position", () => {
    const {
      players: [entry],
    } = buildPlayerSearchIndex({
      elements: [
        element(154, 80, {
          web_name: "Palmer",
          first_name: "Cole",
          second_name: "Palmer",
          element_type: 3,
        }),
      ],
      teams: TEAMS,
    })

    expect(entry).toEqual({
      id: 154,
      webName: "Palmer",
      fullName: "Cole Palmer",
      club: "CHE",
      position: "MID",
      totalPoints: 80,
    })
  })

  it("orders players by season points, then by id", () => {
    const { players } = buildPlayerSearchIndex({
      elements: [element(3, 10), element(2, 50), element(1, 10)],
      teams: TEAMS,
    })

    expect(players.map((entry) => entry.id)).toEqual([2, 1, 3])
  })

  it("leaves the club blank for a team FPL does not list", () => {
    const {
      players: [entry],
    } = buildPlayerSearchIndex({
      elements: [element(1, 0, { team: 99 })],
      teams: TEAMS,
    })

    expect(entry?.club).toBe("")
  })

  it("lists every club FPL has this season, alphabetically by name", () => {
    const { clubs } = buildPlayerSearchIndex({
      elements: [],
      teams: [
        { id: 2, short_name: "WOL", name: "Wolves" },
        { id: 1, short_name: "ARS", name: "Arsenal" },
        { id: 3, short_name: "MUN", name: "Man Utd" },
      ] as FplTeam[],
    })

    expect(clubs).toEqual([
      { shortName: "ARS", name: "Arsenal" },
      { shortName: "MUN", name: "Man Utd" },
      { shortName: "WOL", name: "Wolves" },
    ])
  })
})
