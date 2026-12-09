import type {
  MatchPlayer,
  MatchPlayerLookup,
  ScoringFixture,
  SeasonSetPieceGoals,
  SetPieceGoals,
} from "@pbd/types/setPieces.types"

type SetPieceWeek = { starterGoals: number; scoringFixtures: ScoringFixture[] }

export const NO_SET_PIECE_GOALS: SetPieceGoals = { penaltyGoals: 0, freeKickGoals: 0 }

export const toMatchPlayer = ({
  matchCode,
  playerCode,
  kickoffTime,
}: ScoringFixture): MatchPlayer | null =>
  matchCode === null || playerCode === null ? null : { matchCode, playerCode, kickoffTime }

export const lookUpSetPieceGoals =
  (fetchGoals: (matchPlayer: MatchPlayer) => Promise<SetPieceGoals>, giveUpAt: number) =>
  async (matchPlayer: MatchPlayer): Promise<MatchPlayerLookup> => {
    if (Date.now() >= giveUpAt) return { matchPlayer, goals: null }
    try {
      return { matchPlayer, goals: await fetchGoals(matchPlayer) }
    } catch {
      return { matchPlayer, goals: null }
    }
  }

const failedLookups = (lookups: MatchPlayerLookup[]): MatchPlayerLookup[] =>
  lookups.filter((lookup) => lookup.goals === null)

export const nothingLoaded = (lookups: MatchPlayerLookup[]): boolean =>
  lookups.length > 0 && failedLookups(lookups).length === lookups.length

export const unavailableMatchCount = (lookups: MatchPlayerLookup[]): number =>
  new Set(failedLookups(lookups).map((lookup) => lookup.matchPlayer.matchCode)).size

export const matchPlayerKey = ({ matchCode, playerCode }: MatchPlayer): string =>
  `${matchCode}-${playerCode}`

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
