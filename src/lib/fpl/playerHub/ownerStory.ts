import { PROCESSED_TRADE_STATE, TRANSACTION_KIND_BY_CODE } from "@pbd/lib/constants/Fpl"
import {
  type OwnershipRecord,
  buildTradeAcquisitions,
  buildTradeDrops,
  isAcceptedPickup,
} from "@pbd/lib/fpl/stats/ownership"
import type { Trade, Transaction } from "@pbd/types/fpl.types"
import type { LeagueMoves, PlayerAcquisition } from "@pbd/types/playerHub.types"

type DatedMove = {
  event: number
  occurredAt: number
}

type DatedAcquisition = DatedMove & {
  acquisition: PlayerAcquisition
}

type OwnedPlayer = {
  elementId: number
  entryId: number
}

type TradeSide = (trades: Trade[]) => OwnershipRecord[]

const dateAcquisition = (acquisition: PlayerAcquisition, occurredAt: string): DatedAcquisition => ({
  acquisition,
  event: acquisition.event,
  occurredAt: Date.parse(occurredAt),
})

const draftAcquisitions = (
  { elementId, entryId }: OwnedPlayer,
  moves: LeagueMoves,
): DatedAcquisition[] =>
  moves.choices
    .filter((choice) => choice.element === elementId && choice.entry === entryId)
    .map((choice) =>
      dateAcquisition(
        { kind: "draft", event: moves.startEvent, round: choice.round, pick: choice.pick },
        choice.choice_time,
      ),
    )

const acceptedPickupsBy = (entryId: number, moves: LeagueMoves): Transaction[] =>
  moves.transactions.filter(isAcceptedPickup).filter((transaction) => transaction.entry === entryId)

const pickupAcquisitions = (
  { elementId, entryId }: OwnedPlayer,
  moves: LeagueMoves,
): DatedAcquisition[] =>
  acceptedPickupsBy(entryId, moves)
    .filter((transaction) => transaction.element_in === elementId)
    .flatMap((transaction) => {
      const kind = TRANSACTION_KIND_BY_CODE[transaction.kind]
      if (!kind) return []
      return [dateAcquisition({ kind, event: transaction.event }, transaction.added)]
    })

const pickupReleases = ({ elementId, entryId }: OwnedPlayer, moves: LeagueMoves): DatedMove[] =>
  acceptedPickupsBy(entryId, moves)
    .filter((transaction) => transaction.element_out === elementId)
    .map((transaction) => ({ event: transaction.event, occurredAt: Date.parse(transaction.added) }))

const tradeMoves = (
  { elementId, entryId }: OwnedPlayer,
  moves: LeagueMoves,
  side: TradeSide,
): DatedMove[] =>
  moves.trades
    .filter((trade) => trade.state === PROCESSED_TRADE_STATE)
    .filter((trade) =>
      side([trade]).some((record) => record.element === elementId && record.entryId === entryId),
    )
    .map((trade) => ({ event: trade.event, occurredAt: Date.parse(trade.response_time) }))

const tradeAcquisitions = (owned: OwnedPlayer, moves: LeagueMoves): DatedAcquisition[] =>
  tradeMoves(owned, moves, buildTradeAcquisitions).map((move) => ({
    ...move,
    acquisition: { kind: "trade", event: move.event },
  }))

const isLaterThan = (candidate: DatedMove, current: DatedMove): boolean => {
  if (candidate.event !== current.event) return candidate.event > current.event
  return candidate.occurredAt > current.occurredAt
}

const latestOf = <Move extends DatedMove>(datedMoves: Move[]): Move | null =>
  datedMoves.reduce<Move | null>(
    (latest, candidate) => (latest && !isLaterThan(candidate, latest) ? latest : candidate),
    null,
  )

export const findCurrentAcquisition = (
  owned: OwnedPlayer,
  moves: LeagueMoves,
): PlayerAcquisition | null => {
  const acquisition = latestOf([
    ...draftAcquisitions(owned, moves),
    ...pickupAcquisitions(owned, moves),
    ...tradeAcquisitions(owned, moves),
  ])
  if (!acquisition) return null

  const release = latestOf([
    ...pickupReleases(owned, moves),
    ...tradeMoves(owned, moves, buildTradeDrops),
  ])
  if (release && !isLaterThan(acquisition, release)) return null

  return acquisition.acquisition
}
