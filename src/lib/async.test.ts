import { mapWithConcurrency, settleBy } from "@pbd/lib/async"
import { afterEach, describe, expect, it, vi } from "vitest"

const settleAfter = <Value>(milliseconds: number, value: Value): Promise<Value> =>
  new Promise((resolve) => setTimeout(() => resolve(value), milliseconds))

describe("mapWithConcurrency", () => {
  it("returns results in input order even when later items finish first", async () => {
    const delays = [30, 10, 20]

    const results = await mapWithConcurrency(delays, 3, (delay) => settleAfter(delay, delay * 2))

    expect(results).toEqual([60, 20, 40])
  })

  it("never runs more than the limit at once", async () => {
    let running = 0
    let mostAtOnce = 0
    const track = async (delay: number): Promise<number> => {
      running += 1
      mostAtOnce = Math.max(mostAtOnce, running)
      await settleAfter(delay, delay)
      running -= 1
      return delay
    }

    await mapWithConcurrency([5, 5, 5, 5, 5, 5, 5], 2, track)

    expect(mostAtOnce).toBe(2)
  })

  it("rejects with the first failure and starts nothing after it", async () => {
    const started: number[] = []
    const failOnTwo = async (item: number): Promise<number> => {
      started.push(item)
      if (item === 2) throw new Error("upstream refused")
      return settleAfter(10, item)
    }

    const outcome = mapWithConcurrency([1, 2, 3, 4], 2, failOnTwo)

    await expect(outcome).rejects.toThrow("upstream refused")
    await settleAfter(30, null)
    expect(started).toEqual([1, 2])
  })

  it("resolves to an empty list without calling the mapper when there is nothing to map", async () => {
    let calls = 0

    const results = await mapWithConcurrency([], 4, async () => {
      calls += 1
      return calls
    })

    expect(results).toEqual([])
    expect(calls).toBe(0)
  })
})

describe("settleBy", () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it("returns the work's result when it finishes before the deadline", async () => {
    const result = await settleBy(Promise.resolve("loaded"), 1000, "late")

    expect(result).toBe("loaded")
  })

  it("returns the fallback when the work is still running at the deadline", async () => {
    vi.useFakeTimers()
    const pending = settleBy(new Promise(() => {}), 1000, "late")

    await vi.advanceTimersByTimeAsync(1000)

    expect(await pending).toBe("late")
  })

  it("passes on a failure that lands before the deadline", async () => {
    const outcome = settleBy(Promise.reject(new Error("upstream refused")), 1000, "late")

    await expect(outcome).rejects.toThrow("upstream refused")
  })
})
