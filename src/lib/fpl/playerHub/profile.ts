import { availabilityFlag } from "@pbd/lib/fpl/lineup"
import type {
  ElementSummaryFixture,
  ElementSummaryHistoryEntry,
  FplElement,
} from "@pbd/types/fpl.types"
import type {
  PlayerAvailability,
  PlayerFixture,
  PlayerFormGameweek,
  PlayerSeasonStats,
} from "@pbd/types/playerHub.types"

type ScheduledFixture = ElementSummaryFixture & { event: number }

const parseDecimal = (value: string): number => Number.parseFloat(value) || 0

export const groupHistoryByGameweek = (
  history: ElementSummaryHistoryEntry[],
  clubByTeamId: Map<number, string>,
): PlayerFormGameweek[] => {
  const gameweeks = new Map<number, PlayerFormGameweek>()

  for (const match of history) {
    const opponent = clubByTeamId.get(match.opponent_team) ?? ""
    const played = gameweeks.get(match.event)
    gameweeks.set(match.event, {
      event: match.event,
      points: (played?.points ?? 0) + match.total_points,
      opponents: [...(played?.opponents ?? []), opponent],
    })
  }

  return [...gameweeks.values()].sort((first, second) => first.event - second.event)
}

export const countAppearances = (history: ElementSummaryHistoryEntry[]): number =>
  history.filter((match) => match.minutes > 0).length

const isUpcoming = (fixture: ElementSummaryFixture): fixture is ScheduledFixture =>
  fixture.event !== null && !fixture.started && !fixture.finished

export const buildUpcomingFixtures = (
  fixtures: ElementSummaryFixture[],
  clubByTeamId: Map<number, string>,
  count: number,
): PlayerFixture[] =>
  fixtures
    .filter(isUpcoming)
    .sort((first, second) => first.event - second.event)
    .slice(0, count)
    .map((fixture) => ({
      event: fixture.event,
      opponent: clubByTeamId.get(fixture.is_home ? fixture.team_a : fixture.team_h) ?? "",
      isHome: fixture.is_home,
      difficulty: fixture.difficulty,
    }))

export const availabilityOf = (element: FplElement): PlayerAvailability | null => {
  const flag = availabilityFlag(element)
  return flag ? { flag, news: element.news } : null
}

export const buildSeasonStats = (
  element: FplElement,
  appearances: number | null,
): PlayerSeasonStats => ({
  totalPoints: element.total_points,
  appearances,
  starts: element.starts,
  minutes: element.minutes,
  goals: element.goals_scored,
  assists: element.assists,
  expectedGoals: parseDecimal(element.expected_goals),
  expectedAssists: parseDecimal(element.expected_assists),
  expectedGoalInvolvements: parseDecimal(element.expected_goal_involvements),
  bonus: element.bonus,
  cleanSheets: element.clean_sheets,
  goalsConceded: element.goals_conceded,
  saves: element.saves,
  penaltiesSaved: element.penalties_saved,
  yellowCards: element.yellow_cards,
  redCards: element.red_cards,
  defensiveContribution: element.defensive_contribution,
  pointsPerGame: parseDecimal(element.points_per_game),
  form: parseDecimal(element.form),
})
