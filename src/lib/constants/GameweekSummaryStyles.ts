import type { LeagueSlug } from "@pbd/lib/constants/Fpl"
import type { SummaryStanding } from "@pbd/types/gameweekSummary.types"
import { type LucideIcon, ShieldCheck, TrendingDown } from "lucide-react"

export const SUMMARY_LEAGUE_STYLES: Record<
  LeagueSlug,
  { button: string; track: string; marker: string }
> = {
  premiership: {
    button: "border-prem-600/50 bg-prem-900/70 text-prem-400 hover:bg-prem-900",
    track: "bg-prem-500/45",
    marker: "bg-prem-400",
  },
  championship: {
    button: "border-champ-600/50 bg-champ-900/70 text-champ-400 hover:bg-champ-900",
    track: "bg-champ-500/45",
    marker: "bg-champ-400",
  },
}

export const SUMMARY_STANDING_BADGES: Record<
  SummaryStanding,
  { label: string; icon: LucideIcon; className: string } | null
> = {
  bottom: {
    label: "Bottom",
    icon: TrendingDown,
    className: "bg-rank-down/20 text-rank-down",
  },
  "in-it": null,
  clear: {
    label: "Clear",
    icon: ShieldCheck,
    className: "bg-muted text-muted-foreground",
  },
}

export const SUMMARY_CHIP_CLASSES =
  "inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none tracking-wide"
