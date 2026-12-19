import {
  fetchLeagueOwnedPlayers,
  fetchPlayerProfile,
  fetchPlayerSearchIndex,
} from "@pbd/server/fpl/playerHub"
import { knownLeagueIdInput } from "@pbd/server/routers/fpl/inputs"
import { publicProcedure } from "@pbd/server/trpc"
import type { TRPCRouterRecord } from "@trpc/server"
import { z } from "zod"

export const playerProcedures = {
  playerSearchIndex: publicProcedure.query(fetchPlayerSearchIndex),

  playerProfile: publicProcedure
    .input(z.object({ elementId: z.number().int().positive() }))
    .query(({ input }) => fetchPlayerProfile(input.elementId)),

  leagueOwnedPlayers: publicProcedure
    .input(knownLeagueIdInput)
    .query(({ input }) => fetchLeagueOwnedPlayers(input.leagueId)),
} satisfies TRPCRouterRecord
