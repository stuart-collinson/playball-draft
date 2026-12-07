import type { LivePointsLookups } from "@pbd/lib/fpl/gameweek/livePoints"
import type { FixtureProgress } from "@pbd/lib/fpl/gameweek/toPlay"
import type {
  BootstrapStaticResponse,
  EntryEventPick,
  EventLiveFixture,
  GameweekReturnsLookups,
  LeagueDetailsResponse,
} from "@pbd/types/fpl.types"

export type LiveSquad = {
  entryApiId: number
  picks: EntryEventPick[]
  hasPicks: boolean
}

export type EventSquads = {
  event: number
  lookups: LivePointsLookups & GameweekReturnsLookups
  progress: FixtureProgress
  fixtures: EventLiveFixture[]
  squads: LiveSquad[]
  leagueDetails: LeagueDetailsResponse[]
  bootstrap: BootstrapStaticResponse
}

export type LiveSquads = EventSquads & {
  isGameweekSettled: boolean
}
