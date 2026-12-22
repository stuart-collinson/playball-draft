import { compareLeagueSeasonTotals, toLeagueStandings } from "@pbd/lib/fpl/gameweek/gameweekResult"
import { hours } from "@pbd/lib/time"
import type { LeagueDetailsResponse } from "@pbd/types/fpl.types"

type TableBottom = {
  leagueEntryId: number
  pointsAdrift: number
}

const LEAGUE_TIME_ZONE = "Europe/London"

const MS_PER_DAY = hours(24)

const leagueCalendarFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: LEAGUE_TIME_ZONE,
  year: "numeric",
  month: "numeric",
  day: "numeric",
})

const calendarPart = (
  parts: Intl.DateTimeFormatPart[],
  type: Intl.DateTimeFormatPartTypes,
): number => Number(parts.find((part) => part.type === type)?.value)

const leagueCalendarDayOf = (moment: Date): number => {
  const parts = leagueCalendarFormat.formatToParts(moment)

  return Date.UTC(
    calendarPart(parts, "year"),
    calendarPart(parts, "month") - 1,
    calendarPart(parts, "day"),
  )
}

export const calendarDaysSince = (startDate: string, now: Date): number =>
  (leagueCalendarDayOf(now) - Date.parse(startDate)) / MS_PER_DAY

export const findTableBottom = (league: LeagueDetailsResponse): TableBottom | null => {
  const table = toLeagueStandings(league.league.id, league.standings).toSorted(
    compareLeagueSeasonTotals,
  )
  const bottom = table.at(-1)
  const nextUp = table.at(-2)
  if (!bottom || !nextUp) return null

  return {
    leagueEntryId: bottom.standing.league_entry,
    pointsAdrift: nextUp.standing.total - bottom.standing.total,
  }
}
