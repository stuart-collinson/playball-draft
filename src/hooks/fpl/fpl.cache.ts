import { keepLastScoredGameweek } from "@pbd/lib/fpl/stats/managerOfTheMonth"
import { FRESHNESS } from "@pbd/lib/freshness"
import type { useTRPC } from "@pbd/trpc/react"
import type { RouterInput } from "@pbd/types/api.types"
import type { ManagerOfTheMonth } from "@pbd/types/managerOfTheMonth.types"
import { replaceEqualDeep, skipToken } from "@tanstack/react-query"

type Trpc = ReturnType<typeof useTRPC>

export const gameStateOptions = (trpc: Trpc) => ({
  ...trpc.fpl.gameState.queryOptions(),
  ...FRESHNESS.live,
})

export const leagueDetailsOptions = (trpc: Trpc, leagueId: number) => ({
  ...trpc.fpl.leagueDetails.queryOptions({ leagueId }),
  ...FRESHNESS.live,
})

export const currentGwToPlayOptions = (trpc: Trpc, leagueIds: number[]) => ({
  ...trpc.fpl.currentGwToPlay.queryOptions({ leagueIds }),
  ...FRESHNESS.live,
})

export const currentGwPointsOptions = (trpc: Trpc, leagueIds: number[]) => ({
  ...trpc.fpl.currentGwPoints.queryOptions({ leagueIds }),
  ...FRESHNESS.live,
})

export const currentGwReturnsOptions = (trpc: Trpc, leagueIds: number[]) => ({
  ...trpc.fpl.currentGwReturns.queryOptions({ leagueIds }),
  ...FRESHNESS.live,
})

export const gameweekSummaryOptions = (trpc: Trpc, leagueId: number) => ({
  ...trpc.fpl.gameweekSummary.queryOptions({ leagueId }),
  ...FRESHNESS.live,
})

export const eventLiveOptions = (trpc: Trpc, eventId: number) => ({
  ...trpc.fpl.eventLive.queryOptions({ eventId }),
  ...FRESHNESS.live,
})

export const entryHistoryOptions = (trpc: Trpc, entryId: number) => ({
  ...trpc.fpl.entryHistory.queryOptions({ entryId }),
  ...FRESHNESS.matchDay,
})

export const entryEventPicksOptions = (trpc: Trpc, entryId: number, eventId: number) => ({
  ...trpc.fpl.entryEventPicks.queryOptions({ entryId, eventId }),
  ...FRESHNESS.matchDay,
})

export const elementSummariesOptions = (trpc: Trpc, elementIds: number[]) => ({
  ...trpc.fpl.elementSummaries.queryOptions({ elementIds }),
  ...FRESHNESS.matchDay,
})

export const transactionsOptions = (trpc: Trpc, leagueId: number) => ({
  ...trpc.fpl.transactions.queryOptions({ leagueId }),
  ...FRESHNESS.matchDay,
})

export const leagueTradesOptions = (trpc: Trpc, leagueId: number) => ({
  ...trpc.fpl.leagueTrades.queryOptions({ leagueId }),
  ...FRESHNESS.matchDay,
})

export const bootstrapStaticOptions = (trpc: Trpc) => ({
  ...trpc.fpl.bootstrapStatic.queryOptions(),
  ...FRESHNESS.gameweek,
})

export const awardsOptions = (trpc: Trpc, leagueIds: number[]) => ({
  ...trpc.fpl.awards.queryOptions({ leagueIds }),
  ...FRESHNESS.gameweek,
})

export const gwLeaderboardOptions = (trpc: Trpc, input: RouterInput["fpl"]["gwLeaderboard"]) => ({
  ...trpc.fpl.gwLeaderboard.queryOptions(input),
  ...FRESHNESS.gameweek,
})

export const gwCountsTableOptions = (trpc: Trpc, input: RouterInput["fpl"]["gwCountsTable"]) => ({
  ...trpc.fpl.gwCountsTable.queryOptions(input),
  ...FRESHNESS.gameweek,
})

