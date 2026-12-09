import { MonthStandings } from "@pbd/components/ManagerOfTheMonth/MonthStandings"
import { useCurrentGwPoints } from "@pbd/hooks/fpl/useCurrentGwPoints"
import type { ManagerMonthPoints } from "@pbd/types/managerOfTheMonth.types"
import type { JSX } from "react"

type Props = {
  leagueIds: number[]
  managers: ManagerMonthPoints[]
  monthKey: string
}

export const LiveMonthStandings = ({ leagueIds, managers, monthKey }: Props): JSX.Element => {
  const { data: livePoints } = useCurrentGwPoints(leagueIds)

  return <MonthStandings managers={managers} monthKey={monthKey} livePoints={livePoints} />
}
