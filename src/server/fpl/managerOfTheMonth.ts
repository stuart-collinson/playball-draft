import "server-only"

import { FPL_ENDPOINTS } from "@pbd/lib/constants/Fpl"
import { isGameweekActive, isGameweekSettled } from "@pbd/lib/fpl/gameweek/gamePhase"
import { gameweekPointsFor, sumSquadLivePoints } from "@pbd/lib/fpl/gameweek/livePoints"
import {
  buildManagerOfTheMonth,
  confirmedEventTotals,
  seasonTotalsBefore,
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

type GameweekPoints = Record<number, number>

type EntryScore = { entryApiId: number; points: number | null }

type ScoredEntry = { entryApiId: number; points: number }

const NOTHING_SCORED_BEFORE_KICK_OFF: GameweekPoints = {}

const NO_CURRENT_GAMEWEEK: GameweekPoints = {}

const assertEveryLeagueLoaded = (leagueIds: number[], entries: SeasonEntry[]): void => {
  const loaded = new Set(entries.map((entry) => entry.leagueId))
  const missing = leagueIds.filter((leagueId) => !loaded.has(leagueId))
  if (missing.length > 0)
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: `Manager of the Month cannot rank leagues ${missing.join(", ")}: their managers did not load`,
    })
}

const isSameManagers = (entries: SeasonEntry[], squads: EventSquads): boolean => {
  const squadIds = new Set(squads.squads.map((squad) => squad.entryApiId))
  return (
    entries.length === squadIds.size && entries.every((entry) => squadIds.has(entry.entryApiId))
  )
}

const confirmedOfficialTotals = (
  squads: EventSquads,
  entries: SeasonEntry[],
): Map<number, number> =>
  confirmedEventTotals(
    squads.leagueDetails.flatMap((details) => details.standings),
    seasonTotalsBefore(entries, squads.event),
  )

const hasPoints = (score: EntryScore): score is ScoredEntry => score.points !== null

const everyoneScored = (scores: EntryScore[]): GameweekPoints | null => {
  const scored = scores.filter(hasPoints)
  return scored.length === scores.length
    ? Object.fromEntries(scored.map((score) => [score.entryApiId, score.points]))
    : null
}

const officialScoreOf = (
  officialTotals: Map<number, number>,
  entryApiId: number,
  isSettled: boolean,
): number | null => {
  const total = officialTotals.get(entryApiId)
  return total !== undefined && (isSettled || total > 0) ? total : null
}

const sumLivePoints = (squads: EventSquads): Record<number, number> =>
  Object.fromEntries(
    squads.squads.map((squad) => [
      squad.entryApiId,
      sumSquadLivePoints(squad.picks, squads.progress, squads.lookups),
    ]),
  )

const scoreGameweek = (
  squads: EventSquads,
  entries: SeasonEntry[],
  isSettled: boolean,
): GameweekPoints | null => {
  if (squads.fixtures.length === 0) return null
  if (!squads.fixtures.some((fixture) => fixture.started)) return NOTHING_SCORED_BEFORE_KICK_OFF
  if (!isSameManagers(entries, squads)) return null

  const officialTotals = confirmedOfficialTotals(squads, entries)
  const livePoints = sumLivePoints(squads)

  return everyoneScored(
    squads.squads.map((squad) => ({
      entryApiId: squad.entryApiId,
      points: squad.hasPicks
        ? gameweekPointsFor(officialTotals.get(squad.entryApiId) ?? 0, livePoints[squad.entryApiId])
        : officialScoreOf(officialTotals, squad.entryApiId, isSettled),
    })),
  )
}

const settledHistoryPoints = (entries: SeasonEntry[], event: number): GameweekPoints | null =>
  everyoneScored(
    entries.map((entry) => ({
      entryApiId: entry.entryApiId,
      points: entry.rows.find((row) => row.event === event)?.points ?? null,
    })),
  )

const scoreCurrentGameweek = (
  squads: EventSquads,
  entries: SeasonEntry[],
  isSettled: boolean,
): GameweekPoints | null =>
  scoreGameweek(squads, entries, isSettled) ??
  (isSettled ? settledHistoryPoints(entries, squads.event) : null)

const lastSettledEventOf = (
  currentEvent: number | null,
  isCurrentSettled: boolean,
): number | null => {
  if (currentEvent === null) return null
  const lastSettled = isCurrentSettled ? currentEvent : currentEvent - 1
  return lastSettled > 0 ? lastSettled : null
}

export const fetchManagerOfTheMonth = async (leagueIds: number[]): Promise<ManagerOfTheMonth> => {
  const [game, bootstrap, entries] = await Promise.all([
    fetchFpl<FplGame>(FPL_ENDPOINTS.game(), SERVER_TTL.GAME),
    fetchBootstrapStatic(),
    fetchSeasonEntriesForEveryGameweek(leagueIds),
  ])
  assertEveryLeagueLoaded(leagueIds, entries)
  const currentEvent = game.current_event || null
  const isSettled = isGameweekSettled(game)
  const squads = currentEvent === null ? null : await fetchEventSquads(leagueIds, currentEvent)
  const currentGameweekPoints = squads
    ? scoreCurrentGameweek(squads, entries, isSettled)
    : NO_CURRENT_GAMEWEEK
  const isScored = currentGameweekPoints !== null

  return buildManagerOfTheMonth({
    currentEvent,
    playingEvent:
      squads && isScored && isGameweekActive(game, squads.fixtures) ? currentEvent : null,
    unscoredEvent: isScored ? null : currentEvent,
    lastSettledEvent: lastSettledEventOf(currentEvent, isScored && isSettled),
    gameweeks: bootstrap.events.data,
    entries,
    currentGameweekPoints: currentGameweekPoints ?? NO_CURRENT_GAMEWEEK,
  })
}