export const bestWaiversOptions = (trpc: Trpc, input: RouterInput["fpl"]["bestWaivers"]) => ({
  ...trpc.fpl.bestWaivers.queryOptions(input),
  ...FRESHNESS.gameweek,
})

export const bestTradesOptions = (trpc: Trpc, input: RouterInput["fpl"]["bestTrades"]) => ({
  ...trpc.fpl.bestTrades.queryOptions(input),
  ...FRESHNESS.gameweek,
})

export const positionHistoryOptions = (
  trpc: Trpc,
  input: RouterInput["fpl"]["positionHistory"],
) => ({
  ...trpc.fpl.positionHistory.queryOptions(input),
  ...FRESHNESS.gameweek,
})

export const managerOfTheMonthOptions = (
  trpc: Trpc,
  input: RouterInput["fpl"]["managerOfTheMonth"],
) => ({
  ...trpc.fpl.managerOfTheMonth.queryOptions(input),
  ...FRESHNESS.live,
  structuralSharing: (previous: unknown, next: unknown) =>
    replaceEqualDeep(
      previous,
      keepLastScoredGameweek(previous as ManagerOfTheMonth | undefined, next as ManagerOfTheMonth),
    ),
})

export const playerSearchIndexOptions = (trpc: Trpc) => ({
  ...trpc.fpl.playerSearchIndex.queryOptions(),
  ...FRESHNESS.gameweek,
})

export const playerProfileOptions = (trpc: Trpc, elementId: number | null) => ({
  ...trpc.fpl.playerProfile.queryOptions(elementId === null ? skipToken : { elementId }),
  ...FRESHNESS.matchDay,
})

export const leagueOwnedPlayersOptions = (trpc: Trpc, leagueId: number | null) => ({
  ...trpc.fpl.leagueOwnedPlayers.queryOptions(leagueId === null ? skipToken : { leagueId }),
  ...FRESHNESS.matchDay,
})

export const draftChoicesOptions = (trpc: Trpc, leagueId: number) => ({
  ...trpc.fpl.draftChoices.queryOptions({ leagueId }),
  ...FRESHNESS.stable,
})

export const scoreThresholdsOptions = (
  trpc: Trpc,
  input: RouterInput["fpl"]["scoreThresholds"],
) => ({
  ...trpc.fpl.scoreThresholds.queryOptions(input),
  ...FRESHNESS.gameweek,
})

export const benchTableOptions = (trpc: Trpc, input: RouterInput["fpl"]["benchTable"]) => ({
  ...trpc.fpl.benchTable.queryOptions(input),
  ...FRESHNESS.gameweek,
})

export const squadReturnsOptions = (trpc: Trpc, input: RouterInput["fpl"]["squadReturns"]) => ({
  ...trpc.fpl.squadReturns.queryOptions(input),
  ...FRESHNESS.gameweek,
})

export const setPieceGoalsOptions = (trpc: Trpc, input: RouterInput["fpl"]["setPieceGoals"]) =>
  trpc.fpl.setPieceGoals.queryOptions(input, {
    gcTime: FRESHNESS.gameweek.gcTime,
    staleTime: ({ state }) =>
      (state.data?.unavailableMatches ?? 0) > 0
        ? FRESHNESS.matchDay.staleTime
        : FRESHNESS.gameweek.staleTime,
  })

export const rivalryGridOptions = (trpc: Trpc, input: RouterInput["fpl"]["rivalryGrid"]) => ({
  ...trpc.fpl.rivalryGrid.queryOptions(input),
  ...FRESHNESS.gameweek,
})

export const gotAwayOptions = (trpc: Trpc, input: RouterInput["fpl"]["gotAway"]) => ({
  ...trpc.fpl.gotAway.queryOptions(input),
  ...FRESHNESS.gameweek,
})

export const freeAgentXiOptions = (trpc: Trpc, input: RouterInput["fpl"]["freeAgentXi"]) => ({
  ...trpc.fpl.freeAgentXi.queryOptions(input),
  ...FRESHNESS.gameweek,
})
