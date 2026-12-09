import { FPL_ENDPOINTS } from "@pbd/lib/constants/Fpl"
import {
  fetchFpl,
  fetchFplSafe,
  fetchPremierLeague,
  isRefusedByUpstream,
  withUncachedFplReads,
} from "@pbd/server/fpl/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { z } from "zod"

const GAME_URL = FPL_ENDPOINTS.game()
const REVALIDATE_SECONDS = 5
const HOUR_SECONDS = 3600
const WEEK_SECONDS = 604800
const NETWORK_FETCH_MS = 100
const MATCH_STATS_URL = "https://example.test/api/v1/matches/1/players/2/stats"
const goalsSchema = z.object({ stats: z.object({ attPenGoal: z.number().default(0) }) })

const stubFetch = (response: Partial<Response>): void => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      statusText: "OK",
      headers: new Headers({ "x-cache": "MISS", age: "12", "edge-control": "max-age=60" }),
      json: async () => ({}),
      ...response,
    }),
  )
}

const respondInTurn = (...bodies: unknown[]): void => {
  const fetchMock = vi.fn()
  for (const body of bodies)
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      statusText: "OK",
      headers: new Headers(),
      json: async () => body,
    })
  vi.stubGlobal("fetch", fetchMock)
}

const requestOfCall = (callIndex: number): RequestInit =>
  vi.mocked(fetch).mock.calls[callIndex]?.[1] ?? {}

const revalidateOfCall = (callIndex: number): unknown => requestOfCall(callIndex).next?.revalidate

const cacheControlOfCall = (callIndex: number): unknown =>
  (requestOfCall(callIndex).headers as Record<string, string> | undefined)?.["Cache-Control"]

const rejectionOf = async (pending: Promise<unknown>): Promise<unknown> =>
  pending.then(
    () => undefined,
    (rejection: unknown) => rejection,
  )

const simulateNetworkFetch = (): void => {
  vi.spyOn(Date, "now").mockReturnValueOnce(0).mockReturnValueOnce(NETWORK_FETCH_MS)
}

let log: ReturnType<typeof vi.spyOn>
let error: ReturnType<typeof vi.spyOn>
let warn: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  vi.stubEnv("FPL_LOG_CACHE", "")
  log = vi.spyOn(console, "log").mockImplementation(() => {})
  error = vi.spyOn(console, "error").mockImplementation(() => {})
  warn = vi.spyOn(console, "warn").mockImplementation(() => {})
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

describe("FPL fetch logging", () => {
  it("stays quiet when FPL answers normally, even on a network fetch", async () => {
    stubFetch({})
    simulateNetworkFetch()

    await fetchFpl(GAME_URL, REVALIDATE_SECONDS)

    expect(log).not.toHaveBeenCalled()
    expect(error).not.toHaveBeenCalled()
  })

  it("logs the edge cache headers of a network fetch when FPL_LOG_CACHE is 1", async () => {
    vi.stubEnv("FPL_LOG_CACHE", "1")
    stubFetch({})
    simulateNetworkFetch()

    await fetchFpl(GAME_URL, REVALIDATE_SECONDS)

    expect(log).toHaveBeenCalledWith(
      `[fpl] ${NETWORK_FETCH_MS}ms ${GAME_URL} x-cache=MISS age=12 edge-control=max-age=60`,
    )
  })

  it("logs the URL and status when FPL answers with an error", async () => {
    stubFetch({ ok: false, status: 503, statusText: "Service Unavailable" })

    const result = await fetchFplSafe(GAME_URL, REVALIDATE_SECONDS)

    expect(result).toBeNull()
    expect(error).toHaveBeenCalledWith(
      `[fpl] ${GAME_URL} failed: FPL API error: 503 Service Unavailable`,
    )
  })

  it("logs a 404, because a dead league or entry ID answers 404 at season rollover", async () => {
    stubFetch({ ok: false, status: 404, statusText: "Not Found" })

    const result = await fetchFplSafe(GAME_URL, REVALIDATE_SECONDS)

    expect(result).toBeNull()
    expect(error).toHaveBeenCalledWith(`[fpl] ${GAME_URL} failed: FPL API error: 404 Not Found`)
  })

  it("logs a request that never got an answer on one line, cause included", async () => {
    const cause = new Error("getaddrinfo ENOTFOUND draft.premierleague.com")
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("fetch failed", { cause })))

    const result = await fetchFplSafe(GAME_URL, REVALIDATE_SECONDS)

    expect(result).toBeNull()
    expect(error).toHaveBeenCalledWith(
      `[fpl] ${GAME_URL} failed: fetch failed: getaddrinfo ENOTFOUND draft.premierleague.com`,
    )
  })

  it("logs a body that is not JSON instead of swallowing it", async () => {
    stubFetch({
      json: async () => {
        throw new SyntaxError("Unexpected token '<'")
      },
    })

    const result = await fetchFplSafe(GAME_URL, REVALIDATE_SECONDS)

    expect(result).toBeNull()
    expect(error).toHaveBeenCalledWith(`[fpl] ${GAME_URL} failed: Unexpected token '<'`)
  })

  it("logs once and rethrows from fetchFpl, so callers still see the failure", async () => {
    const failure = new Error("fetch failed")
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(failure))

    await expect(fetchFpl(GAME_URL, REVALIDATE_SECONDS)).rejects.toBe(failure)

    expect(error).toHaveBeenCalledTimes(1)
  })
})

