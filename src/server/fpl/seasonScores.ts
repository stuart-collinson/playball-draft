import "server-only"

import { FPL_ENDPOINTS } from "@pbd/lib/constants/Fpl"
import { countedEventIds } from "@pbd/lib/fpl/stats/managerOfTheMonth"
import { managerNameForApiId } from "@pbd/lib/people"
import { fetchBootstrapStatic, finishedEventIds } from "@pbd/server/fpl/bootstrap"
import { SERVER_TTL, fetchFpl } from "@pbd/server/fpl/client"
import { fetchLeagueDetails } from "@pbd/server/fpl/leagueData"
import type {
  BootstrapStaticResponse,
  EntryHistoryResponse,
  LeagueDetailsResponse,
} from "@pbd/types/fpl.types"
import type { SeasonEntryMeta } from "@pbd/types/seasonScores.types"

type SeasonScoreRow = {
  event: number
  points: number
  totalPoints: number
}

export type SeasonEntry = SeasonEntryMeta & {
  entryId: number
  rows: SeasonScoreRow[]
}

export type SeasonScores = {
  finishedEvents: number[]
  entries: SeasonEntry[]
}

export const buildMetaLookup = (
  entries: SeasonEntry[],
): ((entryApiId: number) => SeasonEntryMeta) => {
  const byId = new Map(
    entries.map((entry) => [
      entry.entryApiId,
      {
        entryApiId: entry.entryApiId,
        leagueId: entry.leagueId,
        managerName: entry.managerName,
        teamName: entry.teamName,
      },
    ]),
  )

  return (entryApiId) =>
    byId.get(entryApiId) ?? {
      entryApiId,
      leagueId: 0,
      managerName: `Entry ${entryApiId}`,
      teamName: "",
    }
}

type SeasonScoresWithLeagues = {
  season: SeasonScores
  leagueDetails: LeagueDetailsResponse[]
}

type ScoredEventsPicker = (bootstrap: BootstrapStaticResponse) => number[]

type ScoredSeason = {
  scoredEvents: number[]
  entries: SeasonEntry[]
  leagueDetails: LeagueDetailsResponse[]
}

const fetchScoredSeason = async (
  leagueIds: number[],
  pickScoredEvents: ScoredEventsPicker,
): Promise<ScoredSeason> => {
  const [allDetails, bootstrap] = await Promise.all([
    Promise.all(leagueIds.map(fetchLeagueDetails)),
    fetchBootstrapStatic(),
  ])

  const scoredEvents = pickScoredEvents(bootstrap)
  const scoredSet = new Set(scoredEvents)

  const entriesWithLeague = allDetails.flatMap((details, index) =>
    details.league_entries.map((entry) => ({
      entry,
      leagueId: leagueIds[index] ?? leagueIds[0] ?? 0,
    })),
  )

  const histories = await Promise.all(
    entriesWithLeague.map(({ entry }) =>
      fetchFpl<EntryHistoryResponse>(
        FPL_ENDPOINTS.entryHistory(entry.entry_id),
        SERVER_TTL.ENTRY_HISTORY,
      ),
    ),
  )

  const entries = entriesWithLeague.map(({ entry, leagueId }, index) => ({
    entryApiId: entry.id,
    entryId: entry.entry_id,
    leagueId,
    managerName: managerNameForApiId(
      entry.id,
      `${entry.player_first_name} ${entry.player_last_name}`,
    ),
    teamName: entry.entry_name,
    rows: (histories[index]?.history ?? [])
      .filter((row) => scoredSet.has(row.event))
      .sort((a, b) => a.event - b.event)
      .map((row) => ({
        event: row.event,
        points: row.points,
        totalPoints: row.total_points,
      })),
  }))

  return { scoredEvents, entries, leagueDetails: allDetails }
}

export const fetchSeasonScoresWithLeagues = async (
  leagueIds: number[],
): Promise<SeasonScoresWithLeagues> => {
  const { scoredEvents, entries, leagueDetails } = await fetchScoredSeason(
    leagueIds,
    finishedEventIds,
  )
  return { season: { finishedEvents: scoredEvents, entries }, leagueDetails }
}

export const fetchSeasonScoresBefore = async (
  leagueIds: number[],
  currentEvent: number | null,
): Promise<{ countedEvents: number[]; entries: SeasonEntry[] }> => {
  const { scoredEvents, entries } = await fetchScoredSeason(leagueIds, (bootstrap) =>
    countedEventIds(bootstrap.events.data, currentEvent),
  )
  return { countedEvents: scoredEvents, entries }
}

export const fetchSeasonScores = async (leagueIds: number[]): Promise<SeasonScores> =>
  (await fetchSeasonScoresWithLeagues(leagueIds)).season
