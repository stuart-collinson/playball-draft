"use client"

import { ManagerStatList } from "@pbd/components/Tables/ManagerStatList"
import type { ManagerStatRow } from "@pbd/components/Tables/ManagerStatList"
import { useScoreThresholds } from "@pbd/hooks/fpl/useScoreThresholds"
import type { JSX } from "react"

type Props = {
  leagueIds: number[]
}

export const ScoreThresholdsTable = ({ leagueIds }: Props): JSX.Element => {
  const { data } = useScoreThresholds({ leagueIds })

  const rows: ManagerStatRow[] = [...data]
    .sort(
      (first, second) =>
        second.over60 - first.over60 ||
        second.over70 - first.over70 ||
        second.over50 - first.over50,
    )
    .map((row, index) => ({
      rank: index + 1,
      entryApiId: row.entryApiId,
      leagueId: row.leagueId,
      managerName: row.managerName,
      teamName: row.teamName,
      primary: { value: `${row.over60}`, label: "60+ GWs" },
      detail: `50+ ${row.over50} · 70+ ${row.over70}`,
    }))

  return (
    <ManagerStatList
      rows={rows}
      emptyTitle="No Gameweek Data Yet"
      emptyMessage="This fills in once the first gameweek is complete."
    />
  )
}
