import type * as LivePoints from "@pbd/lib/fpl/gameweek/livePoints"
import { fetchManagerOfTheMonth } from "@pbd/server/fpl/managerOfTheMonth"
import type { SeasonEntry } from "@pbd/server/fpl/seasonScores"
import type {
  BootstrapStaticResponse,
  EventLiveFixture,
  FplGame,
  LeagueDetailsResponse,
} from "@pbd/types/fpl.types"
import type { EventSquads } from "@pbd/types/liveSquads.types"
import { beforeEach, describe, expect, it, vi } from "vitest"

const {
  fetchFpl,
  fetchBootstrapStatic,
  fetchSeasonEntriesForEveryGameweek,
  fetchEventSquads,
  sumSquadLivePoints,
} = vi.hoisted(() => ({
  fetchFpl: vi.fn<() => Promise<FplGame>>(),
  fetchBootstrapStatic: vi.fn<() => Promise<BootstrapStaticResponse>>(),
  fetchSeasonEntriesForEveryGameweek: vi.fn<() => Promise<SeasonEntry[]>>(),
  fetchEventSquads: vi.fn<(leagueIds: number[], event: number) => Promise<EventSquads>>(),
  sumSquadLivePoints: vi.fn<() => number>(),
}))

vi.mock("@pbd/server/fpl/client", () => ({ fetchFpl, SERVER_TTL: { GAME: 5 } }))

vi.mock("@pbd/server/fpl/bootstrap", () => ({ fetchBootstrapStatic }))

vi.mock("@pbd/server/fpl/seasonScores", () => ({ fetchSeasonEntriesForEveryGameweek }))

vi.mock("@pbd/server/fpl/liveSquads", () => ({ fetchEventSquads }))

vi.mock("@pbd/lib/fpl/gameweek/livePoints", async (importOriginal) => ({
  ...(await importOriginal<typeof LivePoints>()),
  sumSquadLivePoints,
}))

const LEAGUE_IDS = [4683]

const NOVEMBER = "2026-11"

const DECEMBER = "2026-12"

const game = (currentEvent: number | null, finished: boolean): FplGame => ({
  current_event: currentEvent,
  current_event_finished: finished,
  next_event: null,
  processing_status: "n",
  trades_time_for_approval: false,
  waivers_processed: true,
})

const bootstrap = {
  events: {
    current: 15,
    next: 16,
    data: [
      { id: 13, deadline_time: "2026-12-01T18:30:00Z", finished: true },
      { id: 14, deadline_time: "2026-12-05T11:00:00Z", finished: true },
      { id: 15, deadline_time: "2026-12-12T13:30:00Z", finished: false },
    ],
  },
} as unknown as BootstrapStaticResponse

const BOOTSTRAP_WITH_NOVEMBER = {
  events: {
    current: 15,
    next: 16,
    data: [
      { id: 13, deadline_time: "2026-11-28T13:30:00Z", finished: true },
      { id: 14, deadline_time: "2026-12-05T11:00:00Z", finished: true },
      { id: 15, deadline_time: "2026-12-12T13:30:00Z", finished: false },
    ],
  },
} as unknown as BootstrapStaticResponse

const seasonEntry = (
  entryApiId: number,
  rows: { event: number; points: number }[],
): SeasonEntry => ({
  entryApiId,
  entryId: entryApiId,
  leagueId: LEAGUE_IDS[0] ?? 0,
  managerName: `Manager ${entryApiId}`,
  teamName: "",
  rows: rows.map((row, index) => ({
    ...row,
    totalPoints: rows.slice(0, index + 1).reduce((total, earlier) => total + earlier.points, 0),
  })),
})

type FixtureState = "kicked off" | "before kick-off" | "not loaded"

const FIXTURES: Record<FixtureState, EventLiveFixture[]> = {
  "kicked off": [{ started: true } as EventLiveFixture],
  "before kick-off": [{ started: false } as EventLiveFixture],
  "not loaded": [],
}

const SEASON_TOTALS_BEFORE_GW15: Record<number, number> = { 1: 110, 2: 100 }

type SquadsOptions = {
  eventTotals: Record<number, number>
  fixtures?: FixtureState
  missingPicks?: number[]
  staleStandings?: number[]
  missingStandings?: number[]
}

const standingFor = (entryApiId: number, eventTotal: number, stale: boolean) => {
  const totalBefore = SEASON_TOTALS_BEFORE_GW15[entryApiId] ?? 0
  return {
    league_entry: entryApiId,
    event_total: eventTotal,
    total: stale ? totalBefore : totalBefore + eventTotal,
  }
}

