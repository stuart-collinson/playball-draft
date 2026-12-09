import { ManagerStatList } from "@pbd/components/Tables/ManagerStatList"
import type { ManagerStatRow } from "@pbd/components/Tables/ManagerStatList"
import type { MonthStanding } from "@pbd/types/managerOfTheMonth.types"
import type { JSX } from "react"

type Props = {
  standings: MonthStanding[]
}

export const MonthStandings = ({ standings }: Props): JSX.Element => {
  const rows: ManagerStatRow[] = standings.map((standing) => ({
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
