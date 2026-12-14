import "server-only"

import { AsyncLocalStorage } from "node:async_hooks"
import { TRPCError } from "@trpc/server"
import { ZodError } from "zod"
import type { z } from "zod"

type UncachedReads = Map<string, Promise<unknown>>

type Upstream = { name: string; logTag: string }

type UpstreamRead = { url: string; revalidate: number; headers: Record<string, string> }

const BROWSER_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  "Accept-Encoding": "gzip, deflate, br",
  Accept: "application/json, text/plain, */*",
  "Accept-Language": "en-GB,en;q=0.9",
}

const FRESH_COPY_HEADERS = { ...BROWSER_HEADERS, "Cache-Control": "no-cache" }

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
  ELEMENT_STATUS: 300,
  MATCH_PLAYER_STATS: 604800,
  RECENT_MATCH_PLAYER_STATS: 3600,
  PREMIER_LEAGUE_REREAD: 3600,
} as const

const CACHE_REPLAY_MAX_MS = 20

const FORBIDDEN_STATUS = 403

const TOO_MANY_REQUESTS_STATUS = 429

const SERVICE_UNAVAILABLE_STATUS = 503

const REFUSAL_STATUSES: ReadonlySet<number> = new Set([
  FORBIDDEN_STATUS,
  TOO_MANY_REQUESTS_STATUS,
  SERVICE_UNAVAILABLE_STATUS,
])

class UpstreamStatusError extends TRPCError {
  readonly status: number

  constructor(upstream: Upstream, res: Response) {
    super({
      code: "BAD_GATEWAY",
      message: `${upstream.name} API error: ${res.status} ${res.statusText}`,
    })
    this.status = res.status
  }
}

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
  { url, revalidate, headers }: UpstreamRead,
): Promise<Response> => {
  const startedAt = Date.now()
  const res = await fetch(url, { headers, ...cachePolicy(revalidate) })
  logEdgeHeaders(upstream, url, res, Date.now() - startedAt)
  return res
}

const readJson = async (upstream: Upstream, read: UpstreamRead): Promise<unknown> => {
  const res = await timedFetch(upstream, read)
  if (!res.ok) throw new UpstreamStatusError(upstream, res)
  return res.json()
}

const readOncePerScope = async (
  upstream: Upstream,
  reads: UncachedReads,
  read: UpstreamRead,
): Promise<unknown> => {
  const pending = reads.get(read.url) ?? readJson(upstream, read)
  reads.set(read.url, pending)
  return structuredClone(await pending)
}

const readParsed = async <T>(
  upstream: Upstream,
  read: UpstreamRead,
  parse: (body: unknown) => T,
): Promise<T> => {
  const reads = uncachedReads.getStore()
  const body = reads
    ? await readOncePerScope(upstream, reads, read)
    : await readJson(upstream, read)
  return parse(body)
}

const logFailure = (upstream: Upstream, url: string, error: unknown): void => {
  console.error(`[${upstream.logTag}] ${url} failed: ${describeFailure(error)}`)
}

const fetchFrom = async <T>(
  upstream: Upstream,
  read: UpstreamRead,
  parse: (body: unknown) => T,
): Promise<T> => {
  try {
    return await readParsed(upstream, read, parse)
  } catch (error) {
    logFailure(upstream, read.url, error)
    throw error
  }
}

export const fetchFpl = <T>(url: string, revalidate: number): Promise<T> =>
  fetchFrom(FPL, { url, revalidate, headers: BROWSER_HEADERS }, (body) => body as T)

export const fetchFplSafe = async <T>(url: string, revalidate: number): Promise<T | null> => {
  try {
    return await fetchFpl<T>(url, revalidate)
  } catch {
    return null
  }
}

const parseAgainst =
  <Schema extends z.ZodTypeAny>(schema: Schema) =>
  (body: unknown): z.infer<Schema> => {
    const parsed = schema.safeParse(body)
    if (!parsed.success)
      throw new TRPCError({
        code: "BAD_GATEWAY",
        message: "Premier League API returned an unexpected shape",
        cause: parsed.error,
      })
    return parsed.data
  }

const isUnexpectedShape = (error: unknown): boolean =>
  error instanceof TRPCError && error.cause instanceof ZodError

const shouldAskForFreshCopy = (error: unknown): boolean =>
  isUnexpectedShape(error) && !uncachedReads.getStore()

export const isRefusedByUpstream = (error: unknown): boolean =>
  error instanceof UpstreamStatusError && REFUSAL_STATUSES.has(error.status)

export const fetchPremierLeague = async <Schema extends z.ZodTypeAny>(
  url: string,
  revalidate: number,
  schema: Schema,
): Promise<z.infer<Schema>> => {
  const parse = parseAgainst(schema)
  try {
    return await readParsed(PREMIER_LEAGUE, { url, revalidate, headers: BROWSER_HEADERS }, parse)
  } catch (error) {
    if (!shouldAskForFreshCopy(error)) {
      logFailure(PREMIER_LEAGUE, url, error)
      throw error
    }
    console.warn(
      `[${PREMIER_LEAGUE.logTag}] ${url} came back in an unexpected shape, so a fresh copy is asked for: ${describeFailure(error)}`,
    )
    return fetchFrom(
      PREMIER_LEAGUE,
      {
        url,
        revalidate: Math.min(revalidate, SERVER_TTL.PREMIER_LEAGUE_REREAD),
        headers: FRESH_COPY_HEADERS,
      },
      parse,
    )
  }
}
