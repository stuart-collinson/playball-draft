"use client"

import { PlayerProfileContent } from "@pbd/components/PlayerHub/PlayerProfileContent"
import { Button } from "@pbd/components/ui/button"
import { Drawer, DrawerClose, DrawerContent } from "@pbd/components/ui/drawer"
import { usePinnedPageScroll } from "@pbd/hooks/usePinnedPageScroll"
import { TOP_DRAWER_CLASSES } from "@pbd/lib/constants/Drawers"
import type { SearchablePlayer } from "@pbd/types/playerHub.types"
import { X } from "lucide-react"
import type { JSX } from "react"
import { useRef } from "react"

type Props = {
  playerId: number | null
  players: SearchablePlayer[]
  onClose: () => void
}

export const PlayerProfileDrawer = ({ playerId, players, onClose }: Props): JSX.Element => {
  const lastPlayerIdRef = useRef<number | null>(playerId)
  if (playerId !== null) lastPlayerIdRef.current = playerId
  const shownPlayerId = lastPlayerIdRef.current

  usePinnedPageScroll(playerId !== null)

  const indexedPlayer =
    players.find((candidate) => candidate.player.id === shownPlayerId)?.player ?? null

  return (
    <Drawer
      direction="top"
      open={playerId !== null}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose()
      }}
    >
      {shownPlayerId !== null && (
        <DrawerContent className={TOP_DRAWER_CLASSES}>
          <DrawerClose asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Close"
              className="absolute top-3 right-3 text-muted-foreground"
            >
              <X />
            </Button>
          </DrawerClose>

          <PlayerProfileContent
            key={shownPlayerId}
            playerId={shownPlayerId}
            indexedPlayer={indexedPlayer}
          />

          <span
            aria-hidden="true"
            className="mx-auto mb-3 h-2 w-[100px] shrink-0 rounded-full bg-muted"
          />
        </DrawerContent>
      )}
    </Drawer>
  )
}
