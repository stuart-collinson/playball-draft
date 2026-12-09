import { LEAGUE_IDS_IN_ORDER } from "@pbd/lib/constants/Fpl"
import { z } from "zod"

export const leagueIdInput = z.object({ leagueId: z.number().int().positive() })

export const leagueIdsInput = z.object({
  leagueIds: z.array(z.number().int().positive()).min(1),
})

const knownLeagueId = z
  .number()
  .int()
  .refine((leagueId) => LEAGUE_IDS_IN_ORDER.includes(leagueId), {
    message: "Unknown league",
  })

export const knownLeagueIdInput = z.object({ leagueId: knownLeagueId })

export const knownLeagueIdsInput = z.object({
  leagueIds: z
    .array(knownLeagueId)
    .min(1)
    .max(LEAGUE_IDS_IN_ORDER.length)
    .refine((leagueIds) => new Set(leagueIds).size === leagueIds.length, {
      message: "Each league can only be asked for once",
    }),
})
