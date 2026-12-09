"use client"

import { ManagerStatList } from "@pbd/components/Tables/ManagerStatList"
import type { ManagerStatRow } from "@pbd/components/Tables/ManagerStatList"
import { useSetPieceGoals } from "@pbd/hooks/fpl/useSetPieceGoals"
import type { StatViewSpec } from "@pbd/lib/constants/Stats"
import { fmtPts, plural } from "@pbd/lib/format"
import { byMetricsDescending, sharedRankOf } from "@pbd/lib/sort"
import type { RouterOutput } from "@pbd/types/api.types"
import type { JSX } from "react"

type Row = RouterOutput["fpl"]["setPieceGoals"]["managers"][number]

type SetPieceVariant = Extract<StatViewSpec, { kind: "setPieceGoals" }>["variant"]

type Metric = (row: Row) => number

type VariantView = { label: string; headline: Metric; tieBreaks: Metric[] }

type Props = {
  leagueIds: number[]
  variant: SetPieceVariant
}

const penaltyGoals: Metric = (row) => row.penaltyGoals

const freeKickGoals: Metric = (row) => row.freeKickGoals

const goals: Metric = (row) => row.goals

const VARIANTS: Record<SetPieceVariant, VariantView> = {
  penalties: { label: "Pens", headline: penaltyGoals, tieBreaks: [freeKickGoals, goals] },
  "free-kicks": { label: "Free Kicks", headline: freeKickGoals, tieBreaks: [penaltyGoals, goals] },
}

export const SetPieceGoalsTable = ({ leagueIds, variant }: Props): JSX.Element => {
  const { data } = useSetPieceGoals({ leagueIds })
  const view = VARIANTS[variant]

  const sorted = [...data.managers].sort(byMetricsDescending([view.headline, ...view.tieBreaks]))
  const rankOf = sharedRankOf(sorted, view.headline)

  const rows: ManagerStatRow[] = sorted.map((row) => ({
    rank: rankOf(row),
    entryApiId: row.entryApiId,
    leagueId: row.leagueId,
    managerName: row.managerName,
    teamName: row.teamName,
    primary: { value: fmtPts(view.headline(row)), label: view.label },
    detail: `of ${plural(row.goals, "goal")}`,
  }))

  return (
    <div className="flex flex-col gap-2">
      {data.unavailableMatches > 0 && (
        <p className="text-xs text-muted-foreground">
          {`Premier League stats for ${data.unavailableMatches} of ${plural(data.scoringMatches, "match", "matches")} didn't load, so these counts may be low.`}
        </p>
      )}
      <ManagerStatList
        rows={rows}
        emptyTitle="No Gameweek Data Yet"
        emptyMessage="This fills in once the first gameweek is complete."
      />
    </div>
  )
}
