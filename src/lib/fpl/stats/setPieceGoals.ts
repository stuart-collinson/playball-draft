import { settleBy } from "@pbd/lib/async"
import type {
  MatchCoverage,
  MatchPlayer,
  MatchPlayerLookup,
  ScoringFixture,
  SeasonSetPieceGoals,
  SetPieceGoals,
} from "@pbd/types/setPieces.types"

type SetPieceWeek = { starterGoals: number; scoringFixtures: ScoringFixture[] }

type LookupLimits = { giveUpAt: number; isRefusal: (error: unknown) => boolean }

export const NO_SET_PIECE_GOALS: SetPieceGoals = { penaltyGoals: 0, freeKickGoals: 0 }

export const toMatchPlayer = ({
  matchCode,
  playerCode,
  kickoffTime,
}: ScoringFixture): MatchPlayer | null =>
  matchCode === null || playerCode === null ? null : { matchCode, playerCode, kickoffTime }

export const lookUpSetPieceGoals = (
  fetchGoals: (matchPlayer: MatchPlayer) => Promise<SetPieceGoals>,
  { giveUpAt, isRefusal }: LookupLimits,
) => {
  let refused = false
  return async (matchPlayer: MatchPlayer): Promise<MatchPlayerLookup> => {
    const remainingMs = giveUpAt - Date.now()
    if (refused || remainingMs <= 0) return { matchPlayer, goals: null }
    try {
      return { matchPlayer, goals: await settleBy(fetchGoals(matchPlayer), remainingMs, null) }
    } catch (error) {
      if (isRefusal(error)) refused = true
      return { matchPlayer, goals: null }
    }
  }
}

const failedLookups = (lookups: MatchPlayerLookup[]): MatchPlayerLookup[] =>
  lookups.filter((lookup) => lookup.goals === null)

export const matchPlayerKey = ({ matchCode, playerCode }: MatchPlayer): string =>
  `${matchCode}-${playerCode}`

const matchKeyOf = ({ matchCode, fixture }: ScoringFixture): string =>
  matchCode === null ? `fixture-${fixture}` : `match-${matchCode}`

export const matchCoverage = (
  scoringFixtures: ScoringFixture[],
  lookups: MatchPlayerLookup[],
): MatchCoverage => {
  const failedKeys = new Set(
    failedLookups(lookups).map((lookup) => matchPlayerKey(lookup.matchPlayer)),
  )
  const unavailable = scoringFixtures.filter((scoringFixture) => {
    const matchPlayer = toMatchPlayer(scoringFixture)
    return matchPlayer === null || failedKeys.has(matchPlayerKey(matchPlayer))
  })

  return {
    unavailableMatches: new Set(unavailable.map(matchKeyOf)).size,
    scoringMatches: new Set(scoringFixtures.map(matchKeyOf)).size,
  }
}

export const uniqueMatchPlayers = (matchPlayers: MatchPlayer[]): MatchPlayer[] => [
  ...new Map(
    matchPlayers.map((matchPlayer) => [matchPlayerKey(matchPlayer), matchPlayer]),
  ).values(),
]

const creditedOnly = (setPieces: SetPieceGoals, creditedGoals: number): SetPieceGoals => {
  const penaltyGoals = Math.min(setPieces.penaltyGoals, creditedGoals)
  return {
    penaltyGoals,
    freeKickGoals: Math.min(setPieces.freeKickGoals, creditedGoals - penaltyGoals),
  }
}

export const sumSetPieceGoals = (
  weeks: SetPieceWeek[],
  goalsIn: (scoringFixture: ScoringFixture) => SetPieceGoals,
): SeasonSetPieceGoals => {
  const fixtureGoals = weeks.flatMap((week) =>
    week.scoringFixtures.map((scoringFixture) =>
      creditedOnly(goalsIn(scoringFixture), scoringFixture.goals),
    ),
  )

  return {
    goals: weeks.reduce((sum, week) => sum + week.starterGoals, 0),
    penaltyGoals: fixtureGoals.reduce((sum, goals) => sum + goals.penaltyGoals, 0),
    freeKickGoals: fixtureGoals.reduce((sum, goals) => sum + goals.freeKickGoals, 0),
  }
}
