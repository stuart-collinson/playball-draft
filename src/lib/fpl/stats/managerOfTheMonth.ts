import { sharedRankOf } from "@pbd/lib/sort"
import type { FplEvent } from "@pbd/types/fpl.types"
import type {
  GameweekMonth,
  ManagerMonthPoints,
  ManagerOfTheMonth,
  MonthStanding,
} from "@pbd/types/managerOfTheMonth.types"

type DatedGameweek = Pick<FplEvent, "id" | "deadline_time">

type NumberedGameweek = Pick<FplEvent, "id">

type TotalsProgress = Pick<ManagerOfTheMonth, "countedEvents" | "provisionalEvents">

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

export const countedEventIds = (
  gameweeks: NumberedGameweek[],
  currentEvent: number | null,
): number[] =>
  currentEvent === null
    ? []
    : gameweeks
        .map((gameweek) => gameweek.id)
        .filter((event) => event < currentEvent)
        .sort((first, second) => first - second)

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

export const liveEventIn = (
  month: GameweekMonth,
  countedEvents: number[],
  currentEvent: number | null,
): number | null =>
  currentEvent !== null &&
  month.events.includes(currentEvent) &&
  !countedEvents.includes(currentEvent)
    ? currentEvent
    : null

const trailsCurrentGameweek = (countedEvents: number[], currentEvent: number | null): boolean =>
  currentEvent !== null && currentEvent > 1 && !countedEvents.includes(currentEvent - 1)

export const totalsNeedRefresh = (
  { countedEvents, provisionalEvents }: TotalsProgress,
  currentEvent: number | null,
): boolean => provisionalEvents.length > 0 || trailsCurrentGameweek(countedEvents, currentEvent)

export const gameweekRangeLabel = (month: GameweekMonth): string => {
  const first = month.events[0]
  const last = month.events.at(-1)
  return first === last ? `GW${first}` : `GW${first}–${last}`
}

export const rankMonth = (
  managers: ManagerMonthPoints[],
  monthKey: string,
  livePoints: Record<number, number>,
): MonthStanding[] => {
  const scored = managers
    .map(({ entryApiId, leagueId, managerName, teamName, pointsByMonth }) => ({
      entryApiId,
      leagueId,
      managerName,
      teamName,
      points: (pointsByMonth[monthKey] ?? 0) + (livePoints[entryApiId] ?? 0),
    }))
    .sort(
      (first, second) =>
        second.points - first.points || first.managerName.localeCompare(second.managerName),
    )
  const rankOf = sharedRankOf(scored, (standing) => standing.points)

  return scored.map((standing) => ({ ...standing, rank: rankOf(standing) }))
}
