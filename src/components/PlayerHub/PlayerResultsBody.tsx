import { PlayerOwnersError } from "@pbd/components/PlayerHub/PlayerOwnersError"
import { PlayerResultListSkeleton } from "@pbd/components/PlayerHub/PlayerResultListSkeleton"
import type { PlayerHubOwner } from "@pbd/types/playerHub.types"
import type { ReactNode } from "react"

type Props = {
  owner: PlayerHubOwner | null
  isLoadingSquad: boolean
  hasSquadError: boolean
  onRetry: () => void
  children: ReactNode
}

export const PlayerResultsBody = ({
  owner,
  isLoadingSquad,
  hasSquadError,
  onRetry,
  children,
}: Props) => {
  if (!owner) return children
  if (hasSquadError) return <PlayerOwnersError ownerLabel={owner.label} onRetry={onRetry} />
  if (isLoadingSquad) return <PlayerResultListSkeleton />
  return children
}
