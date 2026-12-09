import "server-only"

import { AsyncLocalStorage } from "node:async_hooks"
import { TRPCError } from "@trpc/server"
import { ZodError } from "zod"
import type { z } from "zod"

type UncachedReads = Map<string, Promise<unknown>>

type Upstream = { name: string; logTag: string }

const BROWSER_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  "Accept-Encoding": "gzip, deflate, br",
  Accept: "application/json, text/plain, */*",
  "Accept-Language": "en-GB,en;q=0.9",
}

const FPL: Upstream = { name: "FPL", logTag: "fpl" }

const PREMIER_LEAGUE: Upstream = { name: "Premier League", logTag: "premier-league" }

export const SERVER_TTL = {
  GAME: 5,
  EVENT_LIVE: 5,
  EVENT_LIVE_FINISHED: 21600,
  LEAGUE_DETAILS: 5,
  ENTRY_HISTORY: 120,
  PICKS_LIVE: 300,
  PICKS_FINAL: 21600,
  ELEMENT_SUMMARY: 300,
  BOOTSTRAP: 300,
  TRANSACTIONS: 300,
  TRADES: 300,
  DRAFT_CHOICES: 3600,
  MATCH_PLAYER_STATS: 604800,
  RECENT_MATCH_PLAYER_STATS: 3600,
} as const

const CACHE_REPLAY_MAX_MS = 20

const uncachedReads = new AsyncLocalStorage<UncachedReads>()

const logEdgeHeaders = (
  upstream: Upstream,
  url: string,
  res: Response,
  durationMs: number,
): void => {
  if (process.env.FPL_LOG_CACHE !== "1") return
  if (durationMs < CACHE_REPLAY_MAX_MS) return
  console.log(
    `[${upstream.logTag}] ${durationMs}ms ${url} x-cache=${res.headers.get("x-cache")} age=${res.headers.get("age")} edge-control=${res.headers.get("edge-control")}`,
  )
}

const describeFailure = (error: unknown): string => {
  if (!(error instanceof Error)) return String(error)
  if (error.cause instanceof Error) return `${error.message}: ${error.cause.message}`
  return error.message
}

export const withUncachedFplReads = <T>(run: () => Promise<T>): Promise<T> =>
  uncachedReads.run(new Map(), run)

const cachePolicy = (revalidate: number): RequestInit =>
  uncachedReads.getStore() ? { cache: "no-store" } : { next: { revalidate } }

const timedFetch = async (
  upstream: Upstream,
  url: string,
  revalidate: number,
): Promise<Response> => {
  const startedAt = Date.now()
  const res = await fetch(url, { headers: BROWSER_HEADERS, ...cachePolicy(revalidate) })
  logEdgeHeaders(upstream, url, res, Date.now() - startedAt)
  return res
}

const readJson = async (upstream: Upstream, url: string, revalidate: number): Promise<unknown> => {
  const res = await timedFetch(upstream, url, revalidate)
  if (!res.ok)
    throw new TRPCError({
      code: "BAD_GATEWAY",
      message: `${upstream.name} API error: ${res.status} ${res.statusText}`,
    })
  return res.json()
}

const readOncePerScope = async (
  upstream: Upstream,
  reads: UncachedReads,
  url: string,
  revalidate: number,
): Promise<unknown> => {
  const read = reads.get(url) ?? readJson(upstream, url, revalidate)
  reads.set(url, read)
  return structuredClone(await read)
}

const fetchFrom = async <T>(
  upstream: Upstream,
  url: string,
  revalidate: number,
  parse: (body: unknown) => T,
): Promise<T> => {
  const reads = uncachedReads.getStore()
  try {
    const body = reads
      ? await readOncePerScope(upstream, reads, url, revalidate)
      : await readJson(upstream, url, revalidate)
    return parse(body)
  } catch (error) {
    console.error(`[${upstream.logTag}] ${url} failed: ${describeFailure(error)}`)
    throw error
  }
}

export const fetchFpl = <T>(url: string, revalidate: number): Promise<T> =>
  fetchFrom(FPL, url, revalidate, (body) => body as T)

export const fetchFplSafe = async <T>(url: string, revalidate: number): Promise<T | null> => {
  try {
    return await fetchFpl<T>(url, revalidate)
  } catch {
    return null
  }
}

export const fetchPremierLeague = <Schema extends z.ZodTypeAny>(
  url: string,
  revalidate: number,
  schema: Schema,
): Promise<z.infer<Schema>> =>
  fetchFrom(PREMIER_LEAGUE, url, revalidate, (body) => {
    const parsed = schema.safeParse(body)
    if (!parsed.success)
      throw new TRPCError({
        code: "BAD_GATEWAY",
        message: "Premier League API returned an unexpected shape",
        cause: parsed.error,
      })
    return parsed.data
  })

export const isUnexpectedShape = (error: unknown): boolean =>
  error instanceof TRPCError && error.cause instanceof ZodError
