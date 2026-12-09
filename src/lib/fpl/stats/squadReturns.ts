import { round1 } from "@pbd/lib/format"
import { sumAwards } from "@pbd/lib/fpl/stats/squadWeek"
import type { ExplainAwards, SquadWeekStats } from "@pbd/lib/fpl/stats/squadWeek"

type SquadReturns = {
  goals: number
  assists: number
  saves: number
  expectedGoals: number
  expectedAssists: number
  awards: ExplainAwards
}

export const sumSquadReturns = (weeks: SquadWeekStats[]): SquadReturns => ({
  goals: weeks.reduce((sum, week) => sum + week.starterGoals, 0),
  assists: weeks.reduce((sum, week) => sum + week.starterAssists, 0),
  saves: weeks.reduce((sum, week) => sum + week.starterSaves, 0),
  expectedGoals: round1(weeks.reduce((sum, week) => sum + week.starterExpectedGoals, 0)),
  expectedAssists: round1(weeks.reduce((sum, week) => sum + week.starterExpectedAssists, 0)),
  awards: sumAwards(weeks.map((week) => week.starterAwards)),
})
