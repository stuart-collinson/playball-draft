import "server-only"

import { FPL_ENDPOINTS } from "@pbd/lib/constants/Fpl"
import { isGameweekActive } from "@pbd/lib/fpl/gameweek/gamePhase"
import { gameweekPointsFor, sumSquadLivePoints } from "@pbd/lib/fpl/gameweek/livePoints"
import {
  buildManagerOfTheMonth,
  seasonTotalsBefore,
  withConfirmedEventTotals,
} from "@pbd/lib/fpl/stats/managerOfTheMonth"
import { fetchBootstrapStatic } from "@pbd/server/fpl/bootstrap"
import { SERVER_TTL, fetchFpl } from "@pbd/server/fpl/client"
import { fetchEventSquads } from "@pbd/server/fpl/liveSquads"
import { fetchSeasonEntriesForEveryGameweek } from "@pbd/server/fpl/seasonScores"
import type { SeasonEntry } from "@pbd/server/fpl/seasonScores"
import type { FplGame } from "@pbd/types/fpl.types"
import type { EventSquads } from "@pbd/types/liveSquads.types"
import type { ManagerOfTheMonth } from "@pbd/types/managerOfTheMonth.types"
import { TRPCError } from "@trpc/server"

const NOTHING_SCORED_BEFORE_KICK_OFF: Record<number, number> = {}

const snapshotError = (reason: string): TRPCError =>
  new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: `Manager of the Month ${reason}` })

const unscorable = (event: number, reason: string): TRPCError =>
  snapshotError(`cannot score GW${event}: ${reason}`)

const assertEveryLeagueLoaded = (leagueIds: number[], entries: SeasonEntry[]): void => {
  const loaded = new Set(entries.map((entry) => entry.leagueId))
  const missing = leagueIds.filter((leagueId) => !loaded.has(leagueId))
  if (missing.length > 0)
    throw snapshotError(`cannot rank leagues ${missing.join(", ")}: their managers did not load`)
}

const assertSameManagers = (entries: SeasonEntry[], squads: EventSquads): void => {
  const historyIds = new Set(entries.map((entry) => entry.entryApiId))
  const squadIds = new Set(squads.squads.map((squad) => squad.entryApiId))
  const unmatched = [...historyIds, ...squadIds].filter(
    (entryApiId) => !historyIds.has(entryApiId) || !squadIds.has(entryApiId),
  )
  if (unmatched.length > 0)
    throw unscorable(
      squads.event,
      `the season history and the live squads disagree on league entries ${unmatched.join(", ")}, so a league did not load`,
    )
}

const assertLiveDataLoaded = (squads: EventSquads): void => {
  if (squads.fixtures.length === 0)
    throw unscorable(squads.event, "its live fixtures and player points did not load")
}

const confirmedOfficialTotals = (
  squads: EventSquads,
  entries: SeasonEntry[],
): Map<number, number> =>
  new Map(
    withConfirmedEventTotals(
      squads.leagueDetails.flatMap((details) => details.standings),
      seasonTotalsBefore(entries, squads.event),
    ).map((standing) => [standing.league_entry, standing.event_total]),
  )

const assertEverySquadScorable = (
  squads: EventSquads,
  officialTotals: Map<number, number>,
): void => {
  const unscored = squads.squads
    .filter((squad) => !squad.hasPicks && (officialTotals.get(squad.entryApiId) ?? 0) === 0)
    .map((squad) => squad.entryApiId)

  if (unscored.length > 0)
    throw unscorable(
      squads.event,
      `picks did not load for league entries ${unscored.join(", ")} and FPL has no official score for them yet`,
    )
}

const sumLivePoints = (squads: EventSquads): Record<number, number> =>
  Object.fromEntries(
    squads.squads.map((squad) => [
      squad.entryApiId,
      sumSquadLivePoints(squad.picks, squads.progress, squads.lookups),
    ]),
  )

const scoreGameweek = (squads: EventSquads, entries: SeasonEntry[]): Record<number, number> => {
  assertLiveDataLoaded(squads)
  if (!squads.fixtures.some((fixture) => fixture.started)) return NOTHING_SCORED_BEFORE_KICK_OFF

  const officialTotals = confirmedOfficialTotals(squads, entries)
  assertEverySquadScorable(squads, officialTotals)
  const livePoints = sumLivePoints(squads)

  return Object.fromEntries(
    squads.squads.map((squad) => [
      squad.entryApiId,
      gameweekPointsFor(officialTotals.get(squad.entryApiId) ?? 0, livePoints[squad.entryApiId]),
    ]),
  )
}

export const fetchManagerOfTheMonth = async (leagueIds: number[]): Promise<ManagerOfTheMonth> => {
  const [game, bootstrap, entries] = await Promise.all([
    fetchFpl<FplGame>(FPL_ENDPOINTS.game(), SERVER_TTL.GAME),
    fetchBootstrapStatic(),
    fetchSeasonEntriesForEveryGameweek(leagueIds),
  ])
  assertEveryLeagueLoaded(leagueIds, entries)
  const currentEvent = game.current_event || null
  const squads = currentEvent === null ? null : await fetchEventSquads(leagueIds, currentEvent)
  if (squads) assertSameManagers(entries, squads)

  return buildManagerOfTheMonth({
    currentEvent,
    playingEvent: squads && isGameweekActive(game, squads.fixtures) ? currentEvent : null,
    gameweeks: bootstrap.events.data,
    entries,
    currentGameweekPoints: squads ? scoreGameweek(squads, entries) : {},
  })
}
