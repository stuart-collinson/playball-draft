import { computePairwiseGrids, computeRivalExtremes } from "@pbd/lib/fpl/stats/rivalryGrid"
import { describe, expect, it } from "vitest"

const entry = (entryApiId: number, leagueId: number, points: number[]) => ({
  entryApiId,
  leagueId,
  rows: points.map((eventPoints, index) => ({ event: index + 1, points: eventPoints })),
})

const gridFor = (leagueId: number, entries: ReturnType<typeof entry>[]) => {
  const grid = computePairwiseGrids(entries).find((candidate) => candidate.leagueId === leagueId)
  if (!grid) throw new Error("missing grid")
  return grid
}

describe("computePairwiseGrids", () => {
  it("builds a per-league matrix aligned to a dominance-sorted order", () => {
    const grid = gridFor(10, [
      entry(1, 10, [60, 60]),
      entry(2, 10, [50, 50]),
      entry(3, 10, [40, 55]),
    ])

    expect(grid.order[0]).toBe(1)
    expect(grid.cells[0]?.[1]).toMatchObject({ wins: 2, losses: 0 })
    expect(grid.cells[0]?.[0]).toMatchObject({ wins: 0, draws: 0, losses: 0 })
  })

  it("tracks the points margin between each pair from each side's point of view", () => {
    const grid = gridFor(10, [entry(1, 10, [60, 50]), entry(2, 10, [50, 50])])
    const oneIndex = grid.order.indexOf(1)
    const twoIndex = grid.order.indexOf(2)

    expect(grid.cells[oneIndex]?.[twoIndex]?.margin).toBe(10)
    expect(grid.cells[twoIndex]?.[oneIndex]?.margin).toBe(-10)
  })

  it("records identical scores as a draw for both sides", () => {
    const grid = gridFor(10, [entry(1, 10, [50]), entry(2, 10, [50])])

    expect(grid.cells[0]?.[1]).toEqual({ wins: 0, draws: 1, losses: 0, margin: 0 })
    expect(grid.cells[1]?.[0]).toEqual({ wins: 0, draws: 1, losses: 0, margin: 0 })
  })

  it("orders by head-to-head win rate, counting a draw as half a win", () => {
    const grid = gridFor(10, [
      entry(1, 10, [50, 50]),
      entry(2, 10, [50, 40]),
      entry(3, 10, [40, 60]),
    ])

    expect(grid.order).toEqual([1, 3, 2])
  })

  it("breaks a tied win rate on total points, then on entry id", () => {
    const grid = gridFor(10, [
      entry(4, 10, [60, 40]),
      entry(3, 10, [40, 70]),
      entry(2, 10, [55, 45]),
      entry(1, 10, [45, 55]),
    ])

    expect(grid.order).toEqual([3, 1, 2, 4])
  })

  it("ranks a boom-or-bust manager by weekly wins rather than total points", () => {
    const grid = gridFor(10, [
      entry(1, 10, [140, 10, 10]),
      entry(2, 10, [50, 50, 50]),
      entry(3, 10, [45, 45, 45]),
      entry(4, 10, [40, 40, 40]),
    ])

    expect(grid.order).toEqual([2, 3, 1, 4])
  })

  it("never compares managers across leagues", () => {
    const grids = computePairwiseGrids([entry(1, 10, [60]), entry(2, 99, [10])])

    expect(grids.map((grid) => grid.order)).toEqual([[1], [2]])
    expect(grids[0]?.cells).toEqual([[{ wins: 0, draws: 0, losses: 0, margin: 0 }]])
  })
})

describe("computeRivalExtremes", () => {
  it("finds the nemesis with the worst net record against you", () => {
    const grid = gridFor(10, [
      entry(1, 10, [60, 10, 60]),
      entry(2, 10, [50, 50, 50]),
      entry(3, 10, [70, 5, 5]),
    ])

    const forTwo = computeRivalExtremes(grid).find((extreme) => extreme.entryApiId === 2)

    expect(forTwo?.nemesisApiId).toBe(1)
    expect(forTwo?.nemesisRecord).toEqual({ wins: 1, draws: 0, losses: 2, margin: 20 })
  })

  it("breaks a tied record by whoever outscored you by more", () => {
    const grid = gridFor(10, [
      entry(1, 10, [40, 40]),
      entry(2, 10, [41, 41]),
      entry(3, 10, [90, 90]),
    ])

    const forOne = computeRivalExtremes(grid).find((extreme) => extreme.entryApiId === 1)

    expect(forOne?.nemesisApiId).toBe(3)
    expect(forOne?.nemesisRecord?.margin).toBe(-100)
  })
})
