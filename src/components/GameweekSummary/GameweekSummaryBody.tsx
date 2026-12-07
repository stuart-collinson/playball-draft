import { SummaryManagerRow } from "@pbd/components/GameweekSummary/SummaryManagerRow"
import { SummaryRaceStrip } from "@pbd/components/GameweekSummary/SummaryRaceStrip"
import type { LeagueSlug } from "@pbd/lib/constants/Fpl"
import type { GameweekSummary } from "@pbd/types/gameweekSummary.types"
import { motion } from "motion/react"
import type { JSX } from "react"

type Props = {
  league: LeagueSlug
  summary: GameweekSummary
}

export const GameweekSummaryBody = ({ league, summary }: Props): JSX.Element => (
  <div className="flex flex-col gap-3">
    <SummaryRaceStrip league={league} managers={summary.managers} />

    <ol className="divide-y overflow-hidden rounded-2xl border" aria-label="Managers in contention">
      {summary.managers.map((manager) => (
        <motion.li key={manager.entryApiId} layout>
          <SummaryManagerRow manager={manager} />
        </motion.li>
      ))}
    </ol>

    {summary.hiddenContenders > 0 && (
      <p className="text-center text-xs font-medium text-muted-foreground">
        +{summary.hiddenContenders} more still in it
      </p>
    )}
  </div>
)
