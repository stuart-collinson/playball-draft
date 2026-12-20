"use client"

import { Skeleton } from "@pbd/components/ui/skeleton"
import { useGameState } from "@pbd/hooks/fpl/useGameState"

export const GameweekBadge = () => {
  const { data: gameState, isPending } = useGameState()

  if (isPending) return <Skeleton className="h-5 w-12" />
  if (!gameState || gameState.currentEvent === null) return null

  return (
    <p className="flex items-baseline gap-1.5 font-mono leading-none">
      <span className="sr-only">Gameweek</span>
      <span aria-hidden="true" className="text-[11px] text-muted-foreground tracking-[0.12em]">
        GW
      </span>
      <span className="font-semibold text-base tabular-nums">{gameState.currentEvent}</span>
    </p>
  )
}
