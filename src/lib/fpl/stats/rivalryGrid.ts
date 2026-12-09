type RivalryEntryInput = {
  entryApiId: number
  leagueId: number
  rows: { event: number; points: number }[]
}

type PairwiseCell = { wins: number; draws: number; losses: number; margin: number }

type PairwiseGrid = {
  leagueId: number
  order: number[]
  cells: PairwiseCell[][]
}

type RivalExtreme = {
  entryApiId: number
  nemesisApiId: number | null
  nemesisRecord: PairwiseCell | null
}

type Rival = { apiId: number; cell: PairwiseCell; net: number }

const HALF_WIN = 0.5

const groupByLeague = (entries: RivalryEntryInput[]): Map<number, RivalryEntryInput[]> => {
  const byLeague = new Map<number, RivalryEntryInput[]>()
  for (const entry of entries) {
    const group = byLeague.get(entry.leagueId) ?? []
    group.push(entry)
    byLeague.set(entry.leagueId, group)
  }
  return byLeague
}

const headToHead = (own: Map<number, number>, theirs: Map<number, number>): PairwiseCell => {
  const cell: PairwiseCell = { wins: 0, draws: 0, losses: 0, margin: 0 }
  for (const [event, ownPoints] of own) {
    const theirPoints = theirs.get(event)
    if (theirPoints === undefined) continue
    if (ownPoints > theirPoints) cell.wins++
    else if (ownPoints < theirPoints) cell.losses++
    else cell.draws++
    cell.margin += ownPoints - theirPoints
  }
  return cell
}

const winRate = (cells: PairwiseCell[]): number => {
  const wins = cells.reduce((sum, cell) => sum + cell.wins, 0)
  const draws = cells.reduce((sum, cell) => sum + cell.draws, 0)
  const games = cells.reduce((sum, cell) => sum + cell.wins + cell.draws + cell.losses, 0)
  return games === 0 ? 0 : (wins + draws * HALF_WIN) / games
}

const buildLeagueGrid = (leagueId: number, group: RivalryEntryInput[]): PairwiseGrid => {
  const pointsByEntry = new Map(
    group.map((entry) => [
      entry.entryApiId,
      new Map(entry.rows.map((row) => [row.event, row.points])),
    ]),
  )
  const pointsOf = (entryApiId: number): Map<number, number> =>
    pointsByEntry.get(entryApiId) ?? new Map()
  const recordAgainst = (entryApiId: number, opponentApiId: number): PairwiseCell =>
    entryApiId === opponentApiId
      ? { wins: 0, draws: 0, losses: 0, margin: 0 }
      : headToHead(pointsOf(entryApiId), pointsOf(opponentApiId))

  const winRates = new Map(
    group.map((entry) => [
      entry.entryApiId,
      winRate(group.map((opponent) => recordAgainst(entry.entryApiId, opponent.entryApiId))),
    ]),
  )
  const totals = new Map(
    group.map((entry) => [entry.entryApiId, entry.rows.reduce((sum, row) => sum + row.points, 0)]),
  )

  const order = [...group]
    .sort(
      (first, second) =>
        (winRates.get(second.entryApiId) ?? 0) - (winRates.get(first.entryApiId) ?? 0) ||
        (totals.get(second.entryApiId) ?? 0) - (totals.get(first.entryApiId) ?? 0) ||
        first.entryApiId - second.entryApiId,
    )
    .map((entry) => entry.entryApiId)

  return {
    leagueId,
    order,
    cells: order.map((rowId) => order.map((colId) => recordAgainst(rowId, colId))),
  }
}

export const computePairwiseGrids = (entries: RivalryEntryInput[]): PairwiseGrid[] =>
  [...groupByLeague(entries)].map(([leagueId, group]) => buildLeagueGrid(leagueId, group))

export const computeRivalExtremes = (grid: PairwiseGrid): RivalExtreme[] =>
  grid.order.map((entryApiId, rowIndex) => {
    let nemesis: Rival | null = null

    for (const [colIndex, opponentApiId] of grid.order.entries()) {
      if (opponentApiId === entryApiId) continue
      const cell = grid.cells[rowIndex]?.[colIndex]
      if (!cell) continue
      const net = cell.wins - cell.losses
      const beatsCurrent =
        nemesis === null ||
        net < nemesis.net ||
        (net === nemesis.net && cell.margin < nemesis.cell.margin)
      if (beatsCurrent) nemesis = { apiId: opponentApiId, cell, net }
    }

    return {
      entryApiId,
      nemesisApiId: nemesis ? nemesis.apiId : null,
      nemesisRecord: nemesis ? nemesis.cell : null,
    }
  })
