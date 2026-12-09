import { ManagerStatList } from "@pbd/components/Tables/ManagerStatList"
import type { ManagerStatRow } from "@pbd/components/Tables/ManagerStatList"
import { rankMonth } from "@pbd/lib/fpl/stats/managerOfTheMonth"
import type { ManagerMonthPoints } from "@pbd/types/managerOfTheMonth.types"
import type { JSX } from "react"

type Props = {
  managers: ManagerMonthPoints[]
  monthKey: string
  livePoints: Record<number, number>
}

export const MonthStandings = ({ managers, monthKey, livePoints }: Props): JSX.Element => {
  const rows: ManagerStatRow[] = rankMonth(managers, monthKey, livePoints).map((standing) => ({
    rank: standing.rank,
    entryApiId: standing.entryApiId,
    leagueId: standing.leagueId,
    managerName: standing.managerName,
    teamName: standing.teamName,
    primary: { value: `${standing.points}`, label: "Points" },
  }))

  return (
    <ManagerStatList
      rows={rows}
      emptyTitle="No Managers Found"
      emptyMessage="Manager of the Month appears once the leagues have managers."
    />
  )
}
