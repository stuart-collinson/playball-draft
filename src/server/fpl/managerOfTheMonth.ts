import "server-only"

import { FPL_ENDPOINTS } from "@pbd/lib/constants/Fpl"
import { groupGameweeksByMonth, sumPointsByMonth } from "@pbd/lib/fpl/stats/managerOfTheMonth"
import { fetchBootstrapStatic, finishedEventIds } from "@pbd/server/fpl/bootstrap"
import { SERVER_TTL, fetchFpl } from "@pbd/server/fpl/client"
import { fetchSeasonScoresBefore } from "@pbd/server/fpl/seasonScores"
import type { FplGame } from "@pbd/types/fpl.types"
import type { ManagerOfTheMonth } from "@pbd/types/managerOfTheMonth.types"

export const fetchManagerOfTheMonth = async (leagueIds: number[]): Promise<ManagerOfTheMonth> => {
  const [game, bootstrap] = await Promise.all([
    fetchFpl<FplGame>(FPL_ENDPOINTS.game(), SERVER_TTL.GAME),
    fetchBootstrapStatic(),
  ])
  const season = await fetchSeasonScoresBefore(leagueIds, game.current_event)
  const months = groupGameweeksByMonth(bootstrap.events.data)
  const finishedEvents = new Set(finishedEventIds(bootstrap))

  return {
    currentEvent: game.current_event,
    months,
    countedEvents: season.countedEvents,
    provisionalEvents: season.countedEvents.filter((event) => !finishedEvents.has(event)),
    managers: season.entries.map(({ entryApiId, leagueId, managerName, teamName, rows }) => ({
      entryApiId,
      leagueId,
      managerName,
      teamName,
      pointsByMonth: sumPointsByMonth(rows, months),
    })),
  }
}
