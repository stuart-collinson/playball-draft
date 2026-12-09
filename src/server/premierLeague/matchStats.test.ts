import { fetchSetPieceGoalsInMatch } from "@pbd/server/premierLeague/matchStats"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const MATCH_PLAYER = { matchCode: 2645204, playerCode: 475168 }

const respondWith = (body: unknown): void => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      statusText: "OK",
      headers: new Headers(),
      json: async () => body,
    }),
  )
}

beforeEach(() => {
  vi.stubEnv("FPL_LOG_CACHE", "")
  vi.spyOn(console, "log").mockImplementation(() => {})
  vi.spyOn(console, "error").mockImplementation(() => {})
})

afterEach(() => {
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
})
