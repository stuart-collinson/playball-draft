import "server-only"

import { groupGameweeksByMonth, sumPointsByMonth } from "@pbd/lib/fpl/stats/managerOfTheMonth"
import { fetchBootstrapStatic } from "@pbd/server/fpl/bootstrap"
import { fetchSeasonScores } from "@pbd/server/fpl/seasonScores"
import type { ManagerOfTheMonth } from "@pbd/types/managerOfTheMonth.types"

export const fetchManagerOfTheMonth = async (leagueIds: number[]): Promise<ManagerOfTheMonth> => {
  const [season, bootstrap] = await Promise.all([
    fetchSeasonScores(leagueIds),
    fetchBootstrapStatic(),
  ])
  const months = groupGameweeksByMonth(bootstrap.events.data)

  return {
    months,
    finishedEvents: season.finishedEvents,
    managers: season.entries.map(({ entryApiId, leagueId, managerName, teamName, rows }) => ({
      entryApiId,
      leagueId,
      managerName,
      teamName,
      pointsByMonth: sumPointsByMonth(rows, months),
    })),
  }
}
