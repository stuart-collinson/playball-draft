import { PlayerOwnerCard } from "@pbd/components/PlayerHub/PlayerOwnerCard"
import { PlayerOwnerPlaceholderCard } from "@pbd/components/PlayerHub/PlayerOwnerPlaceholderCard"
import { LEAGUE_LABELS } from "@pbd/lib/constants/Fpl"
import { PARTICIPANT_BY_ENTRY_ID } from "@pbd/lib/constants/Participants"
import { OWNER_PLACEHOLDER_COPY } from "@pbd/lib/constants/PlayerHub"
import { DEFAULT_LEAGUE_SLUG, leagueSlugForId } from "@pbd/lib/leagues"
import { managerNameForEntryId, personSlug } from "@pbd/lib/people"
import type { LeagueOwnership } from "@pbd/types/playerHub.types"
import type { JSX } from "react"

type Props = {
  ownership: LeagueOwnership
}

export const PlayerOwnershipCard = ({ ownership }: Props): JSX.Element => {
  const league = leagueSlugForId(ownership.leagueId) ?? DEFAULT_LEAGUE_SLUG
  const leagueLabel = LEAGUE_LABELS[league]

  if (ownership.status !== "owned")
    return (
      <PlayerOwnerPlaceholderCard
        league={league}
        leagueLabel={leagueLabel}
        copy={OWNER_PLACEHOLDER_COPY[ownership.status]}
      />
    )

  const { ownerEntryId, story } = ownership
  const ownerName = managerNameForEntryId(ownerEntryId, `Entry ${ownerEntryId}`)
  const participant = PARTICIPANT_BY_ENTRY_ID[ownerEntryId]

  return (
    <PlayerOwnerCard
      league={league}
      leagueLabel={leagueLabel}
      ownerName={ownerName}
      ownerSlug={personSlug(participant?.name ?? ownerName)}
      story={story}
    />
  )
}
