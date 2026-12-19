import type { DraftChoice, Trade, Transaction, TransactionKind } from "@pbd/types/fpl.types"
import type { PitchFlag } from "@pbd/types/pitch.types"

export type PlayerSearchEntry = {
  id: number
  webName: string
  fullName: string
  club: string
  position: string
  totalPoints: number
}

export type PlayerHubClub = {
  shortName: string
  name: string
}

export type PlayerSearchIndex = {
  players: PlayerSearchEntry[]
  clubs: PlayerHubClub[]
}

export type SearchablePlayer = {
  player: PlayerSearchEntry
  names: string[]
  words: string[]
  compactNames: string[]
}

export type SearchablePlayerIndex = {
  players: SearchablePlayer[]
  clubs: PlayerHubClub[]
}

export type PositionFilter = {
  code: string
  label: string
}

export type PlayerHubOwner = {
  slug: string
  label: string
  entryId: number
  leagueId: number
}

export type PlayerHubFilterActions = {
  selectClub: (club: string | null) => void
  selectPosition: (position: string | null) => void
  selectOwner: (owner: string | null) => void
  clearFilters: () => void
}

export type PlayerHubFilters = {
  club: PlayerHubClub | null
  position: PositionFilter | null
  owner: PlayerHubOwner | null
}

export type LeagueMoves = {
  startEvent: number
  choices: DraftChoice[]
  transactions: Transaction[]
  trades: Trade[]
}

export type PlayerAcquisition =
  | { kind: "draft"; event: number; round: number; pick: number }
  | { kind: TransactionKind; event: number }

export type OwnerStory = {
  acquisition: PlayerAcquisition
  pointsSince: number | null
}

export type OwnedPlayer = {
  elementId: number
  entryId: number
}

export type UnownedStatus = Exclude<LeagueOwnership["status"], "owned">

export type OwnerPlaceholderCopy = {
  badge: string
  title: string
  caption: string
}

export type LeagueOwnership =
  | { leagueId: number; status: "owned"; ownerEntryId: number; story: OwnerStory | null }
  | { leagueId: number; status: "freeAgent" | "onWaivers" }
  | { leagueId: number; status: "unknown" }

export type PlayerAvailability = {
  flag: PitchFlag
  news: string
}

export type PlayerSeasonStats = {
  totalPoints: number
  appearances: number | null
  starts: number
  minutes: number
  goals: number
  assists: number
  expectedGoals: number
  expectedAssists: number
  expectedGoalInvolvements: number
  bonus: number
  cleanSheets: number
  goalsConceded: number
  saves: number
  penaltiesSaved: number
  yellowCards: number
  redCards: number
  defensiveContribution: number
  pointsPerGame: number
  form: number
}

export type PlayerFormGameweek = {
  event: number
  points: number
  opponents: string[]
}

export type PlayerFixture = {
  event: number
  opponent: string
  isHome: boolean
  difficulty: number
}

export type PlayerProfile = {
  player: PlayerSearchEntry
  availability: PlayerAvailability | null
  season: PlayerSeasonStats
  recentForm: PlayerFormGameweek[] | null
  upcomingFixtures: PlayerFixture[] | null
  ownership: LeagueOwnership[]
}
