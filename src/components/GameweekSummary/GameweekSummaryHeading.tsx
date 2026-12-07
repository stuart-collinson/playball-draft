import { DrawerDescription, DrawerTitle } from "@pbd/components/ui/drawer"
import { LEAGUE_LABELS } from "@pbd/lib/constants/Fpl"
import type { LeagueSlug } from "@pbd/lib/constants/Fpl"
import type { GameweekSummary } from "@pbd/types/gameweekSummary.types"
import type { JSX } from "react"

type Props = {
  league: LeagueSlug
  summary: GameweekSummary | null
}

const progressLabel = (summary: GameweekSummary | null): string => {
  if (!summary) return "Live gameweek summary"
  if (summary.fixturesLeft === 0) return "Full time · provisional until FPL confirms"
  return `${summary.fixturesLeft} of ${summary.fixturesTotal} matches left`
}

export const GameweekSummaryHeading = ({ league, summary }: Props): JSX.Element => (
  <div className="flex flex-col items-center gap-0.5 text-center">
    <DrawerTitle className="text-lg font-black">
      {summary ? `GW${summary.event} · ${LEAGUE_LABELS[league]}` : LEAGUE_LABELS[league]}
    </DrawerTitle>
    <DrawerDescription className="text-xs">{progressLabel(summary)}</DrawerDescription>
  </div>
)
