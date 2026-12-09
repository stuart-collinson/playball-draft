import "server-only"

import { mapWithConcurrency } from "@pbd/lib/async"
import {
  NO_SET_PIECE_GOALS,
  matchPlayerKey,
  nothingLoaded,
  sumSetPieceGoals,
  toMatchPlayer,
  unavailableMatchCount,
  uniqueMatchPlayers,
} from "@pbd/lib/fpl/stats/setPieceGoals"
import { buildMetaLookup, fetchSeasonScores } from "@pbd/server/fpl/seasonScores"
import type { SeasonEntryMeta } from "@pbd/server/fpl/seasonScores"
import { fetchSquadWeekStats } from "@pbd/server/fpl/squadWeeks"
import { fetchSetPieceGoalsInMatch } from "@pbd/server/premierLeague/matchStats"
import type {
  MatchPlayer,
  MatchPlayerLookup,
  ScoringFixture,
  SeasonSetPieceGoals,
  SetPieceGoals,
} from "@pbd/types/setPieces.types"
import { TRPCError } from "@trpc/server"

type ManagerSetPieceGoals = SeasonEntryMeta & SeasonSetPieceGoals

type SetPieceGoalsReport = {
  managers: ManagerSetPieceGoals[]
  unavailableMatches: number
}

const PREMIER_LEAGUE_REQUESTS_IN_FLIGHT = 12

const warnedUncodedFixtures = new Set<string>()

const warnUncodedFixtures = (uncoded: ScoringFixture[]): void => {
  const unwarned = [
    ...new Set(uncoded.map(({ element, fixture }) => `element ${element} in fixture ${fixture}`)),
  ].filter((described) => !warnedUncodedFixtures.has(described))
  if (unwarned.length === 0) return
  for (const described of unwarned) warnedUncodedFixtures.add(described)
  console.warn(
    `[premier-league] no Premier League match or player code, so these goals count as open play: ${unwarned.join(", ")}`,
  )
}

const lookUp = async (matchPlayer: MatchPlayer): Promise<MatchPlayerLookup> => {
  try {
    return { matchPlayer, goals: await fetchSetPieceGoalsInMatch(matchPlayer) }
  } catch {
    return { matchPlayer, goals: null }
  }
}

export const fetchSetPieceGoals = async (leagueIds: number[]): Promise<SetPieceGoalsReport> => {
  const season = await fetchSeasonScores(leagueIds)
  const meta = buildMetaLookup(season.entries)
  const weeksByEntry = await fetchSquadWeekStats(season.entries, season.finishedEvents)

  const scoringFixtures = [...weeksByEntry.values()].flat().flatMap((week) => week.scoringFixtures)
  warnUncodedFixtures(scoringFixtures.filter((fixture) => toMatchPlayer(fixture) === null))

  const lookups = await mapWithConcurrency(
    uniqueMatchPlayers(scoringFixtures.flatMap((fixture) => toMatchPlayer(fixture) ?? [])),
    PREMIER_LEAGUE_REQUESTS_IN_FLIGHT,
    lookUp,
  )
  if (nothingLoaded(lookups))
    throw new TRPCError({
      code: "BAD_GATEWAY",
      message: "None of the Premier League match stats loaded",
    })

  const goalsByMatchPlayer = new Map(
    lookups.map((lookup) => [matchPlayerKey(lookup.matchPlayer), lookup.goals]),
  )

  const goalsIn = (scoringFixture: ScoringFixture): SetPieceGoals => {
    const matchPlayer = toMatchPlayer(scoringFixture)
    if (!matchPlayer) return NO_SET_PIECE_GOALS
    const key = matchPlayerKey(matchPlayer)
    const goals = goalsByMatchPlayer.get(key)
    if (goals === undefined)
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: `No Premier League lookup was made for ${key}`,
      })
    return goals ?? NO_SET_PIECE_GOALS
  }

  return {
    managers: season.entries.map((entry) => ({
      ...meta(entry.entryApiId),
      ...sumSetPieceGoals(weeksByEntry.get(entry.entryApiId) ?? [], goalsIn),
    })),
    unavailableMatches: unavailableMatchCount(lookups),
  }
}