const squadsFor = ({
  eventTotals,
  fixtures = "kicked off",
  missingPicks = [],
  staleStandings = [],
  missingStandings = [],
}: SquadsOptions): EventSquads => {
  const entryApiIds = Object.keys(eventTotals).map(Number)
  return {
    event: 15,
    lookups: { pointsByElement: new Map() },
    progress: { unfinishedByTeam: new Map() },
    fixtures: FIXTURES[fixtures],
    squads: entryApiIds.map((entryApiId) => ({
      entryApiId,
      picks: [],
      hasPicks: !missingPicks.includes(entryApiId),
    })),
    leagueDetails: [
      {
        standings: entryApiIds
          .filter((entryApiId) => !missingStandings.includes(entryApiId))
          .map((entryApiId) =>
            standingFor(
              entryApiId,
              eventTotals[entryApiId] ?? 0,
              staleStandings.includes(entryApiId),
            ),
          ),
      } as unknown as LeagueDetailsResponse,
    ],
  } as unknown as EventSquads
}

const GW15_UNSCORED = { currentEvent: 15, playingEvent: null, unscoredEvent: 15 }

const pointsFor = (
  snapshot: Awaited<ReturnType<typeof fetchManagerOfTheMonth>>,
  entryApiId: number,
) => snapshot.managers.find((manager) => manager.entryApiId === entryApiId)?.pointsByMonth[DECEMBER]

beforeEach(() => {
  vi.clearAllMocks()
  sumSquadLivePoints.mockReturnValue(0)
  fetchBootstrapStatic.mockResolvedValue(bootstrap)
  fetchSeasonEntriesForEveryGameweek.mockResolvedValue([
    seasonEntry(1, [
      { event: 13, points: 50 },
      { event: 14, points: 60 },
      { event: 15, points: 40 },
    ]),
    seasonEntry(2, [
      { event: 13, points: 70 },
      { event: 14, points: 30 },
    ]),
  ])
})

