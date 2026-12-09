import { sharedRankOf } from "@pbd/lib/sort"
import type { FplEvent, Standing } from "@pbd/types/fpl.types"
import type {
  GameweekMonth,
  ManagerMonthPoints,
  ManagerOfTheMonth,
  MonthStanding,
  MonthWinners,
  PodiumStep,
} from "@pbd/types/managerOfTheMonth.types"
import type { SeasonEntryMeta } from "@pbd/types/seasonScores.types"

type DatedGameweek = Pick<FplEvent, "id" | "deadline_time">

type FinishableGameweek = Pick<FplEvent, "id" | "finished">

type SeasonEntryRows = SeasonEntryMeta & { rows: ScoredGameweek[] }

type ManagerOfTheMonthInput = {
  currentEvent: number | null
  playingEvent: number | null
  unscoredEvent: number | null
  lastSettledEvent: number | null
  gameweeks: DatedGameweek[]
  entries: SeasonEntryRows[]
  currentGameweekPoints: Record<number, number>
}

type ScoredGameweek = { event: number; points: number }

const SEASON_TIME_ZONE = "Europe/London"

const deadlineMonthFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: SEASON_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
})

const monthNameFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: SEASON_TIME_ZONE,
  month: "long",
})

const partValue = (parts: Intl.DateTimeFormatPart[], type: Intl.DateTimeFormatPartTypes): string =>
  parts.find((part) => part.type === type)?.value ?? ""

const monthKeyOf = (deadline: Date): string => {
  const parts = deadlineMonthFormat.formatToParts(deadline)
  return `${partValue(parts, "year")}-${partValue(parts, "month")}`
}

export const groupGameweeksByMonth = (gameweeks: DatedGameweek[]): GameweekMonth[] => {
  const dated = [...gameweeks]
    .sort((first, second) => first.id - second.id)
    .map((gameweek) => {
      const deadline = new Date(gameweek.deadline_time)
      return { id: gameweek.id, key: monthKeyOf(deadline), label: monthNameFormat.format(deadline) }
    })

  return [...new Set(dated.map((gameweek) => gameweek.key))].flatMap((key) => {
    const inMonth = dated.filter((gameweek) => gameweek.key === key)
    const opener = inMonth[0]
    return opener
      ? [{ key, label: opener.label, events: inMonth.map((gameweek) => gameweek.id) }]
      : []
  })
}

export const sumPointsByMonth = (
  rows: ScoredGameweek[],
  months: GameweekMonth[],
): Record<string, number> =>
  Object.fromEntries(
    months.map((month) => [
      month.key,
      rows
        .filter((row) => month.events.includes(row.event))
        .reduce((total, row) => total + row.points, 0),
    ]),
  )

export const startedMonths = (
  months: GameweekMonth[],
  currentEvent: number | null,
): GameweekMonth[] =>
  currentEvent === null
    ? []
    : months.filter((month) => month.events.some((event) => event <= currentEvent))

export const resolveMonth = (
  months: GameweekMonth[],
  requestedKey: string | null,
): GameweekMonth | undefined => months.find((month) => month.key === requestedKey) ?? months.at(-1)

export const gameweekRangeLabel = (month: GameweekMonth): string => {
  const first = month.events[0]
  const last = month.events.at(-1)
  return first === last ? `GW${first}` : `GW${first}–${last}`
}

type RunningTotalRow = { event: number; totalPoints: number }

type EntryRunningTotals = { entryApiId: number; rows: RunningTotalRow[] }

const NO_EARLIER_GAMEWEEK: RunningTotalRow = { event: 0, totalPoints: 0 }

export const seasonTotalsBefore = (
  entries: EntryRunningTotals[],
  currentEvent: number,
): Record<number, number> =>
  Object.fromEntries(
    entries.map((entry) => [
      entry.entryApiId,
      entry.rows
        .filter((row) => row.event < currentEvent)
        .reduce((latest, row) => (row.event > latest.event ? row : latest), NO_EARLIER_GAMEWEEK)
        .totalPoints,
    ]),
  )

export const confirmedEventTotals = (
  standings: Standing[],
  totalsBefore: Record<number, number>,
): Map<number, number> =>
  new Map(
    standings
      .filter(
        (standing) =>
          standing.total - (totalsBefore[standing.league_entry] ?? 0) === standing.event_total,
      )
      .map((standing) => [standing.league_entry, standing.event_total]),
  )

