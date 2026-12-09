export type GoalFixture = {
  element: number
  fixture: number
  goals: number
}

export type ScoringFixture = GoalFixture & {
  matchCode: number | null
  playerCode: number | null
  kickoffTime: string | null
}

export type MatchPlayer = {
  matchCode: number
  playerCode: number
  kickoffTime: string | null
}

export type MatchCoverage = {
  unavailableMatches: number
  scoringMatches: number
}

export type MatchPlayerLookup = {
  matchPlayer: MatchPlayer
  goals: SetPieceGoals | null
}

export type SetPieceGoals = {
  penaltyGoals: number
  freeKickGoals: number
}

export type SeasonSetPieceGoals = SetPieceGoals & { goals: number }
