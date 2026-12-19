import { LEAGUE_IDS } from "@pbd/lib/constants/Fpl"
import { PARTICIPANTS } from "@pbd/lib/constants/Participants"
import {
  filterPlayers,
  ownedElementIdsOf,
  parsePlayerHubFilters,
} from "@pbd/lib/fpl/playerHub/filters"
import { toSearchableIndex } from "@pbd/lib/fpl/playerHub/search"
import type { PlayerHubClub, PlayerHubFilters, PlayerSearchEntry } from "@pbd/types/playerHub.types"
import { describe, expect, it } from "vitest"

const ARSENAL: PlayerHubClub = { shortName: "ARS", name: "Arsenal" }

const CHELSEA: PlayerHubClub = { shortName: "CHE", name: "Chelsea" }

const CLUBS = [ARSENAL, CHELSEA]

const NO_FILTERS = { club: null, position: null }

const RICHARD_KANE = PARTICIPANTS.find((participant) => participant.name === "Richard Kane")

const entry = (id: number, club: string, position: string): PlayerSearchEntry => ({
  id,
  webName: `P${id}`,
  fullName: `Player ${id}`,
  club,
  position,
  totalPoints: 100 - id,
})

const SAKA = entry(1, "ARS", "MID")
const RAYA = entry(2, "ARS", "GK")
const PALMER = entry(3, "CHE", "MID")
const SANCHEZ = entry(4, "CHE", "GK")

const CANDIDATES = toSearchableIndex({
  players: [SAKA, RAYA, PALMER, SANCHEZ],
  clubs: CLUBS,
}).players

const params =
  (values: Record<string, string>) =>
  (key: string): string | null =>
    values[key] ?? null

const filteredIds = (
  filters: Pick<PlayerHubFilters, "club" | "position">,
  ownedElementIds: ReadonlySet<number> | null,
): number[] =>
  filterPlayers(CANDIDATES, filters, ownedElementIds).map((candidate) => candidate.player.id)

describe("parsePlayerHubFilters", () => {
  it("reads the club, position and owner named in the URL", () => {
    const filters = parsePlayerHubFilters(
      params({ club: "ARS", position: "MID", owner: "richard-kane" }),
      CLUBS,
    )

    expect(filters).toEqual({
      club: ARSENAL,
      position: { code: "MID", label: "Midfielders" },
      owner: {
        slug: "richard-kane",
        label: "Dicky",
        entryId: RICHARD_KANE?.entryId,
        leagueId: LEAGUE_IDS.CHAMPIONSHIP,
      },
    })
  })

  it("applies no filters when the URL names none", () => {
    expect(parsePlayerHubFilters(params({}), CLUBS)).toEqual({
      club: null,
      position: null,
      owner: null,
    })
  })

  it("ignores a club, position or owner it does not recognise", () => {
    const filters = parsePlayerHubFilters(
      params({ club: "XYZ", position: "Striker", owner: "nobody-here" }),
      CLUBS,
    )

    expect(filters).toEqual({ club: null, position: null, owner: null })
  })
})

describe("ownedElementIdsOf", () => {
  it("keeps only the players the given entry owns", () => {
    const owned = ownedElementIdsOf(
      [
        { elementId: 1, entryId: 10 },
        { elementId: 2, entryId: 20 },
        { elementId: 3, entryId: 10 },
      ],
      10,
    )

    expect([...owned]).toEqual([1, 3])
  })
})

describe("filterPlayers", () => {
  it("keeps every player when no filter is set", () => {
    expect(filteredIds(NO_FILTERS, null)).toEqual([1, 2, 3, 4])
  })

  it("keeps only the chosen club's players", () => {
    expect(filteredIds({ club: CHELSEA, position: null }, null)).toEqual([3, 4])
  })

  it("keeps only players in the chosen position", () => {
    expect(
      filteredIds({ club: null, position: { code: "GK", label: "Goalkeepers" } }, null),
    ).toEqual([2, 4])
  })

  it("keeps only the owner's players, in their original order", () => {
    expect(filteredIds(NO_FILTERS, new Set([4, 1]))).toEqual([1, 4])
  })

  it("keeps a player only when he passes every filter at once", () => {
    const midfielders = { code: "MID", label: "Midfielders" }

    expect(filteredIds({ club: ARSENAL, position: midfielders }, new Set([1, 3]))).toEqual([1])
  })

  it("keeps nobody when the owner has no players", () => {
    expect(filteredIds(NO_FILTERS, new Set())).toEqual([])
  })
})
