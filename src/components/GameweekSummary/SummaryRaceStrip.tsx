import { SummaryRaceLane } from "@pbd/components/GameweekSummary/SummaryRaceLane"
import type { LeagueSlug } from "@pbd/lib/constants/Fpl"
import { SUMMARY_LEAGUE_STYLES } from "@pbd/lib/constants/GameweekSummaryStyles"
import type { SummaryManager } from "@pbd/types/gameweekSummary.types"
import type { JSX } from "react"

type Props = {
  league: LeagueSlug
  managers: SummaryManager[]
}

const MIN_AXIS_SPAN = 1

const PERCENT = 100

const describeLane = (manager: SummaryManager): string =>
  manager.toPlay > 0
    ? `${manager.name} on ${manager.points} with ${manager.toPlay} to play, projected to finish on ${manager.projected}`
    : `${manager.name} finished on ${manager.points}`

export const SummaryRaceStrip = ({ league, managers }: Props): JSX.Element => {
  const styles = SUMMARY_LEAGUE_STYLES[league]
  const axisStart = Math.min(...managers.map((manager) => manager.points))
  const axisEnd = Math.max(
    axisStart + MIN_AXIS_SPAN,
    ...managers.map((manager) => manager.projected),
  )
  const title = managers.some((manager) => manager.toPlay > 0) ? "Projected finish" : "Final points"
  const positionOf = (points: number): number =>
    ((points - axisStart) / (axisEnd - axisStart)) * PERCENT

  return (
    <figure className="rounded-2xl border bg-muted/20 px-3 pt-2.5 pb-2">
      <figcaption className="mb-1 text-sm font-bold text-foreground">{title}</figcaption>

      <div role="img" aria-label={managers.map(describeLane).join(". ")} className="flex flex-col">
        {managers.map((manager) => (
          <SummaryRaceLane
            key={manager.entryApiId}
            manager={manager}
            positionOf={positionOf}
            trackClassName={styles.track}
            markerClassName={styles.marker}
          />
        ))}
      </div>
    </figure>
  )
}
