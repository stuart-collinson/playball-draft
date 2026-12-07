import "server-only"

import { hasFixtureConcluded } from "@pbd/lib/fpl/gameweek/fixtures"
import { summariseLeagueWeek } from "@pbd/lib/fpl/gameweek/gameweekSummary"
import { fetchLiveSquads } from "@pbd/server/fpl/liveSquads"
import type { BootstrapStaticResponse, LeagueDetailsResponse } from "@pbd/types/fpl.types"
import type {
  GameweekSummary,
  SummaryPlayerName,
  SummarySquad,
} from "@pbd/types/gameweekSummary.types"
import type { EventSquads } from "@pbd/types/liveSquads.types"
import { TRPCError } from "@trpc/server"

const UNRANKED_TABLE_POSITION = Number.MAX_SAFE_INTEGER

const UNKNOWN_MANAGER = "Unknown"

const playerNamesFrom = (bootstrap: BootstrapStaticResponse): Map<number, SummaryPlayerName> => {
  const clubByTeamId = new Map(bootstrap.teams.map((team) => [team.id, team.short_name]))

  return new Map(
    bootstrap.elements.map((element) => [
      element.id,
      { name: element.web_name, club: clubByTeamId.get(element.team) ?? null },
    ]),
  )
}

const pointsPerGameFrom = (bootstrap: BootstrapStaticResponse): Map<number, number> =>
  new Map(bootstrap.elements.map((element) => [element.id, Number(element.points_per_game) || 0]))

const assertEverySquadLoaded = ({ event, squads }: EventSquads): void => {
  const missing = squads.filter((squad) => !squad.hasPicks).map((squad) => squad.entryApiId)
  if (missing.length === 0) return

  throw new TRPCError({
    code: "INTERNAL_SERVER_ERROR",
    message: `GW${event} picks did not load for league entries ${missing.join(", ")}, so the summary would show them on zero`,
  })
}

const toSummarySquads = (
  eventSquads: EventSquads,
  details: LeagueDetailsResponse | undefined,
): SummarySquad[] => {
  const entryById = new Map((details?.league_entries ?? []).map((entry) => [entry.id, entry]))
  const standingByEntry = new Map(
    (details?.standings ?? []).map((standing) => [standing.league_entry, standing]),
  )

  return eventSquads.squads.map((squad) => {
    const entry = entryById.get(squad.entryApiId)
    const standing = standingByEntry.get(squad.entryApiId)

    return {
      entryApiId: squad.entryApiId,
      fullName: entry ? `${entry.player_first_name} ${entry.player_last_name}` : UNKNOWN_MANAGER,
      picks: squad.picks,
      leaguePoints: standing?.total ?? 0,
      tablePosition: standing?.rank_sort ?? UNRANKED_TABLE_POSITION,
    }
  })
}

const buildGameweekSummary = (leagueId: number, eventSquads: EventSquads): GameweekSummary => {
  assertEverySquadLoaded(eventSquads)

  const details = eventSquads.leagueDetails.find((league) => league.league.id === leagueId)
  const { managers, hiddenContenders } = summariseLeagueWeek(
    toSummarySquads(eventSquads, details),
    {
      progress: eventSquads.progress,
      lookups: eventSquads.lookups,
      playerNames: playerNamesFrom(eventSquads.bootstrap),
      pointsPerGame: pointsPerGameFrom(eventSquads.bootstrap),
    },
  )

  return {
    event: eventSquads.event,
    leagueId,
    fixturesLeft: eventSquads.fixtures.filter((fixture) => !hasFixtureConcluded(fixture)).length,
    fixturesTotal: eventSquads.fixtures.length,
    managers,
    hiddenContenders,
  }
}

export const fetchGameweekSummary = async (leagueId: number): Promise<GameweekSummary | null> => {
  const liveSquads = await fetchLiveSquads([leagueId])
  return liveSquads ? buildGameweekSummary(leagueId, liveSquads) : null
}
