import { PlayerProfileDetails } from "@pbd/components/PlayerHub/PlayerProfileDetails"
import { PlayerProfileError } from "@pbd/components/PlayerHub/PlayerProfileError"
import { PlayerProfileSkeleton } from "@pbd/components/PlayerHub/PlayerProfileSkeleton"
import { isClientError } from "@pbd/trpc/errors"
import type { PlayerProfile } from "@pbd/types/playerHub.types"
import type { JSX } from "react"

type Props = {
  profile: PlayerProfile | undefined
  error: unknown
  onRetry: () => void
}

export const PlayerProfileBody = ({ profile, error, onRetry }: Props): JSX.Element => {
  if (profile) return <PlayerProfileDetails profile={profile} />
  if (error) return <PlayerProfileError isMissing={isClientError(error)} onRetry={onRetry} />
  return <PlayerProfileSkeleton />
}
