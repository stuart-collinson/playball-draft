import { PLAYER_HUB_PARAMS, POSITION_FILTERS } from "@pbd/lib/constants/PlayerHub"
import { participantForSlug, participantLabelForSlug } from "@pbd/lib/people"
import type {
  OwnedPlayer,
  PlayerHubClub,
  PlayerHubFilters,
  PlayerHubOwner,
  SearchablePlayer,
} from "@pbd/types/playerHub.types"

type ReadParam = (key: string) => string | null

const ownerForSlug = (slug: string | null): PlayerHubOwner | null => {
  if (slug === null) return null
  const participant = participantForSlug(slug)
  if (!participant) return null

  return {
    slug,
    label: participantLabelForSlug(slug),
    entryId: participant.entryId,
    leagueId: participant.leagueId,
  }
}

export const parsePlayerHubFilters = (
  read: ReadParam,
  clubs: PlayerHubClub[],
): PlayerHubFilters => {
  const club = read(PLAYER_HUB_PARAMS.club)
  const position = read(PLAYER_HUB_PARAMS.position)

  return {
    club: clubs.find((candidate) => candidate.shortName === club) ?? null,
    position: POSITION_FILTERS.find((candidate) => candidate.code === position) ?? null,
    owner: ownerForSlug(read(PLAYER_HUB_PARAMS.owner)),
  }
}

export const ownedElementIdsOf = (ownedPlayers: OwnedPlayer[], entryId: number): Set<number> =>
  new Set(ownedPlayers.filter((owned) => owned.entryId === entryId).map((owned) => owned.elementId))

export const filterPlayers = (
  candidates: SearchablePlayer[],
  { club, position }: Pick<PlayerHubFilters, "club" | "position">,
  ownedElementIds: ReadonlySet<number> | null,
): SearchablePlayer[] =>
  candidates.filter(
    ({ player }) =>
      (club === null || player.club === club.shortName) &&
      (position === null || player.position === position.code) &&
      (ownedElementIds === null || ownedElementIds.has(player.id)),
  )
