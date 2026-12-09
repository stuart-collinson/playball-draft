import "server-only"

import { mapWithConcurrency } from "@pbd/lib/async"
import {
  NO_SET_PIECE_GOALS,
  matchPlayerKey,
  sumSetPieceGoals,
  toMatchPlayer,
  uniqueMatchPlayers,
} from "@pbd/lib/fpl/stats/setPieceGoals"
import { buildMetaLookup, fetchSeasonScores } from "@pbd/server/fpl/seasonScores"
import type { SeasonEntryMeta } from "@pbd/server/fpl/seasonScores"
import { fetchSquadWeekStats } from "@pbd/server/fpl/squadWeeks"
import { fetchSetPieceGoalsInMatch } from "@pbd/server/premierLeague/matchStats"
import type { ScoringFixture, SeasonSetPieceGoals, SetPieceGoals } from "@pbd/types/setPieces.types"
import { TRPCError } from "@trpc/server"

type ManagerSetPieceGoals = SeasonEntryMeta & SeasonSetPieceGoals

const PREMIER_LEAGUE_REQUESTS_IN_FLIGHT = 12

const warnUncodedFixtures = (uncoded: ScoringFixture[]): void => {
  const described = [
    ...new Set(uncoded.map(({ element, fixture }) => `element ${element} in fixture ${fixture}`)),
  ]
  if (described.length === 0) return
  console.warn(
    `[premier-league] no Premier League match or player code, so these goals count as open play: ${described.join(", ")}`,
  )
}

export const fetchSetPieceGoals = async (leagueIds: number[]): Promise<ManagerSetPieceGoals[]> => {
  const season = await fetchSeasonScores(leagueIds)
  const meta = buildMetaLookup(season.entries)
  const weeksByEntry = await fetchSquadWeekStats(season.entries, season.finishedEvents)

  const scoringFixtures = [...weeksByEntry.values()].flat().flatMap((week) => week.scoringFixtures)
  warnUncodedFixtures(scoringFixtures.filter((fixture) => toMatchPlayer(fixture) === null))

  const matchPlayers = uniqueMatchPlayers(
    scoringFixtures.flatMap((fixture) => toMatchPlayer(fixture) ?? []),
  )
  const goalsByMatchPlayer = new Map(
    await mapWithConcurrency(
      matchPlayers,
      PREMIER_LEAGUE_REQUESTS_IN_FLIGHT,
      async (matchPlayer) =>
        [matchPlayerKey(matchPlayer), await fetchSetPieceGoalsInMatch(matchPlayer)] as const,
    ),
  )

  const goalsIn = (scoringFixture: ScoringFixture): SetPieceGoals => {
    const matchPlayer = toMatchPlayer(scoringFixture)
    if (!matchPlayer) return NO_SET_PIECE_GOALS
    const key = matchPlayerKey(matchPlayer)
    const goals = goalsByMatchPlayer.get(key)
    if (!goals)
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: `No Premier League stats were fetched for ${key}`,
      })
    return goals
  }

  return season.entries.map((entry) => ({
    ...meta(entry.entryApiId),
    ...sumSetPieceGoals(weeksByEntry.get(entry.entryApiId) ?? [], goalsIn),
  }))
}
