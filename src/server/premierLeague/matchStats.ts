import "server-only"

import { SERVER_TTL, fetchPremierLeague, isUnexpectedShape } from "@pbd/server/fpl/client"
import type { MatchPlayer, SetPieceGoals } from "@pbd/types/setPieces.types"
import { z } from "zod"

const PREMIER_LEAGUE_API_BASE = "https://sdp-prem-prod.premier-league-prod.pulselive.com/api"

const MS_PER_DAY = 86_400_000

const CORRECTION_WINDOW_DAYS = 7

const BYPASS_DATA_CACHE = 0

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

const isSettled = (kickoffTime: string | null): boolean =>
  kickoffTime !== null && Date.now() - Date.parse(kickoffTime) > CORRECTION_WINDOW_DAYS * MS_PER_DAY

const revalidateFor = ({ kickoffTime }: MatchPlayer): number =>
  isSettled(kickoffTime) ? SERVER_TTL.MATCH_PLAYER_STATS : SERVER_TTL.RECENT_MATCH_PLAYER_STATS

const readMatchPlayerStats = (matchPlayer: MatchPlayer, revalidate: number) =>
  fetchPremierLeague(
    matchPlayerStatsUrl(matchPlayer),
    revalidate,
    matchPlayerStatsSchema(matchPlayer.playerCode),
  )

export const fetchSetPieceGoalsInMatch = async (
  matchPlayer: MatchPlayer,
): Promise<SetPieceGoals> => {
  const { stats } = await readMatchPlayerStats(matchPlayer, revalidateFor(matchPlayer)).catch(
    (error: unknown) => {
      if (!isUnexpectedShape(error)) throw error
      return readMatchPlayerStats(matchPlayer, BYPASS_DATA_CACHE)
    },
  )

  return { penaltyGoals: stats.attPenGoal, freeKickGoals: stats.attFreekickGoal }
}
