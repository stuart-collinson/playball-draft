import { fetchPlayerProfile, fetchPlayerSearchIndex } from "@pbd/server/fpl/playerHub"
import { publicProcedure } from "@pbd/server/trpc"
import type { TRPCRouterRecord } from "@trpc/server"
import { z } from "zod"

export const playerProcedures = {
  playerSearchIndex: publicProcedure.query(fetchPlayerSearchIndex),

  playerProfile: publicProcedure
    .input(z.object({ elementId: z.number().int().positive() }))
    .query(({ input }) => fetchPlayerProfile(input.elementId)),
} satisfies TRPCRouterRecord
