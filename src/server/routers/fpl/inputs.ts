import { LEAGUE_IDS_IN_ORDER } from "@pbd/lib/constants/Fpl"
import { z } from "zod"

export const leagueIdInput = z.object({ leagueId: z.number().int().positive() })

export const leagueIdsInput = z.object({
  leagueIds: z.array(z.number().int().positive()).min(1),
})

export const knownLeagueIdInput = z.object({
  leagueId: z
    .number()
    .int()
    .refine((leagueId) => LEAGUE_IDS_IN_ORDER.includes(leagueId), {
      message: "Unknown league",
    }),
})
