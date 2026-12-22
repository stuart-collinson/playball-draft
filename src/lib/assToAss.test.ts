import { calendarDaysSince, findTableBottom } from "@pbd/lib/assToAss"
import { LEAGUE_IDS } from "@pbd/lib/constants/Fpl"
import type { LeagueDetailsResponse, Standing } from "@pbd/types/fpl.types"
import { describe, expect, it } from "vitest"

const WAN_API_ID = 19446
const ROB_API_ID = 19449
const JAKERS_API_ID = 19448

const GAMEWEEK_ONE_KICK_OFF_DATE = "2026-08-21"

const standing = (league_entry: number, total: number, rank_sort: number): Standing => ({
  event_total: 0,
  last_rank: 0,
  rank: rank_sort,
  rank_sort,
  total,
  league_entry,
})

const premiership = (standings: Standing[]): LeagueDetailsResponse =>
  ({
    league: { id: LEAGUE_IDS.PREMIERSHIP },
    league_entries: [],
    standings,
  }) as unknown as LeagueDetailsResponse

describe("calendarDaysSince", () => {
  it("counts 123 days from gameweek one's kick-off to 22 December", () => {
    const now = new Date("2026-12-22T09:00:00Z")

    const days = calendarDaysSince(GAMEWEEK_ONE_KICK_OFF_DATE, now)

    expect(days).toBe(123)
  })

  it("counts zero on the start date itself", () => {
    const now = new Date("2026-08-21T19:00:00Z")

    const days = calendarDaysSince(GAMEWEEK_ONE_KICK_OFF_DATE, now)

    expect(days).toBe(0)
  })

  it("ticks over at midnight in London rather than midnight UTC", () => {
    const halfPastMidnightInLondon = new Date("2026-08-21T23:30:00Z")

    const days = calendarDaysSince(GAMEWEEK_ONE_KICK_OFF_DATE, halfPastMidnightInLondon)

    expect(days).toBe(1)
  })

  it("keeps whole days across the clocks going back in October", () => {
    const afterClocksGoBack = new Date("2026-10-26T12:00:00Z")

    const days = calendarDaysSince(GAMEWEEK_ONE_KICK_OFF_DATE, afterClocksGoBack)

    expect(days).toBe(66)
  })
})

describe("findTableBottom", () => {
  it("names the entry with the fewest points and how far behind the next place they are", () => {
    const league = premiership([
      standing(JAKERS_API_ID, 819, 1),
      standing(ROB_API_ID, 650, 2),
      standing(WAN_API_ID, 635, 3),
    ])

    const bottom = findTableBottom(league)

    expect(bottom).toEqual({ leagueEntryId: WAN_API_ID, pointsAdrift: 15 })
  })

  it("names someone else once they drop below", () => {
    const league = premiership([
      standing(JAKERS_API_ID, 819, 1),
      standing(WAN_API_ID, 655, 2),
      standing(ROB_API_ID, 650, 3),
    ])

    const bottom = findTableBottom(league)

    expect(bottom).toEqual({ leagueEntryId: ROB_API_ID, pointsAdrift: 5 })
  })

  it("follows the order FPL gives the table when the bottom two are level on points", () => {
    const league = premiership([
      standing(JAKERS_API_ID, 819, 1),
      standing(WAN_API_ID, 650, 2),
      standing(ROB_API_ID, 650, 3),
    ])

    const bottom = findTableBottom(league)

    expect(bottom).toEqual({ leagueEntryId: ROB_API_ID, pointsAdrift: 0 })
  })

  it("finds no bottom when the table has not loaded any standings", () => {
    const league = premiership([])

    const bottom = findTableBottom(league)

    expect(bottom).toBeNull()
  })
})
