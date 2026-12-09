import "server-only"

import { SERVER_TTL, fetchPremierLeague } from "@pbd/server/fpl/client"
import type { MatchPlayer, SetPieceGoals } from "@pbd/types/setPieces.types"
import { z } from "zod"

const PREMIER_LEAGUE_API_BASE = "https://sdp-prem-prod.premier-league-prod.pulselive.com/api"

const goalCount = z.number().int().nonnegative().default(0)

const appearanceCount = z.number().nonnegative().default(0)

const matchPlayerStatsSchema = (playerCode: number) =>
  z.object({
    playerMetadata: z.object({ id: z.coerce.string().pipe(z.literal(String(playerCode))) }),
    stats: z
      .object({
        gameStarted: appearanceCount,
        totalSubOn: appearanceCount,
        attPenGoal: goalCount,
        attFreekickGoal: goalCount,
      })
      .refine((stats) => stats.gameStarted + stats.totalSubOn > 0, {
        message: "The player has no appearance recorded in this match",
      }),
  })

const matchPlayerStatsUrl = ({ matchCode, playerCode }: MatchPlayer): string =>
  `${PREMIER_LEAGUE_API_BASE}/v1/matches/${matchCode}/players/${playerCode}/stats`

export const fetchSetPieceGoalsInMatch = async (
  matchPlayer: MatchPlayer,
): Promise<SetPieceGoals> => {
  const { stats } = await fetchPremierLeague(
    matchPlayerStatsUrl(matchPlayer),
    SERVER_TTL.MATCH_PLAYER_STATS,
    matchPlayerStatsSchema(matchPlayer.playerCode),
  )

  return { penaltyGoals: stats.attPenGoal, freeKickGoals: stats.attFreekickGoal }
}
