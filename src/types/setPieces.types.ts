export type GoalFixture = {
  element: number
  fixture: number
  goals: number
}

export type ScoringFixture = GoalFixture & {
  matchCode: number | null
  playerCode: number | null
}

export type MatchPlayer = {
  matchCode: number
  playerCode: number
}

export type SetPieceGoals = {
  penaltyGoals: number
  freeKickGoals: number
}

export type SeasonSetPieceGoals = SetPieceGoals & { goals: number }
