import { StatCell } from "@pbd/components/PlayerDetails/StatCell"
import { fmtPts, round1 } from "@pbd/lib/format"
import type { PlayerSeasonStats as SeasonStats } from "@pbd/types/playerHub.types"
import type { JSX } from "react"

type Props = {
  season: SeasonStats
  position: string
}

type StatDefinition = {
  label: string
  value: (season: SeasonStats) => string
  valueClassName?: (season: SeasonStats) => string | undefined
}

const MISSING_VALUE = "—"

const count = (value: number): string => fmtPts(value)

const decimal = (value: number): string => round1(value).toFixed(1)

const SHARED_STATS: StatDefinition[] = [
  { label: "Points", value: (season) => count(season.totalPoints) },
  {
    label: "Apps",
    value: (season) => (season.appearances === null ? MISSING_VALUE : count(season.appearances)),
  },
  { label: "Starts", value: (season) => count(season.starts) },
  { label: "Mins", value: (season) => count(season.minutes) },
  { label: "Goals", value: (season) => count(season.goals) },
  { label: "Assists", value: (season) => count(season.assists) },
  { label: "xG", value: (season) => decimal(season.expectedGoals) },
  { label: "xA", value: (season) => decimal(season.expectedAssists) },
  { label: "Bonus", value: (season) => count(season.bonus) },
  { label: "CS", value: (season) => count(season.cleanSheets) },
  {
    label: "Yellows",
    value: (season) => count(season.yellowCards),
    valueClassName: (season) => (season.yellowCards > 0 ? "text-yellow-400" : undefined),
  },
  {
    label: "Reds",
    value: (season) => count(season.redCards),
    valueClassName: (season) => (season.redCards > 0 ? "text-red-400" : undefined),
  },
]

const POINTS_PER_GAME: StatDefinition = {
  label: "Pts/Game",
  value: (season) => decimal(season.pointsPerGame),
}

const FORM: StatDefinition = { label: "Form", value: (season) => decimal(season.form) }

const DEFCON: StatDefinition = {
  label: "Defcon",
  value: (season) => count(season.defensiveContribution),
}

const CONCEDED: StatDefinition = {
  label: "Conceded",
  value: (season) => count(season.goalsConceded),
}

const OUTFIELD_STATS: StatDefinition[] = [
  DEFCON,
  { label: "xGI", value: (season) => decimal(season.expectedGoalInvolvements) },
  FORM,
  POINTS_PER_GAME,
]

const POSITION_STATS: Record<string, StatDefinition[]> = {
  GK: [
    { label: "Saves", value: (season) => count(season.saves) },
    { label: "Pen Saves", value: (season) => count(season.penaltiesSaved) },
    CONCEDED,
    POINTS_PER_GAME,
  ],
  DEF: [DEFCON, CONCEDED, FORM, POINTS_PER_GAME],
}

export const PlayerSeasonStats = ({ season, position }: Props): JSX.Element => (
  <div className="grid grid-cols-4 gap-1.5">
    {[...SHARED_STATS, ...(POSITION_STATS[position] ?? OUTFIELD_STATS)].map((stat) => (
      <StatCell
        key={stat.label}
        label={stat.label}
        value={stat.value(season)}
        valueClassName={stat.valueClassName?.(season)}
      />
    ))}
  </div>
)
