import { cn } from "@pbd/lib/className"
import type { LeagueSlug } from "@pbd/lib/constants/Fpl"
import { OWNER_CARD_STYLES } from "@pbd/lib/constants/PlayerHub"
import type { OwnerPlaceholderCopy } from "@pbd/types/playerHub.types"
import type { JSX } from "react"

type Props = {
  league: LeagueSlug
  leagueLabel: string
  copy: OwnerPlaceholderCopy
}

export const PlayerOwnerPlaceholderCard = ({ league, leagueLabel, copy }: Props): JSX.Element => (
  <div className="flex min-w-0 flex-col items-center gap-1.5 rounded-2xl border border-dashed border-border px-2 pt-2.5 pb-3 text-center">
    <span
      className={cn(
        "text-[9px] font-black uppercase tracking-[0.2em]",
        OWNER_CARD_STYLES[league].label,
      )}
    >
      {leagueLabel}
    </span>
    <span className="flex size-12 items-center justify-center rounded-full border-2 border-dashed border-muted-foreground/40 text-xs font-black text-muted-foreground">
      {copy.badge}
    </span>
    <span className="text-sm font-bold text-foreground">{copy.title}</span>
    <span className="text-[10px] text-muted-foreground">{copy.caption}</span>
  </div>
)