describe("fetchManagerOfTheMonth", () => {
  it("scores the current gameweek with the league table's official total in place of its history row", async () => {
    fetchFpl.mockResolvedValue(game(15, false))
    fetchEventSquads.mockResolvedValue(squadsFor({ eventTotals: { 1: 52, 2: 0 } }))

    const snapshot = await fetchManagerOfTheMonth(LEAGUE_IDS)

    expect(pointsFor(snapshot, 1)).toBe(162)
    expect(pointsFor(snapshot, 2)).toBe(100)
  })

  it("reads the current gameweek once and scores the squads for that same gameweek", async () => {
    fetchFpl.mockResolvedValue(game(15, false))
    fetchEventSquads.mockResolvedValue(squadsFor({ eventTotals: { 1: 0, 2: 0 } }))

    const snapshot = await fetchManagerOfTheMonth(LEAGUE_IDS)

    expect(fetchEventSquads).toHaveBeenCalledWith(LEAGUE_IDS, 15)
    expect(snapshot).toMatchObject({ currentEvent: 15, playingEvent: 15, unscoredEvent: null })
  })

  it("stops calling the gameweek playing once FPL has settled it, while still scoring it", async () => {
    fetchFpl.mockResolvedValue(game(15, true))
    fetchEventSquads.mockResolvedValue(squadsFor({ eventTotals: { 1: 52, 2: 9 } }))

    const snapshot = await fetchManagerOfTheMonth(LEAGUE_IDS)

    expect(snapshot.playingEvent).toBeNull()
    expect(pointsFor(snapshot, 1)).toBe(162)
  })

  it("leaves the gameweek unscored, rather than scoring anyone on 0, when a squad's picks did not load and FPL has no official score yet", async () => {
    fetchFpl.mockResolvedValue(game(15, false))
    sumSquadLivePoints.mockReturnValue(20)
    fetchEventSquads.mockResolvedValue(
      squadsFor({ eventTotals: { 1: 0, 2: 0 }, missingPicks: [1] }),
    )

    const snapshot = await fetchManagerOfTheMonth(LEAGUE_IDS)

    expect(snapshot).toMatchObject(GW15_UNSCORED)
    expect(pointsFor(snapshot, 2)).toBe(100)
  })

  it("scores a squad whose picks did not load from FPL's official total once there is one", async () => {
    fetchFpl.mockResolvedValue(game(15, false))
    fetchEventSquads.mockResolvedValue(
      squadsFor({ eventTotals: { 1: 52, 2: 0 }, missingPicks: [1] }),
    )

    const snapshot = await fetchManagerOfTheMonth(LEAGUE_IDS)

    expect(pointsFor(snapshot, 1)).toBe(162)
  })

  it("ignores FPL's event total before any fixture has kicked off, because it can only belong to the previous gameweek", async () => {
    fetchFpl.mockResolvedValue(game(15, false))
    fetchEventSquads.mockResolvedValue(
      squadsFor({ eventTotals: { 1: 52, 2: 30 }, fixtures: "before kick-off" }),
    )

    const snapshot = await fetchManagerOfTheMonth(LEAGUE_IDS)

    expect(pointsFor(snapshot, 1)).toBe(110)
    expect(pointsFor(snapshot, 2)).toBe(100)
  })

  it("leaves the gameweek unscored when its live fixtures and player points did not load", async () => {
    fetchFpl.mockResolvedValue(game(15, false))
    fetchEventSquads.mockResolvedValue(
      squadsFor({ eventTotals: { 1: 52, 2: 30 }, fixtures: "not loaded" }),
    )

    const snapshot = await fetchManagerOfTheMonth(LEAGUE_IDS)

    expect(snapshot).toMatchObject(GW15_UNSCORED)
    expect(pointsFor(snapshot, 1)).toBe(110)
  })

  it("leaves the gameweek unscored when a league's managers are missing from the live squads", async () => {
    fetchFpl.mockResolvedValue(game(15, false))
    fetchEventSquads.mockResolvedValue(squadsFor({ eventTotals: { 1: 52 } }))

    const snapshot = await fetchManagerOfTheMonth(LEAGUE_IDS)

    expect(snapshot).toMatchObject(GW15_UNSCORED)
    expect(pointsFor(snapshot, 1)).toBe(110)
  })

  it("still ranks every finished month when the current gameweek cannot be scored", async () => {
    fetchFpl.mockResolvedValue(game(15, false))
    fetchBootstrapStatic.mockResolvedValue(BOOTSTRAP_WITH_NOVEMBER)
    fetchEventSquads.mockResolvedValue(
      squadsFor({ eventTotals: { 1: 0, 2: 0 }, fixtures: "not loaded" }),
    )

    const snapshot = await fetchManagerOfTheMonth(LEAGUE_IDS)

    expect(snapshot.managers.map((manager) => manager.pointsByMonth[NOVEMBER])).toEqual([50, 70])
  })

  it("uses the live sum, not FPL's event total, while the standings still hold the previous gameweek's total", async () => {
    fetchFpl.mockResolvedValue(game(15, false))
    fetchEventSquads.mockResolvedValue(
      squadsFor({ eventTotals: { 1: 60, 2: 0 }, staleStandings: [1] }),
    )

    const snapshot = await fetchManagerOfTheMonth(LEAGUE_IDS)

    expect(pointsFor(snapshot, 1)).toBe(110)
  })

  it("fails when a requested league's managers did not load", async () => {
    fetchFpl.mockResolvedValue(game(15, false))
    fetchEventSquads.mockResolvedValue(squadsFor({ eventTotals: { 1: 0, 2: 0 } }))

    const snapshot = fetchManagerOfTheMonth([...LEAGUE_IDS, 18956])

    await expect(snapshot).rejects.toThrow("cannot rank leagues 18956")
  })

  it("treats FPL's pre-season gameweek 0 as no current gameweek, as the rest of the app does", async () => {
    fetchFpl.mockResolvedValue(game(0, false))

    const snapshot = await fetchManagerOfTheMonth(LEAGUE_IDS)

    expect(fetchEventSquads).not.toHaveBeenCalled()
    expect(snapshot).toMatchObject({ currentEvent: null, playingEvent: null })
  })

  it("scores every squad, from its live sum when FPL has no standing row for it", async () => {
    fetchFpl.mockResolvedValue(game(15, false))
    sumSquadLivePoints.mockReturnValue(33)
    fetchEventSquads.mockResolvedValue(
      squadsFor({ eventTotals: { 1: 52, 2: 0 }, missingStandings: [2] }),
    )

    const snapshot = await fetchManagerOfTheMonth(LEAGUE_IDS)

    expect(pointsFor(snapshot, 1)).toBe(162)
    expect(pointsFor(snapshot, 2)).toBe(133)
  })

  it("counts the current gameweek as settled once FPL has finished it and it was scored", async () => {
    fetchFpl.mockResolvedValue(game(15, true))
    fetchEventSquads.mockResolvedValue(squadsFor({ eventTotals: { 1: 52, 2: 9 } }))

    const snapshot = await fetchManagerOfTheMonth(LEAGUE_IDS)

    expect(snapshot.lastSettledEvent).toBe(15)
  })

  it("counts only the gameweek before as settled while the current one is still being played", async () => {
    fetchFpl.mockResolvedValue(game(15, false))
    fetchEventSquads.mockResolvedValue(squadsFor({ eventTotals: { 1: 52, 2: 9 } }))

    const snapshot = await fetchManagerOfTheMonth(LEAGUE_IDS)

    expect(snapshot.lastSettledEvent).toBe(14)
  })

  it("does not count the previous gameweek as settled until FPL has finished it", async () => {
    fetchFpl.mockResolvedValue(game(15, false))
    fetchBootstrapStatic.mockResolvedValue({
      events: {
        ...bootstrap.events,
        data: bootstrap.events.data.map((event) =>
          event.id === 14 ? { ...event, finished: false } : event,
        ),
      },
    } as BootstrapStaticResponse)
    fetchEventSquads.mockResolvedValue(squadsFor({ eventTotals: { 1: 52, 2: 9 } }))

    const snapshot = await fetchManagerOfTheMonth(LEAGUE_IDS)

    expect(snapshot.lastSettledEvent).toBe(13)
  })

  it("does not count a finished gameweek as settled when its points could not be scored", async () => {
    fetchFpl.mockResolvedValue(game(15, true))
    fetchEventSquads.mockResolvedValue(
      squadsFor({ eventTotals: { 1: 0, 2: 0 }, fixtures: "not loaded" }),
    )

    const snapshot = await fetchManagerOfTheMonth(LEAGUE_IDS)

    expect(snapshot.lastSettledEvent).toBe(14)
  })

  it("scores a settled gameweek from FPL's history when its live data did not load", async () => {
    fetchFpl.mockResolvedValue(game(15, true))
    fetchSeasonEntriesForEveryGameweek.mockResolvedValue([
      seasonEntry(1, [
        { event: 13, points: 50 },
        { event: 14, points: 60 },
        { event: 15, points: 40 },
      ]),
      seasonEntry(2, [
        { event: 13, points: 70 },
        { event: 14, points: 30 },
        { event: 15, points: 25 },
      ]),
    ])
    fetchEventSquads.mockResolvedValue(
      squadsFor({ eventTotals: { 1: 0, 2: 0 }, fixtures: "not loaded" }),
    )

    const snapshot = await fetchManagerOfTheMonth(LEAGUE_IDS)

    expect(snapshot).toMatchObject({ unscoredEvent: null, lastSettledEvent: 15 })
    expect([pointsFor(snapshot, 1), pointsFor(snapshot, 2)]).toEqual([150, 125])
  })

  it("scores a settled gameweek at FPL's confirmed zero for a squad whose picks did not load", async () => {
    fetchFpl.mockResolvedValue(game(15, true))
    fetchEventSquads.mockResolvedValue(
      squadsFor({ eventTotals: { 1: 0, 2: 9 }, missingPicks: [1] }),
    )

    const snapshot = await fetchManagerOfTheMonth(LEAGUE_IDS)

    expect(snapshot).toMatchObject({ unscoredEvent: null, lastSettledEvent: 15 })
    expect(pointsFor(snapshot, 1)).toBe(110)
  })

  it("scores a settled gameweek at FPL's confirmed negative score for a squad whose picks did not load", async () => {
    fetchFpl.mockResolvedValue(game(15, true))
    fetchEventSquads.mockResolvedValue(
      squadsFor({ eventTotals: { 1: -2, 2: 9 }, missingPicks: [1] }),
    )

    const snapshot = await fetchManagerOfTheMonth(LEAGUE_IDS)

    expect(pointsFor(snapshot, 1)).toBe(108)
  })

  it("skips the live squads entirely before the season has a current gameweek", async () => {
    fetchFpl.mockResolvedValue(game(null, false))

    const snapshot = await fetchManagerOfTheMonth(LEAGUE_IDS)

    expect(fetchEventSquads).not.toHaveBeenCalled()
    expect(snapshot).toMatchObject({
      currentEvent: null,
      playingEvent: null,
      lastSettledEvent: null,
    })
  })
})
