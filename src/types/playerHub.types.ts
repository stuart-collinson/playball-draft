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

export type SearchablePlayer = {
  player: PlayerSearchEntry
  names: string[]
  words: string[]
  compactNames: string[]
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

export type LeagueOwnership = {
  leagueId: number
  ownerEntryId: number | null
  story: OwnerStory | null
}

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
