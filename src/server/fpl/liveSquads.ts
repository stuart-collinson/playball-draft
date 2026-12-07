import "server-only"

import { FPL_ENDPOINTS, FPL_IDLE_PROCESSING_STATUS } from "@pbd/lib/constants/Fpl"
import {
  buildGameweekReturnsLookups,
  liveElementEntries,
  liveFixtures,
} from "@pbd/lib/fpl/gameweek/gameweekReturns"
import { buildFixtureProgress } from "@pbd/lib/fpl/gameweek/toPlay"
import { fetchBootstrapStatic, finishedEventIds } from "@pbd/server/fpl/bootstrap"
import { SERVER_TTL, fetchFpl, fetchFplSafe } from "@pbd/server/fpl/client"
import { fetchLeagueDetails } from "@pbd/server/fpl/leagueData"
import type { EntryEventPicksResponse, EventLiveResponse, FplGame } from "@pbd/types/fpl.types"
import type { EventSquads, LiveSquads } from "@pbd/types/liveSquads.types"

const fetchEventSquads = async (
  leagueIds: number[],
  event: number,
  liveRequest: Promise<EventLiveResponse | null>,
): Promise<EventSquads> => {
  const [leagueDetails, bootstrap, live] = await Promise.all([
    Promise.all(leagueIds.map(fetchLeagueDetails)),
    fetchBootstrapStatic(),
    liveRequest,
  ])

  const fixtures = liveFixtures(live)
  const entries = leagueDetails.flatMap((details) => details.league_entries)
  const picksResults = await Promise.all(
    entries.map((entry) =>
      fetchFplSafe<EntryEventPicksResponse>(
        FPL_ENDPOINTS.entryEventPicks(entry.entry_id, event),
        SERVER_TTL.PICKS_LIVE,
      ),
    ),
  )

  return {
    event,
    lookups: {
      ...buildGameweekReturnsLookups(bootstrap.elements, live),
      pointsByElement: new Map(
        liveElementEntries(live).map(([id, element]) => [id, element.stats.total_points]),
      ),
    },
    progress: buildFixtureProgress(fixtures),
    fixtures,
    squads: entries.map((entry, index) => {
      const picks = picksResults[index]?.picks ?? []
      return { entryApiId: entry.id, picks, hasPicks: picks.length > 0 }
    }),
    leagueDetails,
    bootstrap,
  }
}

export const fetchLiveSquads = async (leagueIds: number[]): Promise<LiveSquads | null> => {
  const game = await fetchFpl<FplGame>(FPL_ENDPOINTS.game(), SERVER_TTL.GAME)
  const currentEvent = game.current_event
  if (!currentEvent) return null

  const eventSquads = await fetchEventSquads(
    leagueIds,
    currentEvent,
    fetchFplSafe<EventLiveResponse>(FPL_ENDPOINTS.eventLive(currentEvent), SERVER_TTL.EVENT_LIVE),
  )

  return {
    ...eventSquads,
    isGameweekSettled:
      finishedEventIds(eventSquads.bootstrap).includes(currentEvent) &&
      game.processing_status === FPL_IDLE_PROCESSING_STATUS,
  }
}
