import { computeBenchWaste } from "@pbd/lib/fpl/stats/benchWaste"
import { computePairwiseGrids, computeRivalExtremes } from "@pbd/lib/fpl/stats/rivalryGrid"
import { countScoreThresholds } from "@pbd/lib/fpl/stats/scoreThresholds"
import { sumSquadReturns } from "@pbd/lib/fpl/stats/squadReturns"
import { fetchManagerOfTheMonth } from "@pbd/server/fpl/managerOfTheMonth"
import { buildMetaLookup, fetchSeasonScores } from "@pbd/server/fpl/seasonScores"
import { fetchSetPieceGoals } from "@pbd/server/fpl/setPieceGoals"
import { fetchSquadWeekStats } from "@pbd/server/fpl/squadWeeks"
import { knownLeagueIdsInput, leagueIdsInput } from "@pbd/server/routers/fpl/inputs"
import { publicProcedure } from "@pbd/server/trpc"
import type { TRPCRouterRecord } from "@trpc/server"

export const seasonStatsProcedures = {
  scoreThresholds: publicProcedure.input(leagueIdsInput).query(async ({ input }) => {
    const season = await fetchSeasonScores(input.leagueIds)
    const meta = buildMetaLookup(season.entries)
    return season.entries.map((entry) => ({
      ...meta(entry.entryApiId),
      ...countScoreThresholds(entry.rows.map((row) => row.points)),
    }))
  }),

  benchTable: publicProcedure.input(leagueIdsInput).query(async ({ input }) => {
    const season = await fetchSeasonScores(input.leagueIds)
    const meta = buildMetaLookup(season.entries)
    const benchByEntry = await fetchSquadWeekStats(season.entries, season.finishedEvents)
    return season.entries.map((entry) => ({
      ...meta(entry.entryApiId),
      ...computeBenchWaste(
        benchByEntry.get(entry.entryApiId) ?? [],
        entry.rows.reduce((sum, row) => sum + row.points, 0),
        entry.rows.length,
      ),
    }))
  }),

  squadReturns: publicProcedure.input(leagueIdsInput).query(async ({ input }) => {
    const season = await fetchSeasonScores(input.leagueIds)
    const meta = buildMetaLookup(season.entries)
    const weeksByEntry = await fetchSquadWeekStats(season.entries, season.finishedEvents)
    return season.entries.map((entry) => ({
      ...meta(entry.entryApiId),
      ...sumSquadReturns(weeksByEntry.get(entry.entryApiId) ?? []),
    }))
  }),

  setPieceGoals: publicProcedure
    .input(knownLeagueIdsInput)
    .query(({ input }) => fetchSetPieceGoals(input.leagueIds)),

  rivalryGrid: publicProcedure.input(leagueIdsInput).query(async ({ input }) => {
    const season = await fetchSeasonScores(input.leagueIds)
    const meta = buildMetaLookup(season.entries)
    return computePairwiseGrids(season.entries).map((grid) => ({
      leagueId: grid.leagueId,
      managers: grid.order.map((entryApiId) => ({
        entryApiId,
        managerName: meta(entryApiId).managerName,
        teamName: meta(entryApiId).teamName,
      })),
      cells: grid.cells,
      extremes: computeRivalExtremes(grid),
    }))
  }),

  managerOfTheMonth: publicProcedure
    .input(knownLeagueIdsInput)
    .query(({ input }) => fetchManagerOfTheMonth(input.leagueIds)),
} satisfies TRPCRouterRecord
