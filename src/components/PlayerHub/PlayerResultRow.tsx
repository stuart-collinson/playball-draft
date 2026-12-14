import { KitShirt } from "@pbd/components/KitShirt/KitShirt"
import { fmtPts } from "@pbd/lib/format"
import type { PlayerSearchEntry } from "@pbd/types/playerHub.types"
import type { JSX } from "react"

type Props = {
  player: PlayerSearchEntry
  onSelect: (playerId: number) => void
}

export const PlayerResultRow = ({ player, onSelect }: Props): JSX.Element => (
  <button
    type="button"
    onClick={() => onSelect(player.id)}
    className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-accent/40 focus-visible:bg-accent/40 focus-visible:outline-none active:bg-accent/60"
  >
    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted/60">
      <KitShirt club={player.club} size={22} />
    </span>
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="truncate text-sm font-bold text-foreground">{player.webName}</span>
      <span className="truncate text-[11px] text-muted-foreground">{player.fullName}</span>
    </span>
    <span className="flex shrink-0 flex-col items-end">
      <span className="text-sm font-black tabular-nums text-foreground">
        {fmtPts(player.totalPoints)}
        <span className="ml-0.5 text-[9px] font-semibold text-muted-foreground">pts</span>
      </span>
      <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
        {[player.club, player.position].filter(Boolean).join(" · ")}
      </span>
    </span>
  </button>
)
