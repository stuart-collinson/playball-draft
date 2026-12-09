import { MonthStandings } from "@pbd/components/ManagerOfTheMonth/MonthStandings"
import { useCurrentGwPoints } from "@pbd/hooks/fpl/useCurrentGwPoints"
import { useLeagueDetailsList } from "@pbd/hooks/fpl/useLeagueDetailsList"
import { gameweekPointsByEntry } from "@pbd/lib/fpl/gameweek/livePoints"
import type { ManagerMonthPoints } from "@pbd/types/managerOfTheMonth.types"
import type { JSX } from "react"

type Props = {
  leagueIds: number[]
  managers: ManagerMonthPoints[]
  monthKey: string
}

export const LiveMonthStandings = ({ leagueIds, managers, monthKey }: Props): JSX.Element => {
  const leagues = useLeagueDetailsList(leagueIds)
  const { data: computedPoints } = useCurrentGwPoints(leagueIds)
  const livePoints = gameweekPointsByEntry(
    leagues.flatMap((league) => league.standings),
    computedPoints,
  )

  return <MonthStandings managers={managers} monthKey={monthKey} livePoints={livePoints} />
}
