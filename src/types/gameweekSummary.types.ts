import type { LivePointsLookups } from "@pbd/lib/fpl/gameweek/livePoints"
import type { FixtureProgress } from "@pbd/lib/fpl/gameweek/toPlay"
import type { EntryEventPick, GameweekReturnsLookups } from "@pbd/types/fpl.types"

export type SummaryStanding = "bottom" | "in-it" | "clear"

export type SummaryPlayerName = {
  name: string
  club: string | null
}

export type SummaryPlayer = SummaryPlayerName & {
  elementId: number
  fixturesLeft: number
}

export type SummaryAutoSub = {
  outgoing: SummaryPlayer
  incoming: SummaryPlayer
  points: number
  isPending: boolean
}

export type SummaryManager = {
  entryApiId: number
  name: string
  slug: string
  points: number
  toPlay: number
  projected: number
  standing: SummaryStanding
  playersLeft: SummaryPlayer[]
  autoSubs: SummaryAutoSub[]
}

export type GameweekSummary = {
  event: number
  leagueId: number
  fixturesLeft: number
  fixturesTotal: number
  managers: SummaryManager[]
  hiddenContenders: number
}

export type SummarySquad = {
  entryApiId: number
  fullName: string
  picks: EntryEventPick[]
  leaguePoints: number
  tablePosition: number
}

export type SummaryContext = {
  progress: FixtureProgress
  lookups: LivePointsLookups & GameweekReturnsLookups
  playerNames: Map<number, SummaryPlayerName>
  pointsPerGame: Map<number, number>
}

export type ContentionLine = {
  points: number
  toPlay: number
}

export type ContentionPick<T extends ContentionLine> = {
  shown: Array<T & { standing: SummaryStanding }>
  hiddenContenders: number
}
