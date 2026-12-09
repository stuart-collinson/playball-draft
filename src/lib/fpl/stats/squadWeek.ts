import type { EventLiveExplainEntry } from "@pbd/types/fpl.types"
import type { GoalFixture } from "@pbd/types/setPieces.types"

type ExplainAward =
  | "cleanSheets"
  | "defcon"
  | "bonus"
  | "saves"
  | "yellowCards"
  | "redCards"
  | "penaltySaves"
  | "ownGoals"

type ExplainTally = { value: number; points: number }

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

type SquadWeekPick = { element: number; position: number }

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

type ElementFor = (elementId: number) => SquadWeekElement | undefined

type PickedElement = { pick: SquadWeekPick; element: SquadWeekElement }

const BENCH_START_POSITION = 12
const GOALS_SCORED_STAT = "goals_scored"

const EXPLAIN_STATS: Record<ExplainAward, string> = {
  cleanSheets: "clean_sheets",
  defcon: "defensive_contribution",
  bonus: "bonus",
  saves: "saves",
  yellowCards: "yellow_cards",
  redCards: "red_cards",
  penaltySaves: "penalties_saved",
  ownGoals: "own_goals",
}

export const isBenchPosition = (position: number): boolean => position >= BENCH_START_POSITION

const mapAwards = (tallyFor: (award: ExplainAward) => ExplainTally): ExplainAwards => ({
  cleanSheets: tallyFor("cleanSheets"),
  defcon: tallyFor("defcon"),
  bonus: tallyFor("bonus"),
  saves: tallyFor("saves"),
  yellowCards: tallyFor("yellowCards"),
  redCards: tallyFor("redCards"),
  penaltySaves: tallyFor("penaltySaves"),
  ownGoals: tallyFor("ownGoals"),
})

const sumTallies = (tallies: ExplainTally[]): ExplainTally => ({
  value: tallies.reduce((sum, tally) => sum + tally.value, 0),
  points: tallies.reduce((sum, tally) => sum + tally.points, 0),
})

export const awardedFromExplain = (explain: EventLiveExplainEntry[] | undefined): ExplainAwards => {
  const items = (explain ?? []).flatMap(([fixtureItems]) => fixtureItems ?? [])

  return mapAwards((award) =>
    sumTallies(items.filter((item) => item.stat === EXPLAIN_STATS[award])),
  )
}

export const sumAwards = (awards: ExplainAwards[]): ExplainAwards =>
  mapAwards((award) => sumTallies(awards.map((awarded) => awarded[award])))

const pickedElements = (picks: SquadWeekPick[], elementFor: ElementFor): PickedElement[] =>
  picks.flatMap((pick) => {
    const element = elementFor(pick.element)
    return element ? [{ pick, element }] : []
  })

const sumStat = (elements: SquadWeekElement[], stat: keyof SquadWeekElement["stats"]): number =>
  elements.reduce((sum, element) => sum + element.stats[stat], 0)

export const summariseSquadWeek = (
  event: number,
  picks: SquadWeekPick[],
  elementFor: ElementFor,
): SquadWeekStats => {
  const picked = pickedElements(picks, elementFor)
  const starters = picked
    .filter(({ pick }) => !isBenchPosition(pick.position))
    .map(({ element }) => element)
  const bench = picked
    .filter(({ pick }) => isBenchPosition(pick.position))
    .map(({ element }) => element)

  return {
    event,
    benchPoints: sumStat(bench, "total_points"),
    starterGoals: sumStat(starters, "goals_scored"),
    starterAssists: sumStat(starters, "assists"),
    starterSaves: sumStat(starters, "saves"),
    starterExpectedGoals: sumStat(starters, "expected_goals"),
    starterExpectedAssists: sumStat(starters, "expected_assists"),
    starterAwards: sumAwards(starters.map((element) => awardedFromExplain(element.explain))),
  }
}

export const creditedGoalFixtures = (
  picks: SquadWeekPick[],
  elementFor: ElementFor,
): GoalFixture[] =>
  pickedElements(picks, elementFor)
    .filter(({ pick }) => !isBenchPosition(pick.position))
    .flatMap(({ pick, element }) =>
      (element.explain ?? []).flatMap(([fixtureItems, fixture]) => {
        const goals = sumTallies(
          (fixtureItems ?? []).filter((item) => item.stat === GOALS_SCORED_STAT),
        ).value
        return goals > 0 ? [{ element: pick.element, fixture, goals }] : []
      }),
    )
