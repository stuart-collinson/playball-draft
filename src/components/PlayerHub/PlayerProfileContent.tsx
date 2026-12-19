"use client"

import { DrawerScrollArea } from "@pbd/components/DrawerScrollArea/DrawerScrollArea"
import { PlayerProfileBody } from "@pbd/components/PlayerHub/PlayerProfileBody"
import { PlayerProfileHeader } from "@pbd/components/PlayerHub/PlayerProfileHeader"
import { usePlayerProfile } from "@pbd/hooks/fpl/usePlayerProfile"
import type { PlayerSearchEntry } from "@pbd/types/playerHub.types"
import type { JSX } from "react"

type Props = {
  playerId: number
  indexedPlayer: PlayerSearchEntry | null
}

const LOADING_DESCRIPTION = "Loading player"

const UNKNOWN_DESCRIPTION = "Not in FPL's player list"

export const PlayerProfileContent = ({ playerId, indexedPlayer }: Props): JSX.Element => {
  const { data: profile, error, refetch } = usePlayerProfile(playerId)

  return (
    <>
      <PlayerProfileHeader
        player={indexedPlayer ?? profile?.player ?? null}
        fallbackDescription={error ? UNKNOWN_DESCRIPTION : LOADING_DESCRIPTION}
      />
      <DrawerScrollArea className="flex flex-col px-4 pb-3">
        <PlayerProfileBody profile={profile} error={error} onRetry={() => void refetch()} />
      </DrawerScrollArea>
    </>
  )
}
