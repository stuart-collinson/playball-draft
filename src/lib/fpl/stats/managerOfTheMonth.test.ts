import {
  buildManagerOfTheMonth,
  confirmedEventTotals,
  gameweekRangeLabel,
  groupGameweeksByMonth,
  isMonthCrowned,
  jointNamesLabel,
  keepLastScoredGameweek,
  lastSettledEventOf,
  leadOverNextStep,
  monthAbbreviation,
  podiumOf,
  rankMonth,
  resolveMonth,
  rollOfHonour,
  seasonTotalsBefore,
  startedMonths,
  sumPointsByMonth,
} from "@pbd/lib/fpl/stats/managerOfTheMonth"
import type { Standing } from "@pbd/types/fpl.types"
import type {
  GameweekMonth,
  ManagerMonthPoints,
  ManagerOfTheMonth,
  MonthStanding,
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
      lastSettledEvent: null,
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
      lastSettledEvent: null,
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
      lastSettledEvent: null,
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
      lastSettledEvent: null,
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
      lastSettledEvent: null,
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

describe("confirmedEventTotals", () => {
  const standing = (leagueEntry: number, total: number, eventTotal: number): Standing => ({
    event_total: eventTotal,
    last_rank: 0,
    league_entry: leagueEntry,
    rank: 1,
    rank_sort: 1,
    total,
  })

  it("keeps an event total that the season total confirms belongs to the current gameweek", () => {
    const totals = confirmedEventTotals([standing(1, 770, 52)], { 1: 718 })

    expect(totals.get(1)).toBe(52)
  })

  it("leaves out an event total the season total shows is still the previous gameweek's", () => {
    const totals = confirmedEventTotals([standing(1, 718, 70)], { 1: 718 })

    expect(totals.has(1)).toBe(false)
  })

  it("keeps a confirmed score of zero or below apart from a missing one", () => {
    const totals = confirmedEventTotals([standing(1, 718, 0), standing(2, 596, -2)], {
      1: 718,
      2: 598,
    })

    expect([totals.get(1), totals.get(2)]).toEqual([0, -2])
  })

  it("trusts the opening gameweek's event total, when there is no earlier running total", () => {
    const totals = confirmedEventTotals([standing(1, 45, 45)], {})

    expect(totals.get(1)).toBe(45)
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
    lastSettledEvent: null,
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

const standingOf = (managerName: string, rank: number, points: number): MonthStanding => ({
  entryApiId: points * 100 + managerName.length,
  leagueId: 4683,
  managerName,
  teamName: "",
  rank,
  points,
})

const monthOf = (key: string, label: string, events: number[]): GameweekMonth => ({
  key,
  label,
  events,
})

describe("podiumOf", () => {
  it("puts each of the top three positions on its own step", () => {
    const podium = podiumOf([
      standingOf("Jakers", 1, 120),
      standingOf("Pete", 2, 95),
      standingOf("Stu", 3, 90),
      standingOf("Lou", 4, 83),
    ])

    expect(podium.map((step) => [step.rank, step.points, step.managers.length])).toEqual([
      [1, 120, 1],
      [2, 95, 1],
      [3, 90, 1],
    ])
  })

  it("shares a step between managers level on points, as the table shares their position", () => {
    const podium = podiumOf([
      standingOf("Jakers", 1, 120),
      standingOf("Pete", 1, 120),
      standingOf("Stu", 3, 90),
      standingOf("Lou", 4, 83),
      standingOf("Nib", 5, 81),
    ])

    expect(podium.map((step) => step.managers.map((manager) => manager.managerName))).toEqual([
      ["Jakers", "Pete"],
      ["Stu"],
      ["Lou"],
    ])
  })

  it("builds only the steps there are managers for", () => {
    const podium = podiumOf([standingOf("Jakers", 1, 120)])

    expect(podium).toHaveLength(1)
  })
})

describe("lastSettledEventOf", () => {
  const gameweeks = (finished: Record<number, boolean>) =>
    Object.entries(finished).map(([id, isFinished]) => ({ id: Number(id), finished: isFinished }))

  it("runs through the current gameweek once it is settled and everything before it finished", () => {
    const lastSettled = lastSettledEventOf(gameweeks({ 13: true, 14: true, 15: false }), 15, true)

    expect(lastSettled).toBe(15)
  })

  it("stops before the current gameweek while it is still being played", () => {
    const lastSettled = lastSettledEventOf(gameweeks({ 13: true, 14: true, 15: false }), 15, false)

    expect(lastSettled).toBe(14)
  })

  it("stops before an earlier gameweek FPL has not finished, even once the next one is current", () => {
    const lastSettled = lastSettledEventOf(gameweeks({ 13: true, 14: false, 15: false }), 15, false)

    expect(lastSettled).toBe(13)
  })

  it("never counts a gameweek after the current one", () => {
    const lastSettled = lastSettledEventOf(gameweeks({ 14: true, 15: true, 16: true }), 15, true)

    expect(lastSettled).toBe(15)
  })

  it("settles nothing before the season has a current gameweek", () => {
    expect(lastSettledEventOf(gameweeks({ 1: false }), null, false)).toBeNull()
  })
})

describe("isMonthCrowned", () => {
  const december = monthOf("2026-12", "December", [13, 14, 15])

  it("crowns a month once every gameweek in it is settled", () => {
    expect(isMonthCrowned(december, 15)).toBe(true)
  })

  it("does not crown a month while one of its gameweeks is still to settle", () => {
    expect(isMonthCrowned(december, 14)).toBe(false)
  })

  it("crowns nothing before any gameweek has settled", () => {
    expect(isMonthCrowned(december, null)).toBe(false)
  })
})

describe("leadOverNextStep", () => {
  it("measures the leaders' lead over the next step down", () => {
    const lead = leadOverNextStep(
      podiumOf([standingOf("Jakers", 1, 120), standingOf("Pete", 2, 95)]),
    )

    expect(lead).toBe(25)
  })

  it("has no lead to show when nobody is below the leaders", () => {
    const lead = leadOverNextStep(podiumOf([standingOf("Jakers", 1, 120)]))

    expect(lead).toBeNull()
  })
})

describe("rollOfHonour", () => {
  const november = monthOf("2026-11", "November", [10, 11, 12])
  const december = monthOf("2026-12", "December", [13, 14, 15])
  const managerWith = (managerName: string, pointsByMonth: Record<string, number>) => ({
    entryApiId: managerName.length,
    leagueId: 4683,
    managerName,
    teamName: "",
    pointsByMonth,
  })

  it("names the winners of every crowned month, leaving out the month still being played", () => {
    const honours = rollOfHonour(
      [november, december],
      [
        managerWith("Jakers", { "2026-11": 180, "2026-12": 120 }),
        managerWith("Pete", { "2026-11": 210, "2026-12": 95 }),
      ],
      14,
    )

    expect(
      honours.map((honour) => [
        honour.month.key,
        honour.points,
        honour.winners.map((winner) => winner.managerName),
      ]),
    ).toEqual([["2026-11", 210, ["Pete"]]])
  })

  it("names every manager level on top as joint winners", () => {
    const honours = rollOfHonour(
      [november],
      [managerWith("Jakers", { "2026-11": 200 }), managerWith("Pete", { "2026-11": 200 })],
      12,
    )

    expect(honours[0]?.winners.map((winner) => winner.managerName)).toEqual(["Jakers", "Pete"])
  })

  it("names nobody for a month in which nobody scored", () => {
    const honours = rollOfHonour([november], [managerWith("Jakers", {})], 12)

    expect(honours).toEqual([])
  })
})

describe("monthAbbreviation", () => {
  it("shortens a month to its first three letters", () => {
    expect(monthAbbreviation(monthOf("2026-09", "September", [5]))).toBe("Sep")
  })
})

describe("jointNamesLabel", () => {
  it("names one manager on their own", () => {
    expect(jointNamesLabel(["Jakers"])).toBe("Jakers")
  })

  it("joins two or three managers with an ampersand", () => {
    expect(jointNamesLabel(["Jakers", "Pete", "Stu"])).toBe("Jakers, Pete & Stu")
  })

  it("counts the rest once more than three are level", () => {
    expect(jointNamesLabel(["Jakers", "Pete", "Stu", "Lou", "Nib"])).toBe("Jakers, Pete & 3 more")
  })
})
