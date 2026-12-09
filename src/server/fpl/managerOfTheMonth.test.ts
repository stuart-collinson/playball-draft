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

const { fetchFpl, fetchBootstrapStatic, fetchSeasonEntriesForEveryGameweek, fetchEventSquads } =
  vi.hoisted(() => ({
    fetchFpl: vi.fn<() => Promise<FplGame>>(),
    fetchBootstrapStatic: vi.fn<() => Promise<BootstrapStaticResponse>>(),
    fetchSeasonEntriesForEveryGameweek: vi.fn<() => Promise<SeasonEntry[]>>(),
    fetchEventSquads: vi.fn<(leagueIds: number[], event: number) => Promise<EventSquads>>(),
  }))

vi.mock("@pbd/server/fpl/client", () => ({ fetchFpl, SERVER_TTL: { GAME: 5 } }))

vi.mock("@pbd/server/fpl/bootstrap", () => ({ fetchBootstrapStatic }))

vi.mock("@pbd/server/fpl/seasonScores", () => ({ fetchSeasonEntriesForEveryGameweek }))

vi.mock("@pbd/server/fpl/liveSquads", () => ({ fetchEventSquads }))

const LEAGUE_IDS = [4683]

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
      { id: 13, deadline_time: "2026-12-01T18:30:00Z" },
      { id: 14, deadline_time: "2026-12-05T11:00:00Z" },
      { id: 15, deadline_time: "2026-12-12T13:30:00Z" },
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

const squadsFor = (
  event: number,
  eventTotals: Record<number, number>,
  fixtures: FixtureState,
  missingPicks: number[] = [],
  staleStandings: number[] = [],
): EventSquads =>
  ({
    event,
    lookups: { pointsByElement: new Map() },
    progress: { unfinishedByTeam: new Map() },
    fixtures: FIXTURES[fixtures],
    squads: Object.keys(eventTotals).map((entryApiId) => ({
      entryApiId: Number(entryApiId),
      picks: [],
      hasPicks: !missingPicks.includes(Number(entryApiId)),
    })),
    leagueDetails: [
      {
        standings: Object.entries(eventTotals).map(([entryApiId, eventTotal]) => {
          const totalBefore = SEASON_TOTALS_BEFORE_GW15[Number(entryApiId)] ?? 0
          return {
            league_entry: Number(entryApiId),
            event_total: eventTotal,
            total: staleStandings.includes(Number(entryApiId))
              ? totalBefore
              : totalBefore + eventTotal,
          }
        }),
      } as unknown as LeagueDetailsResponse,
    ],
  }) as unknown as EventSquads

const pointsFor = (
  snapshot: Awaited<ReturnType<typeof fetchManagerOfTheMonth>>,
  entryApiId: number,
) => snapshot.managers.find((manager) => manager.entryApiId === entryApiId)?.pointsByMonth[DECEMBER]

