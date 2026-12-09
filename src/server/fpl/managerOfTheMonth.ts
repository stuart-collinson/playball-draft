import "server-only"

import { FPL_ENDPOINTS } from "@pbd/lib/constants/Fpl"
import { isGameweekActive } from "@pbd/lib/fpl/gameweek/gamePhase"
import { gameweekPointsByEntry, sumSquadLivePoints } from "@pbd/lib/fpl/gameweek/livePoints"
import { buildManagerOfTheMonth } from "@pbd/lib/fpl/stats/managerOfTheMonth"
import { fetchBootstrapStatic } from "@pbd/server/fpl/bootstrap"
import { SERVER_TTL, fetchFpl } from "@pbd/server/fpl/client"
import { fetchEventSquads } from "@pbd/server/fpl/liveSquads"
import { fetchSeasonEntriesForEveryGameweek } from "@pbd/server/fpl/seasonScores"
import type { FplGame } from "@pbd/types/fpl.types"
import type { EventSquads } from "@pbd/types/liveSquads.types"
import type { ManagerOfTheMonth } from "@pbd/types/managerOfTheMonth.types"
import { TRPCError } from "@trpc/server"

const scoreGameweek = (squads: EventSquads): Record<number, number> => {
  const standings = squads.leagueDetails.flatMap((details) => details.standings)
  const officialTotals = new Map(
    standings.map((standing) => [standing.league_entry, standing.event_total]),
  )
  const unscored = squads.squads
    .filter((squad) => !squad.hasPicks && (officialTotals.get(squad.entryApiId) ?? 0) === 0)
    .map((squad) => squad.entryApiId)

  if (unscored.length > 0)
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: `GW${squads.event} picks did not load for league entries ${unscored.join(", ")} and FPL has no official score for them yet, so Manager of the Month would show them on zero`,
    })

  return gameweekPointsByEntry(
    standings,
    Object.fromEntries(
      squads.squads.map((squad) => [
        squad.entryApiId,
        sumSquadLivePoints(squad.picks, squads.progress, squads.lookups),
      ]),
    ),
  )
}

export const fetchManagerOfTheMonth = async (leagueIds: number[]): Promise<ManagerOfTheMonth> => {
  const [game, bootstrap, entries] = await Promise.all([
    fetchFpl<FplGame>(FPL_ENDPOINTS.game(), SERVER_TTL.GAME),
    fetchBootstrapStatic(),
    fetchSeasonEntriesForEveryGameweek(leagueIds),
  ])
  const currentEvent = game.current_event
  const squads = currentEvent === null ? null : await fetchEventSquads(leagueIds, currentEvent)

  return buildManagerOfTheMonth({
    currentEvent,
    playingEvent: squads && isGameweekActive(game, squads.fixtures) ? currentEvent : null,
    gameweeks: bootstrap.events.data,
    entries,
    currentGameweekPoints: squads ? scoreGameweek(squads) : {},
  })
}
