import type { EventLiveExplainEntry } from "@pbd/types/fpl.types"

export type ExplainAward =
  | "cleanSheets"
  | "defcon"
  | "bonus"
  | "saves"
  | "yellowCards"
  | "redCards"
  | "penaltySaves"
  | "ownGoals"

export type ExplainTally = { value: number; points: number }

export type ExplainAwards = Record<ExplainAward, ExplainTally>

export type SquadWeekStats = {
  event: number
  benchPoints: number
  starterGoals: number
  starterAssists: number
  starterSaves: number
  starterExpectedGoals: number
  starterExpectedAssists: number
  starterAwards: ExplainAwards
}

export type SquadWeekElement = {
  stats: {
    total_points: number
    goals_scored: number
    assists: number
    saves: number
    expected_goals: number
    expected_assists: number
  }
  explain?: EventLiveExplainEntry[]
}
