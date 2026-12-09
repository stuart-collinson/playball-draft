"use client"

import { ManagerStatList } from "@pbd/components/Tables/ManagerStatList"
import type { ManagerStatRow } from "@pbd/components/Tables/ManagerStatList"
import { useSquadReturns } from "@pbd/hooks/fpl/useSquadReturns"
import type { StatViewSpec } from "@pbd/lib/constants/Stats"
import { fmtPts, fmtSigned, plural } from "@pbd/lib/format"
import { byMetricsDescending, sharedRankOf } from "@pbd/lib/sort"
import type { RouterOutput } from "@pbd/types/api.types"
import type { JSX } from "react"

type Row = RouterOutput["fpl"]["squadReturns"][number]

type SquadReturnsVariant = Extract<StatViewSpec, { kind: "squadReturns" }>["variant"]

type Metric = (row: Row) => number

type VariantView = {
  label: string
  headline: Metric
  tieBreaks: Metric[]
  detail?: (row: Row) => string
}

type Props = {
  leagueIds: number[]
  variant: SquadReturnsVariant
}

const goals: Metric = (row) => row.goals

const pointsLine = (points: number): string => `${fmtSigned(points)} pts`

const VARIANTS: Record<SquadReturnsVariant, VariantView> = {
  goals: {
    label: "Goals",
    headline: goals,
    tieBreaks: [],
    detail: (row) => `${row.expectedGoals} xG`,
  },
  assists: {
    label: "Assists",
    headline: (row) => row.assists,
    tieBreaks: [goals],
    detail: (row) => `${row.expectedAssists} xA`,
  },
  "clean-sheets": {
    label: "CS Pts",
    headline: (row) => row.awards.cleanSheets.points,
    tieBreaks: [goals],
    detail: (row) => plural(row.awards.cleanSheets.value, "clean sheet"),
  },
  defcon: {
    label: "Defcon Pts",
    headline: (row) => row.awards.defcon.points,
    tieBreaks: [goals],
    detail: (row) => plural(row.awards.cleanSheets.value, "clean sheet"),
  },
  bonus: {
    label: "Bonus Pts",
    headline: (row) => row.awards.bonus.points,
    tieBreaks: [goals],
  },
  "save-points": {
    label: "Save Pts",
    headline: (row) => row.awards.saves.points,
    tieBreaks: [(row) => row.saves],
    detail: (row) => plural(row.saves, "save"),
  },
  "yellow-cards": {
    label: "Yellows",
    headline: (row) => row.awards.yellowCards.value,
    tieBreaks: [(row) => row.awards.redCards.value],
    detail: (row) => pointsLine(row.awards.yellowCards.points),
  },
  "red-cards": {
    label: "Reds",
    headline: (row) => row.awards.redCards.value,
    tieBreaks: [(row) => row.awards.yellowCards.value],
    detail: (row) => pointsLine(row.awards.redCards.points),
  },
  "pen-saves": {
    label: "Pen Saves",
    headline: (row) => row.awards.penaltySaves.value,
    tieBreaks: [(row) => row.awards.saves.points],
    detail: (row) => pointsLine(row.awards.penaltySaves.points),
  },
  "own-goals": {
    label: "Own Goals",
    headline: (row) => row.awards.ownGoals.value,
    tieBreaks: [goals],
    detail: (row) => pointsLine(row.awards.ownGoals.points),
  },
}

export const SquadReturnsTable = ({ leagueIds, variant }: Props): JSX.Element => {
  const { data } = useSquadReturns({ leagueIds })
  const view = VARIANTS[variant]

  const sorted = [...data].sort(byMetricsDescending([view.headline, ...view.tieBreaks]))
  const rankOf = sharedRankOf(sorted, view.headline)

  const rows: ManagerStatRow[] = sorted.map((row) => ({
    rank: rankOf(row),
    entryApiId: row.entryApiId,
    leagueId: row.leagueId,
    managerName: row.managerName,
    teamName: row.teamName,
    primary: { value: fmtPts(view.headline(row)), label: view.label },
    detail: view.detail?.(row),
  }))

  return (
    <ManagerStatList
      rows={rows}
      emptyTitle="No Gameweek Data Yet"
      emptyMessage="This fills in once the first gameweek is complete."
    />
  )
}
