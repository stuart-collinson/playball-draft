import { fetchSetPieceGoalsInMatch } from "@pbd/server/premierLeague/matchStats"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const NOW = new Date("2026-12-09T12:00:00Z")
const WEEK_SECONDS = 604800
const HOUR_SECONDS = 3600
const MATCH_PLAYER = { matchCode: 2645204, playerCode: 475168, kickoffTime: "2026-11-01T15:00:00Z" }
const VALID_BODY = { playerMetadata: { id: "475168" }, stats: { gameStarted: 1, goals: 1 } }

const revalidateOfCall = (callIndex: number): unknown =>
  vi.mocked(fetch).mock.calls[callIndex]?.[1]?.next?.revalidate

const revalidateRequested = (): unknown => revalidateOfCall(0)

const okResponse = (body: unknown) => ({
  ok: true,
  status: 200,
  statusText: "OK",
  headers: new Headers(),
  json: async () => body,
})

const respondWith = (body: unknown): void => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(okResponse(body)))
}

const respondInTurn = (...responses: unknown[]): void => {
  const fetchMock = vi.fn()
  for (const response of responses) fetchMock.mockResolvedValueOnce(response)
  vi.stubGlobal("fetch", fetchMock)
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] })
  vi.setSystemTime(NOW)
  vi.stubEnv("FPL_LOG_CACHE", "")
  vi.spyOn(console, "log").mockImplementation(() => {})
  vi.spyOn(console, "error").mockImplementation(() => {})
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

describe("fetchSetPieceGoalsInMatch", () => {
  it("reads penalty and free kick goals, treating a left-out count as none", async () => {
    respondWith({
      playerMetadata: { id: "475168" },
      stats: { gameStarted: 1, minsPlayed: 90, goals: 2, attPenGoal: 1 },
    })

    const goals = await fetchSetPieceGoalsInMatch(MATCH_PLAYER)

    expect(goals).toEqual({ penaltyGoals: 1, freeKickGoals: 0 })
  })

  it("accepts a substitute whose minutes were never recorded", async () => {
    respondWith({
      playerMetadata: { id: "475168" },
      stats: { totalSubOn: 1, goals: 1, attFreekickGoal: 1 },
    })

    const goals = await fetchSetPieceGoalsInMatch(MATCH_PLAYER)

    expect(goals).toEqual({ penaltyGoals: 0, freeKickGoals: 1 })
  })

  it("rejects stats that describe a different player", async () => {
    respondWith({
      playerMetadata: { id: "223094" },
      stats: { gameStarted: 1, minsPlayed: 90, goals: 1, attPenGoal: 1 },
    })

    await expect(fetchSetPieceGoalsInMatch(MATCH_PLAYER)).rejects.toMatchObject({
      code: "BAD_GATEWAY",
    })
  })

  it("rejects stats that were never filled in for the match", async () => {
    respondWith({ playerMetadata: { id: "475168" }, stats: {} })

    await expect(fetchSetPieceGoalsInMatch(MATCH_PLAYER)).rejects.toMatchObject({
      code: "BAD_GATEWAY",
    })
  })

  it("caches a match that kicked off over a week ago for a week", async () => {
    respondWith(VALID_BODY)

    await fetchSetPieceGoalsInMatch(MATCH_PLAYER)

    expect(revalidateRequested()).toBe(WEEK_SECONDS)
  })

  it("caches a match from the last week for an hour, while corrections can still land", async () => {
    respondWith(VALID_BODY)

    await fetchSetPieceGoalsInMatch({ ...MATCH_PLAYER, kickoffTime: "2026-12-06T15:00:00Z" })

    expect(revalidateRequested()).toBe(HOUR_SECONDS)
  })

  it("caches a match with no kickoff time for an hour", async () => {
    respondWith(VALID_BODY)

    await fetchSetPieceGoalsInMatch({ ...MATCH_PLAYER, kickoffTime: null })

    expect(revalidateRequested()).toBe(HOUR_SECONDS)
  })

  it("re-reads a body that fails the schema straight from the Premier League, skipping the cache", async () => {
    respondInTurn(
      okResponse({ playerMetadata: { id: "475168" }, stats: {} }),
      okResponse({ playerMetadata: { id: "475168" }, stats: { gameStarted: 1, attPenGoal: 1 } }),
    )

    const goals = await fetchSetPieceGoalsInMatch(MATCH_PLAYER)

    expect(goals).toEqual({ penaltyGoals: 1, freeKickGoals: 0 })
    expect(revalidateOfCall(1)).toBe(0)
  })

  it("doesn't ask again when the request itself failed", async () => {
    respondInTurn({ ...okResponse({}), ok: false, status: 503, statusText: "Service Unavailable" })

    await expect(fetchSetPieceGoalsInMatch(MATCH_PLAYER)).rejects.toMatchObject({
      code: "BAD_GATEWAY",
    })
    expect(fetch).toHaveBeenCalledTimes(1)
  })
})
