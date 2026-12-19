import "server-only"

import { FPL_ENDPOINTS, LEAGUE_IDS_IN_ORDER } from "@pbd/lib/constants/Fpl"
import {
  type LeagueOwnershipSources,
  type PointsSince,
  describeOwnership,
  listOwnedPlayers,
} from "@pbd/lib/fpl/playerHub/ownership"
import {
  availabilityOf,
  buildSeasonStats,
  buildUpcomingFixtures,
  countAppearances,
  groupHistoryByGameweek,
} from "@pbd/lib/fpl/playerHub/profile"
import {
  buildPlayerSearchIndex,
  clubsByTeamId,
  toPlayerSearchEntry,
} from "@pbd/lib/fpl/playerHub/searchIndex"
import { sumPointsWhileOwned } from "@pbd/lib/fpl/stats/ownership"
import { fetchBootstrapStatic, finishedEventIds } from "@pbd/server/fpl/bootstrap"
import { SERVER_TTL, fetchFpl, fetchFplSafe } from "@pbd/server/fpl/client"
import {
  fetchLeagueDetailsOrNull,
  fetchLeagueDraftChoicesOrNull,
  fetchLeagueTradesOrNull,
  fetchLeagueTransactionsOrNull,
} from "@pbd/server/fpl/leagueData"
import type {
  BootstrapStaticResponse,
  ElementStatusResponse,
  ElementSummaryResponse,
  FplElement,
} from "@pbd/types/fpl.types"
import type {
  LeagueMoves,
  OwnedPlayer,
  PlayerProfile,
  PlayerSearchIndex,
} from "@pbd/types/playerHub.types"
import { TRPCError } from "@trpc/server"

const RECENT_FORM_GAMEWEEKS = 5

const UPCOMING_FIXTURE_COUNT = 3

export const fetchPlayerSearchIndex = async (): Promise<PlayerSearchIndex> =>
  buildPlayerSearchIndex(await fetchBootstrapStatic())

export const fetchLeagueOwnedPlayers = async (leagueId: number): Promise<OwnedPlayer[]> =>
  listOwnedPlayers(
    await fetchFpl<ElementStatusResponse>(
      FPL_ENDPOINTS.elementStatus(leagueId),
      SERVER_TTL.ELEMENT_STATUS,
    ),
  )

const findElement = (bootstrap: BootstrapStaticResponse, elementId: number): FplElement => {
  const element = bootstrap.elements.find((candidate) => candidate.id === elementId)
  if (!element)
    throw new TRPCError({ code: "NOT_FOUND", message: `No FPL player has the id ${elementId}` })
  return element
}

const fetchLeagueMoves = async (leagueId: number): Promise<LeagueMoves | null> => {
  const [details, choices, transactions, trades] = await Promise.all([
    fetchLeagueDetailsOrNull(leagueId),
    fetchLeagueDraftChoicesOrNull(leagueId),
    fetchLeagueTransactionsOrNull(leagueId),
    fetchLeagueTradesOrNull(leagueId),
  ])
  if (!details || !choices || !transactions || !trades) return null

  return {
    startEvent: details.league.start_event,
    choices: choices.choices,
    transactions: transactions.transactions,
    trades: trades.trades,
  }
}

const fetchLeagueOwnershipSources = async (leagueId: number): Promise<LeagueOwnershipSources> => {
  const [statuses, moves] = await Promise.all([
    fetchFplSafe<ElementStatusResponse>(
      FPL_ENDPOINTS.elementStatus(leagueId),
      SERVER_TTL.ELEMENT_STATUS,
    ),
    fetchLeagueMoves(leagueId),
  ])
  return { leagueId, statuses, moves }
}

export const fetchPlayerProfile = async (elementId: number): Promise<PlayerProfile> => {
  const bootstrap = await fetchBootstrapStatic()
  const element = findElement(bootstrap, elementId)

  const [summary, leagues] = await Promise.all([
    fetchFplSafe<ElementSummaryResponse>(
      FPL_ENDPOINTS.elementSummary(elementId),
      SERVER_TTL.ELEMENT_SUMMARY,
    ),
    Promise.all(LEAGUE_IDS_IN_ORDER.map(fetchLeagueOwnershipSources)),
  ])

  const clubByTeamId = clubsByTeamId(bootstrap.teams)
  const playedGameweeks = summary ? groupHistoryByGameweek(summary.history, clubByTeamId) : null
  const pointsByGameweek = playedGameweeks
    ? new Map(playedGameweeks.map((gameweek) => [gameweek.event, gameweek.points]))
    : null
  const finishedGameweeks = new Set(finishedEventIds(bootstrap))
  const currentEvent = bootstrap.events.current ?? 0

  const pointsSince: PointsSince = (event) =>
    pointsByGameweek
      ? sumPointsWhileOwned(event, currentEvent, pointsByGameweek, finishedGameweeks).points
      : null

  return {
    player: toPlayerSearchEntry(element, clubByTeamId),
    availability: availabilityOf(element),
    season: buildSeasonStats(element, summary ? countAppearances(summary.history) : null),
    recentForm: playedGameweeks?.slice(-RECENT_FORM_GAMEWEEKS) ?? null,
    upcomingFixtures: summary
      ? buildUpcomingFixtures(summary.fixtures, clubByTeamId, UPCOMING_FIXTURE_COUNT)
      : null,
    ownership: leagues.map((league) => describeOwnership(elementId, league, pointsSince)),
  }
}