describe("FPL fetch caching", () => {
  const cacheOptionsOfLastFetch = (): RequestInit => {
    const fetchMock = vi.mocked(fetch)
    const init = fetchMock.mock.lastCall?.[1] ?? {}
    return { cache: init.cache, next: init.next }
  }

  it("uses the data cache with the caller's revalidate window by default", async () => {
    stubFetch({})

    await fetchFpl(GAME_URL, REVALIDATE_SECONDS)

    expect(cacheOptionsOfLastFetch()).toEqual({
      cache: undefined,
      next: { revalidate: REVALIDATE_SECONDS },
    })
  })

  it("skips the data cache for every read made inside withUncachedFplReads", async () => {
    stubFetch({})

    await withUncachedFplReads(() => fetchFpl(GAME_URL, REVALIDATE_SECONDS))

    expect(cacheOptionsOfLastFetch()).toEqual({ cache: "no-store", next: undefined })
  })

  it("reads each url once per uncached block and hands every caller its own copy", async () => {
    stubFetch({ json: async () => ({ elements: [1, 2] }) })

    const [first, second] = await withUncachedFplReads(() =>
      Promise.all([
        fetchFpl<{ elements: number[] }>(GAME_URL, REVALIDATE_SECONDS),
        fetchFpl<{ elements: number[] }>(GAME_URL, REVALIDATE_SECONDS),
      ]),
    )
    first.elements.push(3)

    expect(fetch).toHaveBeenCalledTimes(1)
    expect(second.elements).toEqual([1, 2])
  })

  it("reads fresh again in the next uncached block", async () => {
    stubFetch({})

    await withUncachedFplReads(() => fetchFpl(GAME_URL, REVALIDATE_SECONDS))
    await withUncachedFplReads(() => fetchFpl(GAME_URL, REVALIDATE_SECONDS))

    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it("goes back to the data cache once the uncached block has finished", async () => {
    stubFetch({})
    await withUncachedFplReads(() => fetchFpl(GAME_URL, REVALIDATE_SECONDS))

    await fetchFpl(GAME_URL, REVALIDATE_SECONDS)

    expect(cacheOptionsOfLastFetch()).toEqual({
      cache: undefined,
      next: { revalidate: REVALIDATE_SECONDS },
    })
  })
})

describe("Premier League fetch", () => {
  it("returns the body parsed through its schema, defaulting missing counts", async () => {
    stubFetch({ json: async () => ({ stats: {} }) })

    const result = await fetchPremierLeague(MATCH_STATS_URL, REVALIDATE_SECONDS, goalsSchema)

    expect(result).toEqual({ stats: { attPenGoal: 0 } })
  })

  it("logs Premier League failures under their own tag", async () => {
    stubFetch({ ok: false, status: 404, statusText: "Not Found" })

    await expect(
      fetchPremierLeague(MATCH_STATS_URL, REVALIDATE_SECONDS, goalsSchema),
    ).rejects.toThrow("Premier League API error: 404 Not Found")

    expect(error).toHaveBeenCalledWith(
      `[premier-league] ${MATCH_STATS_URL} failed: Premier League API error: 404 Not Found`,
    )
  })

  it("rejects a body that still doesn't match its schema when read again", async () => {
    stubFetch({ json: async () => ({ stats: { attPenGoal: "one" } }) })

    await expect(
      fetchPremierLeague(MATCH_STATS_URL, REVALIDATE_SECONDS, goalsSchema),
    ).rejects.toMatchObject({
      code: "BAD_GATEWAY",
      message: "Premier League API returned an unexpected shape",
    })
    expect(fetch).toHaveBeenCalledTimes(2)
    expect(error).toHaveBeenCalledTimes(1)
  })

  it("asks for a fresh copy of a body that fails its schema, warning rather than erroring", async () => {
    respondInTurn({ stats: { attPenGoal: "one" } }, { stats: { attPenGoal: 1 } })

    const result = await fetchPremierLeague(MATCH_STATS_URL, REVALIDATE_SECONDS, goalsSchema)

    expect(result).toEqual({ stats: { attPenGoal: 1 } })
    expect(cacheControlOfCall(0)).toBeUndefined()
    expect(cacheControlOfCall(1)).toBe("no-cache")
    expect(warn).toHaveBeenCalledTimes(1)
    expect(error).not.toHaveBeenCalled()
  })

  it("keeps the fresh copy for an hour at most, so a bad cached body costs one extra request an hour", async () => {
    respondInTurn({ stats: { attPenGoal: "one" } }, { stats: { attPenGoal: 1 } })

    await fetchPremierLeague(MATCH_STATS_URL, WEEK_SECONDS, goalsSchema)

    expect(revalidateOfCall(0)).toBe(WEEK_SECONDS)
    expect(revalidateOfCall(1)).toBe(HOUR_SECONDS)
  })

  it("keeps the fresh copy no longer than the caller asked for", async () => {
    respondInTurn({ stats: { attPenGoal: "one" } }, { stats: { attPenGoal: 1 } })

    await fetchPremierLeague(MATCH_STATS_URL, REVALIDATE_SECONDS, goalsSchema)

    expect(revalidateOfCall(1)).toBe(REVALIDATE_SECONDS)
  })

  it("doesn't ask again when the request itself failed", async () => {
    stubFetch({ ok: false, status: 503, statusText: "Service Unavailable" })

    await expect(
      fetchPremierLeague(MATCH_STATS_URL, REVALIDATE_SECONDS, goalsSchema),
    ).rejects.toMatchObject({ code: "BAD_GATEWAY" })
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it("doesn't ask again inside an uncached scope, where the first read already skipped the cache", async () => {
    stubFetch({ json: async () => ({ stats: { attPenGoal: "one" } }) })

    await expect(
      withUncachedFplReads(() =>
        fetchPremierLeague(MATCH_STATS_URL, REVALIDATE_SECONDS, goalsSchema),
      ),
    ).rejects.toMatchObject({ code: "BAD_GATEWAY" })
    expect(warn).not.toHaveBeenCalled()
    expect(error).toHaveBeenCalledTimes(1)
  })
})

describe("isRefusedByUpstream", () => {
  it.each([
    [403, "Forbidden"],
    [429, "Too Many Requests"],
    [503, "Service Unavailable"],
  ])("treats a %i as the upstream refusing service", async (status, statusText) => {
    stubFetch({ ok: false, status, statusText })

    const rejection = await rejectionOf(
      fetchPremierLeague(MATCH_STATS_URL, REVALIDATE_SECONDS, goalsSchema),
    )

    expect(isRefusedByUpstream(rejection)).toBe(true)
  })

  it("doesn't treat a missing match player as a refusal", async () => {
    stubFetch({ ok: false, status: 404, statusText: "Not Found" })

    const rejection = await rejectionOf(
      fetchPremierLeague(MATCH_STATS_URL, REVALIDATE_SECONDS, goalsSchema),
    )

    expect(isRefusedByUpstream(rejection)).toBe(false)
  })

  it("doesn't treat a body in an unexpected shape as a refusal", async () => {
    stubFetch({ json: async () => ({ stats: { attPenGoal: "one" } }) })

    const rejection = await rejectionOf(
      fetchPremierLeague(MATCH_STATS_URL, REVALIDATE_SECONDS, goalsSchema),
    )

    expect(isRefusedByUpstream(rejection)).toBe(false)
  })
})
