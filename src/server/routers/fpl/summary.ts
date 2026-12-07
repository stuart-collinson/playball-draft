import { fetchGameweekSummary } from "@pbd/server/fpl/gameweekSummary"
import { knownLeagueIdInput } from "@pbd/server/routers/fpl/inputs"
import { publicProcedure } from "@pbd/server/trpc"
import type { GameweekSummary } from "@pbd/types/gameweekSummary.types"
import type { TRPCRouterRecord } from "@trpc/server"

export const summaryProcedures = {
  gameweekSummary: publicProcedure
    .input(knownLeagueIdInput)
    .query(({ input }): Promise<GameweekSummary | null> => fetchGameweekSummary(input.leagueId)),
} satisfies TRPCRouterRecord
