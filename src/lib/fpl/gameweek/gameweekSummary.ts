import {
  BEST_CASE_POINTS_PER_FIXTURE,
  MAX_SHOWN_MANAGERS,
  MIN_SHOWN_MANAGERS,
  WORST_CASE_POINTS_PER_FIXTURE,
} from "@pbd/lib/constants/GameweekSummary"
import { compareGameweekResults, toGameweekResult } from "@pbd/lib/fpl/gameweek/gameweekResult"
import type { GameweekResult } from "@pbd/lib/fpl/gameweek/gameweekResult"
import { sumSquadLiveReturns } from "@pbd/lib/fpl/gameweek/gameweekReturns"
import { sumSquadLivePoints } from "@pbd/lib/fpl/gameweek/livePoints"
import { countSquadToPlay, remainingFixturesFor, resolveLineup } from "@pbd/lib/fpl/gameweek/toPlay"
import { managerNameForApiId, personSlug, personSlugForApiId } from "@pbd/lib/people"
import type { ResolvedStarter } from "@pbd/types/fpl.types"
import type {
  ContentionLine,
  ContentionPick,
  GameweekSummary,
  SummaryAutoSub,
  SummaryContext,
  SummaryManager,
  SummaryPlayer,
  SummaryPlayerName,
  SummarySquad,
  SummaryStanding,
} from "@pbd/types/gameweekSummary.types"

type SquadLine = {
  entryApiId: number
  name: string
  slug: string
  points: number
  toPlay: number
  projected: number
  playersLeft: SummaryPlayer[]
  autoSubs: SummaryAutoSub[]
  result: GameweekResult
}

type ContentionCandidate<T extends ContentionLine> = {
  line: T
  index: number
  isContender: boolean
}

const BOTTOM_INDEX = 0

const UNKNOWN_PLAYER: SummaryPlayerName = { name: "Unknown", club: null }

const summaryPlayer = (
  elementId: number,
  fixturesLeft: number,
  context: SummaryContext,
): SummaryPlayer => ({
  elementId,
  fixturesLeft,
  ...(context.playerNames.get(elementId) ?? UNKNOWN_PLAYER),
})

const playersLeftIn = (resolved: ResolvedStarter[], context: SummaryContext): SummaryPlayer[] =>
  resolved.flatMap((entry) => {
    if (entry.remainingFixtures > 0) {
      return [summaryPlayer(entry.starter.element, entry.remainingFixtures, context)]
    }
    if (!entry.substitute) return []

    const fixturesLeft = remainingFixturesFor(entry.substitute, context.progress, context.lookups)
    return fixturesLeft > 0 ? [summaryPlayer(entry.substitute.element, fixturesLeft, context)] : []
  })

const autoSubsIn = (resolved: ResolvedStarter[], context: SummaryContext): SummaryAutoSub[] =>
  resolved.flatMap((entry) => {
    if (!entry.substitute) return []

    const fixturesLeft = remainingFixturesFor(entry.substitute, context.progress, context.lookups)
    return [
      {
        outgoing: summaryPlayer(entry.starter.element, 0, context),
        incoming: summaryPlayer(entry.substitute.element, fixturesLeft, context),
        points: context.lookups.pointsByElement.get(entry.substitute.element) ?? 0,
        isPending: fixturesLeft > 0,
      },
    ]
  })

const projectFinish = (
  points: number,
  playersLeft: SummaryPlayer[],
  context: SummaryContext,
): number =>
  Math.round(
    playersLeft.reduce(
      (total, player) =>
        total + (context.pointsPerGame.get(player.elementId) ?? 0) * player.fixturesLeft,
      points,
    ),
  )

const summariseSquad = (squad: SummarySquad, context: SummaryContext): SquadLine => {
  const { progress, lookups } = context
  const resolved = resolveLineup(squad.picks, progress, lookups)
  const points = sumSquadLivePoints(squad.picks, progress, lookups)
  const playersLeft = playersLeftIn(resolved, context)

  return {
    entryApiId: squad.entryApiId,
    name: managerNameForApiId(squad.entryApiId, squad.fullName),
    slug: personSlugForApiId(squad.entryApiId) ?? personSlug(squad.fullName),
    points,
    toPlay: countSquadToPlay(squad.picks, progress, lookups),
    projected: projectFinish(points, playersLeft, context),
    playersLeft,
    autoSubs: autoSubsIn(resolved, context),
    result: toGameweekResult({
      points,
      returns: sumSquadLiveReturns(squad.picks, progress, lookups),
      leaguePoints: squad.leaguePoints,
      tablePosition: squad.tablePosition,
    }),
  }
}

const rankLowestFirst = (lines: SquadLine[]): SquadLine[] =>
  [...lines].sort((first, second) => compareGameweekResults(second.result, first.result))

const worstCaseFor = (line: ContentionLine): number =>
  line.points + line.toPlay * WORST_CASE_POINTS_PER_FIXTURE

const bestCaseFor = (line: ContentionLine): number =>
  line.points + line.toPlay * BEST_CASE_POINTS_PER_FIXTURE

const couldFinishBottom = <T extends ContentionLine>(
  line: T,
  index: number,
  lowestFirst: T[],
): boolean =>
  lowestFirst.every(
    (other, otherIndex) => otherIndex === index || worstCaseFor(line) <= bestCaseFor(other),
  )

const standingFor = <T extends ContentionLine>(
  candidate: ContentionCandidate<T>,
): SummaryStanding => {
  if (candidate.index === BOTTOM_INDEX) return "bottom"
  return candidate.isContender ? "in-it" : "clear"
}

export const selectContenders = <T extends ContentionLine>(lowestFirst: T[]): ContentionPick<T> => {
  const candidates: ContentionCandidate<T>[] = lowestFirst.map((line, index) => ({
    line,
    index,
    isContender: index === BOTTOM_INDEX || couldFinishBottom(line, index, lowestFirst),
  }))

  const contenders = candidates.filter((candidate) => candidate.isContender)
  const shownContenders = contenders.slice(0, MAX_SHOWN_MANAGERS)
  const padding = candidates
    .filter((candidate) => !candidate.isContender)
    .slice(0, Math.max(0, MIN_SHOWN_MANAGERS - shownContenders.length))

  return {
    shown: [...shownContenders, ...padding]
      .sort((first, second) => first.index - second.index)
      .map((candidate) => ({ ...candidate.line, standing: standingFor(candidate) })),
    hiddenContenders: contenders.length - shownContenders.length,
  }
}

const toSummaryManager = (line: SquadLine & { standing: SummaryStanding }): SummaryManager => ({
  entryApiId: line.entryApiId,
  name: line.name,
  slug: line.slug,
  points: line.points,
  toPlay: line.toPlay,
  projected: line.projected,
  standing: line.standing,
  playersLeft: line.playersLeft,
  autoSubs: line.autoSubs,
})

export const summariseLeagueWeek = (
  squads: SummarySquad[],
  context: SummaryContext,
): Pick<GameweekSummary, "managers" | "hiddenContenders"> => {
  const { shown, hiddenContenders } = selectContenders(
    rankLowestFirst(squads.map((squad) => summariseSquad(squad, context))),
  )

  return { managers: shown.map(toSummaryManager), hiddenContenders }
}
