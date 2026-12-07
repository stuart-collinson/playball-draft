import { FORMATION_LIMITS, GOALKEEPER_ELEMENT_TYPE } from "@pbd/lib/constants/Fpl"
import { hasFixtureConcluded } from "@pbd/lib/fpl/gameweek/fixtures"
import type {
  EntryEventPick,
  EventLiveFixture,
  ResolvedStarter,
  SquadLookups,
} from "@pbd/types/fpl.types"

export type FixtureProgress = {
  unfinishedByTeam: Map<number, number>
  teamsWithFixtures: Set<number>
}

type FormationCounts = Map<number, number>

const LAST_STARTER_POSITION = 11

export const buildFixtureProgress = (fixtures: EventLiveFixture[]): FixtureProgress => {
  const unfinishedByTeam = new Map<number, number>()
  const teamsWithFixtures = new Set<number>()

  for (const fixture of fixtures) {
    for (const teamId of [fixture.team_h, fixture.team_a]) {
      teamsWithFixtures.add(teamId)
      if (!hasFixtureConcluded(fixture)) {
        unfinishedByTeam.set(teamId, (unfinishedByTeam.get(teamId) ?? 0) + 1)
      }
    }
  }

  return { unfinishedByTeam, teamsWithFixtures }
}

export const remainingFixturesFor = (
  pick: EntryEventPick,
  progress: FixtureProgress,
  lookups: SquadLookups,
): number => {
  const teamId = lookups.teamByElement.get(pick.element)
  if (!teamId) return 0
  return progress.unfinishedByTeam.get(teamId) ?? 0
}

const hasPlayed = (pick: EntryEventPick, lookups: SquadLookups): boolean =>
  (lookups.minutesByElement.get(pick.element) ?? 0) > 0

const canStillCount = (
  pick: EntryEventPick,
  progress: FixtureProgress,
  lookups: SquadLookups,
): boolean => hasPlayed(pick, lookups) || remainingFixturesFor(pick, progress, lookups) > 0

const byPosition = (picks: EntryEventPick[]): EntryEventPick[] =>
  [...picks].sort((first, second) => first.position - second.position)

const countFormation = (starters: EntryEventPick[], lookups: SquadLookups): FormationCounts => {
  const counts: FormationCounts = new Map()
  for (const starter of starters) {
    const elementType = lookups.typeByElement.get(starter.element)
    if (elementType !== undefined) counts.set(elementType, (counts.get(elementType) ?? 0) + 1)
  }
  return counts
}

const isGoalkeeper = (elementType: number | undefined): boolean =>
  elementType === GOALKEEPER_ELEMENT_TYPE

const keepsFormation = (
  counts: FormationCounts,
  outgoingType: number | undefined,
  incomingType: number | undefined,
): boolean => {
  if (isGoalkeeper(outgoingType) !== isGoalkeeper(incomingType)) return false
  if (outgoingType === incomingType) return true
  if (outgoingType === undefined || incomingType === undefined) return false

  const outgoingLimit = FORMATION_LIMITS[outgoingType]
  const incomingLimit = FORMATION_LIMITS[incomingType]
  if (!outgoingLimit || !incomingLimit) return false

  return (
    (counts.get(outgoingType) ?? 0) - 1 >= outgoingLimit.min &&
    (counts.get(incomingType) ?? 0) + 1 <= incomingLimit.max
  )
}

const swapInFormation = (
  counts: FormationCounts,
  outgoingType: number | undefined,
  incomingType: number | undefined,
): void => {
  if (outgoingType !== undefined) counts.set(outgoingType, (counts.get(outgoingType) ?? 0) - 1)
  if (incomingType !== undefined) counts.set(incomingType, (counts.get(incomingType) ?? 0) + 1)
}

export const resolveLineup = (
  picks: EntryEventPick[],
  progress: FixtureProgress,
  lookups: SquadLookups,
): ResolvedStarter[] => {
  const starters = byPosition(picks.filter((pick) => pick.position <= LAST_STARTER_POSITION))
  const bench = byPosition(picks.filter((pick) => pick.position > LAST_STARTER_POSITION))
  const typeOf = (pick: EntryEventPick): number | undefined =>
    lookups.typeByElement.get(pick.element)

  const formation = countFormation(starters, lookups)
  const usedSubstitutes = new Set<number>()
  const resolved: ResolvedStarter[] = []

  for (const starter of starters) {
    const remainingFixtures = remainingFixturesFor(starter, progress, lookups)
    if (remainingFixtures > 0 || hasPlayed(starter, lookups)) {
      resolved.push({ starter, remainingFixtures, substitute: null })
      continue
    }

    const substitute =
      bench.find(
        (candidate) =>
          !usedSubstitutes.has(candidate.element) &&
          canStillCount(candidate, progress, lookups) &&
          keepsFormation(formation, typeOf(starter), typeOf(candidate)),
      ) ?? null

    if (substitute) {
      usedSubstitutes.add(substitute.element)
      swapInFormation(formation, typeOf(starter), typeOf(substitute))
    }

    resolved.push({ starter, remainingFixtures: 0, substitute })
  }

  return resolved
}

export const scoringPicks = (
  picks: EntryEventPick[],
  progress: FixtureProgress,
  lookups: SquadLookups,
): EntryEventPick[] =>
  resolveLineup(picks, progress, lookups).flatMap((resolved) =>
    resolved.substitute ? [resolved.starter, resolved.substitute] : [resolved.starter],
  )

export const countSquadToPlay = (
  picks: EntryEventPick[],
  progress: FixtureProgress,
  lookups: SquadLookups,
): number =>
  resolveLineup(picks, progress, lookups).reduce((toPlay, resolved) => {
    if (resolved.remainingFixtures > 0) return toPlay + resolved.remainingFixtures
    if (!resolved.substitute) return toPlay
    return toPlay + remainingFixturesFor(resolved.substitute, progress, lookups)
  }, 0)
