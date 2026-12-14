import { PlayerFreeAgentCard } from "@pbd/components/PlayerHub/PlayerFreeAgentCard"
import { PlayerOwnerCard } from "@pbd/components/PlayerHub/PlayerOwnerCard"
import { LEAGUE_LABELS } from "@pbd/lib/constants/Fpl"
import { PARTICIPANT_BY_ENTRY_ID } from "@pbd/lib/constants/Participants"
import { DEFAULT_LEAGUE_SLUG, leagueSlugForId } from "@pbd/lib/leagues"
import { managerNameForEntryId, personSlug } from "@pbd/lib/people"
import type { LeagueOwnership } from "@pbd/types/playerHub.types"
import type { JSX } from "react"

type Props = {
  ownership: LeagueOwnership[]
}

export const PlayerOwnerCards = ({ ownership }: Props): JSX.Element => (
  <div className="grid grid-cols-2 gap-2">
    {ownership.map(({ leagueId, ownerEntryId, story }) => {
      const league = leagueSlugForId(leagueId) ?? DEFAULT_LEAGUE_SLUG
      const leagueLabel = LEAGUE_LABELS[league]

      if (ownerEntryId === null)
        return <PlayerFreeAgentCard key={leagueId} league={league} leagueLabel={leagueLabel} />

      const ownerName = managerNameForEntryId(ownerEntryId, `Entry ${ownerEntryId}`)
      const participant = PARTICIPANT_BY_ENTRY_ID[ownerEntryId]

      return (
        <PlayerOwnerCard
          key={leagueId}
          league={league}
          leagueLabel={leagueLabel}
          ownerName={ownerName}
          ownerSlug={personSlug(participant?.name ?? ownerName)}
          story={story}
        />
      )
    })}
  </div>
)