beforeEach(() => {
  vi.clearAllMocks()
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
    fetchEventSquads.mockResolvedValue(squadsFor(15, { 1: 52, 2: 0 }, "kicked off"))

    const snapshot = await fetchManagerOfTheMonth(LEAGUE_IDS)

    expect(pointsFor(snapshot, 1)).toBe(162)
    expect(pointsFor(snapshot, 2)).toBe(100)
  })

  it("reads the current gameweek once and scores the squads for that same gameweek", async () => {
    fetchFpl.mockResolvedValue(game(15, false))
    fetchEventSquads.mockResolvedValue(squadsFor(15, { 1: 0, 2: 0 }, "kicked off"))

    const snapshot = await fetchManagerOfTheMonth(LEAGUE_IDS)

    expect(fetchEventSquads).toHaveBeenCalledWith(LEAGUE_IDS, 15)
    expect(snapshot).toMatchObject({ currentEvent: 15, playingEvent: 15 })
  })

  it("stops calling the gameweek playing once FPL has settled it, while still scoring it", async () => {
    fetchFpl.mockResolvedValue(game(15, true))
    fetchEventSquads.mockResolvedValue(squadsFor(15, { 1: 52, 2: 9 }, "kicked off"))

    const snapshot = await fetchManagerOfTheMonth(LEAGUE_IDS)

    expect(snapshot.playingEvent).toBeNull()
    expect(pointsFor(snapshot, 1)).toBe(162)
  })

  it("fails loudly when a squad's picks did not load and FPL has no official score to fall back on", async () => {
    fetchFpl.mockResolvedValue(game(15, false))
    fetchEventSquads.mockResolvedValue(squadsFor(15, { 1: 0, 2: 0 }, "kicked off", [1]))

    const snapshot = fetchManagerOfTheMonth(LEAGUE_IDS)

    await expect(snapshot).rejects.toThrow("picks did not load for league entries 1")
  })

  it("scores a squad whose picks did not load from FPL's official total once there is one", async () => {
    fetchFpl.mockResolvedValue(game(15, false))
    fetchEventSquads.mockResolvedValue(squadsFor(15, { 1: 52, 2: 0 }, "kicked off", [1]))

    const snapshot = await fetchManagerOfTheMonth(LEAGUE_IDS)

    expect(pointsFor(snapshot, 1)).toBe(162)
  })

  it("ignores FPL's event total before any fixture has kicked off, because it can only belong to the previous gameweek", async () => {
    fetchFpl.mockResolvedValue(game(15, false))
    fetchEventSquads.mockResolvedValue(squadsFor(15, { 1: 52, 2: 30 }, "before kick-off"))

    const snapshot = await fetchManagerOfTheMonth(LEAGUE_IDS)

    expect(pointsFor(snapshot, 1)).toBe(110)
    expect(pointsFor(snapshot, 2)).toBe(100)
  })

  it("fails when the gameweek's live fixtures and player points did not load", async () => {
    fetchFpl.mockResolvedValue(game(15, false))
    fetchEventSquads.mockResolvedValue(squadsFor(15, { 1: 0, 2: 0 }, "not loaded"))

    const snapshot = fetchManagerOfTheMonth(LEAGUE_IDS)

    await expect(snapshot).rejects.toThrow("live fixtures and player points did not load")
  })

  it("fails when a league's managers are missing from the live squads", async () => {
    fetchFpl.mockResolvedValue(game(15, false))
    fetchEventSquads.mockResolvedValue(squadsFor(15, { 1: 52 }, "kicked off"))

    const snapshot = fetchManagerOfTheMonth(LEAGUE_IDS)

    await expect(snapshot).rejects.toThrow("disagree on league entries 2")
  })

  it("uses the live sum, not FPL's event total, while the standings still hold the previous gameweek's total", async () => {
    fetchFpl.mockResolvedValue(game(15, false))
    fetchEventSquads.mockResolvedValue(squadsFor(15, { 1: 60, 2: 0 }, "kicked off", [], [1]))

    const snapshot = await fetchManagerOfTheMonth(LEAGUE_IDS)

    expect(pointsFor(snapshot, 1)).toBe(110)
  })

  it("fails when a requested league's managers did not load", async () => {
    fetchFpl.mockResolvedValue(game(15, false))
    fetchEventSquads.mockResolvedValue(squadsFor(15, { 1: 0, 2: 0 }, "kicked off"))

    const snapshot = fetchManagerOfTheMonth([...LEAGUE_IDS, 18956])

    await expect(snapshot).rejects.toThrow("cannot rank leagues 18956")
  })

  it("treats FPL's pre-season gameweek 0 as no current gameweek, as the rest of the app does", async () => {
    fetchFpl.mockResolvedValue(game(0, false))

    const snapshot = await fetchManagerOfTheMonth(LEAGUE_IDS)

    expect(fetchEventSquads).not.toHaveBeenCalled()
    expect(snapshot).toMatchObject({ currentEvent: null, playingEvent: null })
  })

  it("skips the live squads entirely before the season has a current gameweek", async () => {
    fetchFpl.mockResolvedValue(game(null, false))

    const snapshot = await fetchManagerOfTheMonth(LEAGUE_IDS)

    expect(fetchEventSquads).not.toHaveBeenCalled()
    expect(snapshot).toMatchObject({ currentEvent: null, playingEvent: null })
  })
})