const scoredThroughCurrentGameweek = (
  rows: ScoredGameweek[],
  currentEvent: number | null,
  currentPoints: number,
): ScoredGameweek[] =>
  currentEvent === null
    ? rows
    : [
        ...rows.filter((row) => row.event < currentEvent),
        { event: currentEvent, points: currentPoints },
      ]

export const buildManagerOfTheMonth = ({
  currentEvent,
  playingEvent,
  unscoredEvent,
  lastSettledEvent,
  gameweeks,
  entries,
  currentGameweekPoints,
}: ManagerOfTheMonthInput): ManagerOfTheMonth => {
  const months = groupGameweeksByMonth(gameweeks)

  return {
    currentEvent,
    playingEvent,
    unscoredEvent,
    lastSettledEvent,
    months,
    managers: entries.map(({ entryApiId, leagueId, managerName, teamName, rows }) => ({
      entryApiId,
      leagueId,
      managerName,
      teamName,
      pointsByMonth: sumPointsByMonth(
        scoredThroughCurrentGameweek(rows, currentEvent, currentGameweekPoints[entryApiId] ?? 0),
        months,
      ),
    })),
  }
}

export const keepLastScoredGameweek = (
  previous: ManagerOfTheMonth | undefined,
  next: ManagerOfTheMonth,
): ManagerOfTheMonth =>
  previous?.unscoredEvent === null &&
  next.unscoredEvent !== null &&
  previous.currentEvent === next.unscoredEvent
    ? previous
    : next

export const rankMonth = (managers: ManagerMonthPoints[], monthKey: string): MonthStanding[] => {
  const scored = managers
    .map(({ entryApiId, leagueId, managerName, teamName, pointsByMonth }) => ({
      entryApiId,
      leagueId,
      managerName,
      teamName,
      points: pointsByMonth[monthKey] ?? 0,
    }))
    .sort(
      (first, second) =>
        second.points - first.points || first.managerName.localeCompare(second.managerName),
    )
  const rankOf = sharedRankOf(scored, (standing) => standing.points)

  return scored.map((standing) => ({ ...standing, rank: rankOf(standing) }))
}

const PODIUM_STEPS = 3

const MONTH_ABBREVIATION_LENGTH = 3

const NAMED_IN_FULL = 3

export const podiumOf = (standings: MonthStanding[]): PodiumStep[] =>
  [...new Set(standings.map((standing) => standing.rank))].slice(0, PODIUM_STEPS).map((rank) => {
    const managers = standings.filter((standing) => standing.rank === rank)
    return { rank, points: managers[0]?.points ?? 0, managers }
  })

export const lastSettledEventOf = (
  gameweeks: FinishableGameweek[],
  currentEvent: number | null,
  isCurrentSettled: boolean,
): number | null => {
  if (currentEvent === null) return null

  const isSettled = (gameweek: FinishableGameweek): boolean =>
    gameweek.id < currentEvent
      ? gameweek.finished
      : gameweek.id === currentEvent && isCurrentSettled
  const ordered = [...gameweeks].sort((first, second) => first.id - second.id)
  const firstUnsettled = ordered.findIndex((gameweek) => !isSettled(gameweek))
  const settledRun = firstUnsettled === -1 ? ordered : ordered.slice(0, firstUnsettled)

  return settledRun.at(-1)?.id ?? null
}

export const isMonthCrowned = (month: GameweekMonth, lastSettledEvent: number | null): boolean =>
  lastSettledEvent !== null && month.events.every((event) => event <= lastSettledEvent)

export const leadOverNextStep = (podium: PodiumStep[]): number | null => {
  const [leaders, chasers] = podium
  return leaders && chasers ? leaders.points - chasers.points : null
}

export const rollOfHonour = (
  months: GameweekMonth[],
  managers: ManagerMonthPoints[],
  lastSettledEvent: number | null,
): MonthWinners[] =>
  months
    .filter((month) => isMonthCrowned(month, lastSettledEvent))
    .flatMap((month) => {
      const [leaders] = podiumOf(rankMonth(managers, month.key))
      return leaders && leaders.points > 0
        ? [{ month, points: leaders.points, winners: leaders.managers }]
        : []
    })

export const monthAbbreviation = (month: GameweekMonth): string =>
  month.label.slice(0, MONTH_ABBREVIATION_LENGTH)

export const jointNamesLabel = (names: string[]): string => {
  if (names.length <= 1) return names.join("")
  if (names.length > NAMED_IN_FULL)
    return `${names.slice(0, NAMED_IN_FULL - 1).join(", ")} & ${names.length - NAMED_IN_FULL + 1} more`
  return `${names.slice(0, -1).join(", ")} & ${names.at(-1)}`
}
