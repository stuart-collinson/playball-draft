"use client"

import { EmptyState } from "@pbd/components/EmptyState/EmptyState"
import { PlayerResultRow } from "@pbd/components/PlayerHub/PlayerResultRow"
import { Button } from "@pbd/components/ui/button"
import type { PlayerSearchEntry } from "@pbd/types/playerHub.types"
import { useState } from "react"

type Props = {
  heading: string
  players: PlayerSearchEntry[]
  emptyMessage: string
  onSelect: (playerId: number) => void
}

const RESULT_PAGE_SIZE = 25

export const PlayerResultList = ({ heading, players, emptyMessage, onSelect }: Props) => {
  const [visibleCount, setVisibleCount] = useState(RESULT_PAGE_SIZE)

  if (players.length === 0) return <EmptyState title="No Players Found" message={emptyMessage} />

  const visiblePlayers = players.slice(0, visibleCount)
  const hiddenCount = players.length - visiblePlayers.length

  return (
    <section aria-label={heading} className="flex flex-col gap-2.5">
      <div className="flex items-center gap-2">
        <span className="shrink-0 text-[9px] font-black uppercase tracking-[0.25em] text-muted-foreground">
          {heading}
        </span>
        <div className="h-px flex-1 bg-border" />
      </div>
      <ul className="divide-y divide-border/60 overflow-hidden rounded-2xl border border-border/60 bg-card">
        {visiblePlayers.map((player) => (
          <li key={player.id}>
            <PlayerResultRow player={player} onSelect={onSelect} />
          </li>
        ))}
      </ul>
      {hiddenCount > 0 && (
        <Button
          variant="outline"
          aria-label={`Show more players, ${hiddenCount} left`}
          onClick={() => setVisibleCount((count) => count + RESULT_PAGE_SIZE)}
          className="rounded-xl font-semibold"
        >
          Show more
          <span className="font-normal text-muted-foreground tabular-nums">{hiddenCount} left</span>
        </Button>
      )}
    </section>
  )
}
