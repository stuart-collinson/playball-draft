import {
  buildManagerOfTheMonth,
  gameweekRangeLabel,
  groupGameweeksByMonth,
  keepLastScoredGameweek,
  rankMonth,
  resolveMonth,
  seasonTotalsBefore,
  startedMonths,
  sumPointsByMonth,
  withConfirmedEventTotals,
} from "@pbd/lib/fpl/stats/managerOfTheMonth"
import type { Standing } from "@pbd/types/fpl.types"
import type {
  GameweekMonth,
  ManagerMonthPoints,
  ManagerOfTheMonth,
} from "@pbd/types/managerOfTheMonth.types"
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

describe("buildManagerOfTheMonth", () => {
  const entry = (entryApiId: number, rows: { event: number; points: number }[]) => ({
    entryApiId,
    leagueId: 1,
    managerName: `Manager ${entryApiId}`,
    teamName: "",
    rows,
  })

  it("adds the current gameweek's score to its month on top of the earlier gameweeks", () => {
    const snapshot = buildManagerOfTheMonth({
      currentEvent: 15,
      playingEvent: 15,
      unscoredEvent: null,
      gameweeks: SEASON_DEADLINES,
      entries: [
        entry(1, [
          { event: 13, points: 50 },
          { event: 14, points: 60 },
        ]),
      ],
      currentGameweekPoints: { 1: 25 },
    })

    expect(snapshot.managers[0]?.pointsByMonth["2026-12"]).toBe(135)
    expect(snapshot).toMatchObject({ currentEvent: 15, playingEvent: 15 })
  })

  it("ignores a history row for the current gameweek, so its score is never counted twice", () => {
    const snapshot = buildManagerOfTheMonth({
      currentEvent: 15,
      playingEvent: null,
      unscoredEvent: null,
      gameweeks: SEASON_DEADLINES,
      entries: [
        entry(1, [
          { event: 14, points: 60 },
          { event: 15, points: 40 },
        ]),
      ],
      currentGameweekPoints: { 1: 52 },
    })

    expect(snapshot.managers[0]?.pointsByMonth["2026-12"]).toBe(112)
  })

  it("counts an earlier gameweek from its history row whether or not FPL has finished it", () => {
    const snapshot = buildManagerOfTheMonth({
      currentEvent: 18,
      playingEvent: null,
      unscoredEvent: null,
      gameweeks: SEASON_DEADLINES,
      entries: [
        entry(1, [
          { event: 16, points: 30 },
          { event: 17, points: 45 },
        ]),
      ],
      currentGameweekPoints: {},
    })

    expect(snapshot.managers[0]?.pointsByMonth["2026-12"]).toBe(75)
  })

  it("gives a manager with no current gameweek score zero for it", () => {
    const snapshot = buildManagerOfTheMonth({
      currentEvent: 15,
      playingEvent: 15,
      unscoredEvent: null,
      gameweeks: SEASON_DEADLINES,
      entries: [entry(2, [{ event: 13, points: 50 }])],
      currentGameweekPoints: { 1: 25 },
    })

    expect(snapshot.managers[0]?.pointsByMonth["2026-12"]).toBe(50)
  })

  it("counts history alone before the season has a current gameweek", () => {
    const snapshot = buildManagerOfTheMonth({
      currentEvent: null,
      playingEvent: null,
      unscoredEvent: null,
      gameweeks: SEASON_DEADLINES,
      entries: [entry(1, [])],
      currentGameweekPoints: {},
    })

    expect(snapshot.managers[0]?.pointsByMonth["2026-08"]).toBe(0)
  })
})

describe("seasonTotalsBefore", () => {
  it("takes each manager's running total from the last gameweek before the current one", () => {
    const totals = seasonTotalsBefore(
      [
        {
          entryApiId: 1,
          rows: [
            { event: 14, totalPoints: 718 },
            { event: 13, totalPoints: 648 },
            { event: 15, totalPoints: 760 },
          ],
        },
      ],
      15,
    )

    expect(totals).toEqual({ 1: 718 })
  })

  it("starts a manager with no earlier gameweek on zero", () => {
    const totals = seasonTotalsBefore([{ entryApiId: 1, rows: [] }], 1)

    expect(totals).toEqual({ 1: 0 })
  })
})

describe("withConfirmedEventTotals", () => {
  const standing = (leagueEntry: number, total: number, eventTotal: number): Standing => ({
    event_total: eventTotal,
    last_rank: 0,
    league_entry: leagueEntry,
    rank: 1,
    rank_sort: 1,
    total,
  })

  it("keeps an event total that the season total confirms belongs to the current gameweek", () => {
    const standings = withConfirmedEventTotals([standing(1, 770, 52)], { 1: 718 })

    expect(standings[0]?.event_total).toBe(52)
  })

  it("drops an event total the season total shows is still the previous gameweek's", () => {
    const standings = withConfirmedEventTotals([standing(1, 718, 70)], { 1: 718 })

    expect(standings[0]?.event_total).toBe(0)
  })

  it("trusts the opening gameweek's event total, when there is no earlier running total", () => {
    const standings = withConfirmedEventTotals([standing(1, 45, 45)], {})

    expect(standings[0]?.event_total).toBe(45)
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

describe("gameweekRangeLabel", () => {
  it("shows the first and last gameweek of a month", () => {
    expect(gameweekRangeLabel(SEPTEMBER)).toBe("GW3–5")
  })

  it("shows a single gameweek on its own", () => {
    expect(gameweekRangeLabel({ key: "2027-01", label: "January", events: [19] })).toBe("GW19")
  })
})

describe("keepLastScoredGameweek", () => {
  const snapshot = (currentEvent: number, unscoredEvent: number | null): ManagerOfTheMonth => ({
    currentEvent,
    playingEvent: unscoredEvent === null ? currentEvent : null,
    unscoredEvent,
    months: [],
    managers: [],
  })

  it("keeps the last snapshot when a refresh could not score the gameweek it had scored", () => {
    const previous = snapshot(15, null)

    const kept = keepLastScoredGameweek(previous, snapshot(15, 15))

    expect(kept).toBe(previous)
  })

  it("takes a refresh that scored the gameweek", () => {
    const next = snapshot(15, null)

    const kept = keepLastScoredGameweek(snapshot(15, null), next)

    expect(kept).toBe(next)
  })

  it("takes an unscored refresh once the season has moved on to a new gameweek", () => {
    const next = snapshot(16, 16)

    const kept = keepLastScoredGameweek(snapshot(15, null), next)

    expect(kept).toBe(next)
  })

  it("takes the first snapshot as it is, scored or not", () => {
    const next = snapshot(15, 15)

    const kept = keepLastScoredGameweek(undefined, next)

    expect(kept).toBe(next)
  })
})

describe("rankMonth", () => {
  it("orders managers by their points for the chosen month", () => {
    const managers = [
      manager(1, "Ava", { "2026-08": 90, "2026-09": 150 }),
      manager(2, "Ben", { "2026-08": 120, "2026-09": 110 }),
    ]

    const standings = rankMonth(managers, "2026-08")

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

    const standings = rankMonth(managers, "2026-08")

    expect(standings.map((standing) => [standing.managerName, standing.rank])).toEqual([
      ["Ava", 1],
      ["Cal", 1],
      ["Ben", 3],
    ])
  })
})
