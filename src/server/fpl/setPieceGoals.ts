import "server-only"

import {
  matchPlayerKey,
  sumSetPieceGoals,
  uniqueMatchPlayers,
} from "@pbd/lib/fpl/stats/setPieceGoals"
import { buildMetaLookup, fetchSeasonScores } from "@pbd/server/fpl/seasonScores"
import type { SeasonEntryMeta } from "@pbd/server/fpl/seasonScores"
import { fetchSquadWeekStats } from "@pbd/server/fpl/squadWeeks"
import { fetchSetPieceGoalsInMatch } from "@pbd/server/premierLeague/matchStats"
import type {
  MatchPlayer,
  ScoringFixture,
  SeasonSetPieceGoals,
  SetPieceGoals,
} from "@pbd/types/setPieces.types"
import { TRPCError } from "@trpc/server"

type ManagerSetPieceGoals = SeasonEntryMeta & SeasonSetPieceGoals

const missingMatchData = (message: string): TRPCError =>
  new TRPCError({ code: "BAD_GATEWAY", message })

const requireMatchPlayer = ({
  fixture,
  element,
  matchCode,
  playerCode,
}: ScoringFixture): MatchPlayer => {
  if (matchCode === null)
    throw missingMatchData(`FPL fixture ${fixture} has no Premier League match code`)
  if (playerCode === null)
    throw missingMatchData(`FPL element ${element} has no Premier League player code`)
  return { matchCode, playerCode }
}

export const fetchSetPieceGoals = async (leagueIds: number[]): Promise<ManagerSetPieceGoals[]> => {
  const season = await fetchSeasonScores(leagueIds)
  const meta = buildMetaLookup(season.entries)
  const weeksByEntry = await fetchSquadWeekStats(season.entries, season.finishedEvents)

  const matchPlayers = uniqueMatchPlayers(
    [...weeksByEntry.values()].flatMap((weeks) =>
      weeks.flatMap((week) => week.scoringFixtures.map(requireMatchPlayer)),
    ),
  )
  const goalsByMatchPlayer = new Map(
    await Promise.all(
      matchPlayers.map(
        async (matchPlayer) =>
          [matchPlayerKey(matchPlayer), await fetchSetPieceGoalsInMatch(matchPlayer)] as const,
      ),
    ),
  )

  const goalsIn = (scoringFixture: ScoringFixture): SetPieceGoals => {
    const key = matchPlayerKey(requireMatchPlayer(scoringFixture))
    const goals = goalsByMatchPlayer.get(key)
    if (!goals) throw missingMatchData(`No Premier League stats were fetched for ${key}`)
    return goals
  }

  return season.entries.map((entry) => ({
    ...meta(entry.entryApiId),
    ...sumSetPieceGoals(weeksByEntry.get(entry.entryApiId) ?? [], goalsIn),
  }))
}
