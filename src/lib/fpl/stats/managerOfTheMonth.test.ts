import {
  countedEventIds,
  gameweekRangeLabel,
  groupGameweeksByMonth,
  liveEventIn,
  rankMonth,
  resolveMonth,
  startedMonths,
  sumPointsByMonth,
  trailsCurrentGameweek,
} from "@pbd/lib/fpl/stats/managerOfTheMonth"
import type { GameweekMonth, ManagerMonthPoints } from "@pbd/types/managerOfTheMonth.types"
import { describe, expect, it } from "vitest"

const SEASON_DEADLINES = [
  { id: 1, deadline_time: "2026-08-21T17:30:00Z" },
  { id: 2, deadline_time: "2026-08-28T17:30:00Z" },
  { id: 3, deadline_time: "2026-09-04T17:30:00Z" },
  { id: 4, deadline_time: "2026-09-12T12:30:00Z" },
  { id: 5, deadline_time: "2026-09-18T17:30:00Z" },
  { id: 6, deadline_time: "2026-10-10T10:00:00Z" },
  { id: 7, deadline_time: "2026-10-17T10:00:00Z" },
  { id: 8, deadline_time: "2026-10-23T17:30:00Z" },
  { id: 9, deadline_time: "2026-10-31T11:00:00Z" },
  { id: 10, deadline_time: "2026-11-06T18:30:00Z" },
  { id: 11, deadline_time: "2026-11-21T11:00:00Z" },
  { id: 12, deadline_time: "2026-11-27T18:30:00Z" },
  { id: 13, deadline_time: "2026-12-01T18:30:00Z" },
  { id: 14, deadline_time: "2026-12-05T11:00:00Z" },
  { id: 15, deadline_time: "2026-12-12T13:30:00Z" },
  { id: 16, deadline_time: "2026-12-19T11:00:00Z" },
  { id: 17, deadline_time: "2026-12-26T11:00:00Z" },
  { id: 18, deadline_time: "2026-12-29T18:00:00Z" },
  { id: 19, deadline_time: "2027-01-01T18:30:00Z" },
]

const AUGUST: GameweekMonth = { key: "2026-08", label: "August", events: [1, 2] }
const SEPTEMBER: GameweekMonth = { key: "2026-09", label: "September", events: [3, 4, 5] }
const DECEMBER: GameweekMonth = { key: "2026-12", label: "December", events: [13, 14, 15] }

const manager = (
  entryApiId: number,
  managerName: string,
  pointsByMonth: Record<string, number>,
): ManagerMonthPoints => ({
  entryApiId,
  leagueId: 1,
  managerName,
  teamName: `${managerName} FC`,
  pointsByMonth,
})

describe("groupGameweeksByMonth", () => {
  it("puts each gameweek in the month of its deadline, matching FPL's own monthly phases", () => {
    const months = groupGameweeksByMonth(SEASON_DEADLINES)

    expect(months.map((month) => [month.label, month.events])).toEqual([
      ["August", [1, 2]],
      ["September", [3, 4, 5]],
      ["October", [6, 7, 8, 9]],
      ["November", [10, 11, 12]],
      ["December", [13, 14, 15, 16, 17, 18]],
      ["January", [19]],
    ])
  })

  it("keys each month by year so the same month in different seasons never collides", () => {
    const months = groupGameweeksByMonth(SEASON_DEADLINES)

    expect(months.map((month) => month.key)).toEqual([
      "2026-08",
      "2026-09",
      "2026-10",
      "2026-11",
      "2026-12",
      "2027-01",
    ])
  })

  it("reads a late-night summer deadline in UK time, where it has already rolled into the next month", () => {
    const months = groupGameweeksByMonth([
      { id: 1, deadline_time: "2026-08-24T17:30:00Z" },
      { id: 2, deadline_time: "2026-08-31T23:30:00Z" },
    ])

    expect(months.map((month) => [month.label, month.events])).toEqual([
      ["August", [1]],
      ["September", [2]],
    ])
  })

  it("orders gameweeks by id even when the source list arrives shuffled", () => {
    const months = groupGameweeksByMonth([...SEASON_DEADLINES].reverse())

    expect(months[0]).toEqual(AUGUST)
  })
})

describe("countedEventIds", () => {
  it("counts a gameweek before the current one even while FPL has not marked it finished", () => {
    const gameweeks = [
      { id: 16, finished: true },
      { id: 17, finished: false },
      { id: 18, finished: false },
    ]

    const counted = countedEventIds(gameweeks, 18)

    expect(counted).toEqual([16, 17])
  })

  it("counts the current gameweek only once FPL marks it finished", () => {
    const gameweeks = [
      { id: 14, finished: true },
      { id: 15, finished: false },
    ]

    expect(countedEventIds(gameweeks, 15)).toEqual([14])
    expect(countedEventIds([...gameweeks.slice(0, 1), { id: 15, finished: true }], 15)).toEqual([
      14, 15,
    ])
  })

  it("counts only finished gameweeks when there is no current gameweek", () => {
    const counted = countedEventIds(
      [
        { id: 2, finished: false },
        { id: 1, finished: true },
      ],
      null,
    )

    expect(counted).toEqual([1])
  })
})

