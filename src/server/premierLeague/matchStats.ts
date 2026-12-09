import "server-only"

import { SERVER_TTL, fetchPremierLeague } from "@pbd/server/fpl/client"
import type { MatchPlayer, SetPieceGoals } from "@pbd/types/setPieces.types"
import { z } from "zod"

const PREMIER_LEAGUE_API_BASE = "https://sdp-prem-prod.premier-league-prod.pulselive.com/api"

const goalCount = z.number().int().nonnegative().default(0)

const matchPlayerStatsSchema = z.object({
  stats: z.object({ attPenGoal: goalCount, attFreekickGoal: goalCount }),
})

const matchPlayerStatsUrl = ({ matchCode, playerCode }: MatchPlayer): string =>
  `${PREMIER_LEAGUE_API_BASE}/v1/matches/${matchCode}/players/${playerCode}/stats`

export const fetchSetPieceGoalsInMatch = async (
  matchPlayer: MatchPlayer,
): Promise<SetPieceGoals> => {
  const { stats } = await fetchPremierLeague(
    matchPlayerStatsUrl(matchPlayer),
    SERVER_TTL.MATCH_PLAYER_STATS,
    matchPlayerStatsSchema,
  )

  return { penaltyGoals: stats.attPenGoal, freeKickGoals: stats.attFreekickGoal }
}
