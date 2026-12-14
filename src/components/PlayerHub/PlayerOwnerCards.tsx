import { PlayerOwnershipCard } from "@pbd/components/PlayerHub/PlayerOwnershipCard"
import type { LeagueOwnership } from "@pbd/types/playerHub.types"
import type { JSX } from "react"

type Props = {
  ownership: LeagueOwnership[]
}

export const PlayerOwnerCards = ({ ownership }: Props): JSX.Element => (
  <div className="grid grid-cols-2 gap-2">
    {ownership.map((league) => (
      <PlayerOwnershipCard key={league.leagueId} ownership={league} />
    ))}
  </div>
)