describe("sumPointsByMonth", () => {
  it("adds up only the gameweeks that belong to each month", () => {
    const rows = [
      { event: 1, points: 40 },
      { event: 2, points: 55 },
      { event: 3, points: 61 },
    ]

    const totals = sumPointsByMonth(rows, [AUGUST, SEPTEMBER])

    expect(totals).toEqual({ "2026-08": 95, "2026-09": 61 })
  })

  it("gives a month nobody has played yet a total of zero", () => {
    const totals = sumPointsByMonth([], [AUGUST])

    expect(totals).toEqual({ "2026-08": 0 })
  })
})

describe("startedMonths", () => {
  it("keeps only months whose first gameweek deadline has passed", () => {
    const started = startedMonths([AUGUST, SEPTEMBER, DECEMBER], 3)

    expect(started).toEqual([AUGUST, SEPTEMBER])
  })

  it("returns no months before the season has a current gameweek", () => {
    const started = startedMonths([AUGUST, SEPTEMBER], null)

    expect(started).toEqual([])
  })
})

describe("resolveMonth", () => {
  it("picks the month asked for in the URL", () => {
    const month = resolveMonth([AUGUST, SEPTEMBER], "2026-08")

    expect(month).toEqual(AUGUST)
  })

  it("falls back to the latest started month when the URL asks for nothing or an unknown month", () => {
    const months = [AUGUST, SEPTEMBER]

    expect(resolveMonth(months, null)).toEqual(SEPTEMBER)
    expect(resolveMonth(months, "2031-02")).toEqual(SEPTEMBER)
  })

  it("returns nothing when no month has started", () => {
    const month = resolveMonth([], null)

    expect(month).toBeUndefined()
  })
})

describe("liveEventIn", () => {
  it("returns the current gameweek when it sits in the month and is not counted in the totals yet", () => {
    const liveEvent = liveEventIn(DECEMBER, [13, 14], 15)

    expect(liveEvent).toBe(15)
  })

  it("returns nothing once the totals count the current gameweek, so its points are not added twice", () => {
    const liveEvent = liveEventIn(DECEMBER, [13, 14, 15], 15)

    expect(liveEvent).toBeNull()
  })

  it("returns nothing for a month that does not contain the current gameweek", () => {
    const liveEvent = liveEventIn(SEPTEMBER, [1, 2, 3, 4, 5], 15)

    expect(liveEvent).toBeNull()
  })
})

describe("trailsCurrentGameweek", () => {
  it("flags totals that still leave out the gameweek before the current one", () => {
    const trailing = trailsCurrentGameweek([13, 14], 16)

    expect(trailing).toBe(true)
  })

  it("is satisfied once every gameweek before the current one is counted", () => {
    const trailing = trailsCurrentGameweek([13, 14, 15], 16)

    expect(trailing).toBe(false)
  })

  it("is satisfied while the current gameweek itself is still being played", () => {
    const trailing = trailsCurrentGameweek([13, 14], 15)

    expect(trailing).toBe(false)
  })

  it("never flags the opening gameweek or a season with no current gameweek", () => {
    expect(trailsCurrentGameweek([], 1)).toBe(false)
    expect(trailsCurrentGameweek([], null)).toBe(false)
  })
})

describe("gameweekRangeLabel", () => {
  it("shows the first and last gameweek of a month", () => {
    expect(gameweekRangeLabel(SEPTEMBER)).toBe("GW3–5")
  })

  it("shows a single gameweek on its own", () => {
    expect(gameweekRangeLabel({ key: "2027-01", label: "January", events: [19] })).toBe("GW19")
  })
})

describe("rankMonth", () => {
  it("orders managers by their points for the chosen month", () => {
    const managers = [
      manager(1, "Ava", { "2026-08": 90, "2026-09": 150 }),
      manager(2, "Ben", { "2026-08": 120, "2026-09": 110 }),
    ]

    const standings = rankMonth(managers, "2026-08", {})

    expect(
      standings.map((standing) => [standing.managerName, standing.rank, standing.points]),
    ).toEqual([
      ["Ben", 1, 120],
      ["Ava", 2, 90],
    ])
  })

  it("lets managers level on points share a position", () => {
    const managers = [
      manager(1, "Cal", { "2026-08": 100 }),
      manager(2, "Ava", { "2026-08": 100 }),
      manager(3, "Ben", { "2026-08": 80 }),
    ]

    const standings = rankMonth(managers, "2026-08", {})

    expect(standings.map((standing) => [standing.managerName, standing.rank])).toEqual([
      ["Ava", 1],
      ["Cal", 1],
      ["Ben", 3],
    ])
  })

  it("adds live gameweek points on top of the finished gameweeks", () => {
    const managers = [manager(1, "Ava", { "2026-12": 100 }), manager(2, "Ben", { "2026-12": 110 })]

    const standings = rankMonth(managers, "2026-12", { 1: 25, 2: 4 })

    expect(standings.map((standing) => [standing.managerName, standing.points])).toEqual([
      ["Ava", 125],
      ["Ben", 114],
    ])
  })
})
