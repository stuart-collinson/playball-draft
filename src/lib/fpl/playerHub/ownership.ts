import { ON_WAIVERS_ELEMENT_STATUS } from "@pbd/lib/constants/Fpl"
import { findCurrentAcquisition } from "@pbd/lib/fpl/playerHub/ownerStory"
import type { ElementStatusResponse } from "@pbd/types/fpl.types"
import type {
  LeagueMoves,
  LeagueOwnership,
  OwnedPlayer,
  OwnerStory,
} from "@pbd/types/playerHub.types"

export type LeagueOwnershipSources = {
  leagueId: number
  statuses: ElementStatusResponse | null
  moves: LeagueMoves | null
}

export type PointsSince = (event: number) => number | null

const tellOwnerStory = (
  owned: OwnedPlayer,
  moves: LeagueMoves | null,
  pointsSince: PointsSince,
): OwnerStory | null => {
  if (!moves) return null
  const acquisition = findCurrentAcquisition(owned, moves)
  if (!acquisition) return null
  return { acquisition, pointsSince: pointsSince(acquisition.event) }
}

export const listOwnedPlayers = (statuses: ElementStatusResponse): OwnedPlayer[] =>
  statuses.element_status.flatMap((status) =>
    status.owner === null ? [] : [{ elementId: status.element, entryId: status.owner }],
  )

export const describeOwnership = (
  elementId: number,
  { leagueId, statuses, moves }: LeagueOwnershipSources,
  pointsSince: PointsSince,
): LeagueOwnership => {
  if (!statuses) return { leagueId, status: "unknown" }

  const elementStatus = statuses.element_status.find((status) => status.element === elementId)
  const ownerEntryId = elementStatus?.owner ?? null
  if (ownerEntryId === null)
    return {
      leagueId,
      status: elementStatus?.status === ON_WAIVERS_ELEMENT_STATUS ? "onWaivers" : "freeAgent",
    }

  return {
    leagueId,
    status: "owned",
    ownerEntryId,
    story: tellOwnerStory({ elementId, entryId: ownerEntryId }, moves, pointsSince),
  }
}
