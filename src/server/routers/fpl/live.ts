import { FPL_ENDPOINTS } from "@pbd/lib/constants/Fpl"
import { officialXiReturns, sumSquadLiveReturns } from "@pbd/lib/fpl/gameweek/gameweekReturns"
import { sumSquadLivePoints } from "@pbd/lib/fpl/gameweek/livePoints"
import { countSquadToPlay } from "@pbd/lib/fpl/gameweek/toPlay"
import { SERVER_TTL, fetchFpl, fetchFplSafe } from "@pbd/server/fpl/client"
import { fetchLiveSquads } from "@pbd/server/fpl/liveSquads"
import { leagueIdsInput } from "@pbd/server/routers/fpl/inputs"
import { publicProcedure } from "@pbd/server/trpc"
import type {
  ElementSummaryResponse,
  EventLiveResponse,
  GameweekReturns,
} from "@pbd/types/fpl.types"
import type { LiveSquad, LiveSquads } from "@pbd/types/liveSquads.types"
import type { TRPCRouterRecord } from "@trpc/server"
import { z } from "zod"

const MAX_ELEMENT_SUMMARY_BATCH = 200

const scoreSquads = async <T>(
  leagueIds: number[],
  score: (squad: LiveSquad, live: LiveSquads) => T,
): Promise<Record<number, T>> => {
  const live = await fetchLiveSquads(leagueIds)
  const result: Record<number, T> = {}
  if (!live) return result

  for (const squad of live.squads) result[squad.entryApiId] = score(squad, live)

  return result
}

export const liveProcedures = {
  eventLive: publicProcedure
    .input(z.object({ eventId: z.number().int().positive() }))
    .query(
      ({ input }): Promise<EventLiveResponse> =>
        fetchFpl(FPL_ENDPOINTS.eventLive(input.eventId), SERVER_TTL.EVENT_LIVE),
    ),

  currentGwToPlay: publicProcedure
    .input(leagueIdsInput)
    .query(
      ({ input }): Promise<Record<number, number>> =>
        scoreSquads(input.leagueIds, (squad, live) =>
          countSquadToPlay(squad.picks, live.progress, live.lookups),
        ),
    ),

  currentGwPoints: publicProcedure
    .input(leagueIdsInput)
    .query(
      ({ input }): Promise<Record<number, number>> =>
        scoreSquads(input.leagueIds, (squad, live) =>
          sumSquadLivePoints(squad.picks, live.progress, live.lookups),
        ),
    ),

  currentGwReturns: publicProcedure
    .input(leagueIdsInput)
    .query(
      ({ input }): Promise<Record<number, GameweekReturns>> =>
        scoreSquads(input.leagueIds, (squad, live) =>
          live.isGameweekSettled
            ? officialXiReturns(squad.picks, live.lookups)
            : sumSquadLiveReturns(squad.picks, live.progress, live.lookups),
        ),
    ),

  elementSummaries: publicProcedure
    .input(
      z.object({
        elementIds: z.array(z.number().int().positive()).min(1).max(MAX_ELEMENT_SUMMARY_BATCH),
      }),
    )
    .query(async ({ input }): Promise<Record<number, ElementSummaryResponse | null>> => {
      const results = await Promise.all(
        input.elementIds.map((elementId) =>
          fetchFplSafe<ElementSummaryResponse>(
            FPL_ENDPOINTS.elementSummary(elementId),
            SERVER_TTL.ELEMENT_SUMMARY,
          ),
        ),
      )

      return Object.fromEntries(
        input.elementIds.map((elementId, index) => [elementId, results[index] ?? null]),
      )
    }),
} satisfies TRPCRouterRecord
