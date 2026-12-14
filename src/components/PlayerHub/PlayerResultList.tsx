import { EmptyState } from "@pbd/components/EmptyState/EmptyState"
import { PlayerResultRow } from "@pbd/components/PlayerHub/PlayerResultRow"
import type { PlayerSearchEntry } from "@pbd/types/playerHub.types"
import type { JSX } from "react"

type Props = {
  heading: string
  players: PlayerSearchEntry[]
  query: string
  onSelect: (playerId: number) => void
}

export const PlayerResultList = ({ heading, players, query, onSelect }: Props): JSX.Element => {
  if (players.length === 0)
    return (
      <EmptyState title="No Players Found" message={`Nobody in FPL matches “${query.trim()}”.`} />
    )

  return (
    <section aria-label={heading} className="flex flex-col gap-2.5">
      <div className="flex items-center gap-2">
        <span className="shrink-0 text-[9px] font-black uppercase tracking-[0.25em] text-muted-foreground">
          {heading}
        </span>
        <div className="h-px flex-1 bg-border" />
      </div>
      <ul className="divide-y divide-border/60 overflow-hidden rounded-2xl border border-border/60 bg-card">
        {players.map((player) => (
          <li key={player.id}>
            <PlayerResultRow player={player} onSelect={onSelect} />
          </li>
        ))}
      </ul>
    </section>
  )
}
