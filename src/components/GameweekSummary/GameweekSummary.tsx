"use client"

import { GameweekSummaryButton } from "@pbd/components/GameweekSummary/GameweekSummaryButton"
import { GameweekSummaryDrawer } from "@pbd/components/GameweekSummary/GameweekSummaryDrawer"
import { Drawer, DrawerTrigger } from "@pbd/components/ui/drawer"
import { useGameState } from "@pbd/hooks/fpl/useGameState"
import { usePinnedPageScroll } from "@pbd/hooks/usePinnedPageScroll"
import type { LeagueSlug } from "@pbd/lib/constants/Fpl"
import type { JSX } from "react"
import { useState } from "react"

type Props = {
  league: LeagueSlug
}

export const GameweekSummary = ({ league }: Props): JSX.Element | null => {
  const { data: gameState } = useGameState()
  const [open, setOpen] = useState(false)

  usePinnedPageScroll(open)

  if (!gameState?.isGameweekActive && !open) return null

  return (
    <Drawer direction="top" open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <GameweekSummaryButton league={league} />
      </DrawerTrigger>
      <GameweekSummaryDrawer league={league} isOpen={open} />
    </Drawer>
  )
}
