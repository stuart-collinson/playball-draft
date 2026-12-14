import { PROCESSED_TRADE_STATE, TRANSACTION_KIND_BY_CODE } from "@pbd/lib/constants/Fpl"
import { buildTradeAcquisitions, isAcceptedPickup } from "@pbd/lib/fpl/stats/ownership"
import type { LeagueMoves, PlayerAcquisition } from "@pbd/types/playerHub.types"

type DatedAcquisition = {
  acquisition: PlayerAcquisition
  occurredAt: number
}

type OwnedPlayer = {
  elementId: number
  entryId: number
}

const draftAcquisitions = (
  { elementId, entryId }: OwnedPlayer,
  moves: LeagueMoves,
): DatedAcquisition[] =>
  moves.choices
    .filter((choice) => choice.element === elementId && choice.entry === entryId)
    .map((choice) => ({
      acquisition: {
        kind: "draft",
        event: moves.startEvent,
        round: choice.round,
        pick: choice.pick,
      },
      occurredAt: Date.parse(choice.choice_time),
    }))

const pickupAcquisitions = (
  { elementId, entryId }: OwnedPlayer,
  moves: LeagueMoves,
): DatedAcquisition[] =>
  moves.transactions
    .filter(isAcceptedPickup)
    .filter((transaction) => transaction.element_in === elementId && transaction.entry === entryId)
    .flatMap((transaction) => {
      const kind = TRANSACTION_KIND_BY_CODE[transaction.kind]
      if (!kind) return []
      return [
        {
          acquisition: { kind, event: transaction.event },
          occurredAt: Date.parse(transaction.added),
        },
      ]
    })

const tradeAcquisitions = (
  { elementId, entryId }: OwnedPlayer,
  moves: LeagueMoves,
): DatedAcquisition[] =>
  moves.trades
    .filter((trade) => trade.state === PROCESSED_TRADE_STATE)
    .flatMap((trade) =>
      buildTradeAcquisitions([trade])
        .filter((record) => record.element === elementId && record.entryId === entryId)
        .map((record) => ({
          acquisition: { kind: "trade" as const, event: record.event },
          occurredAt: Date.parse(trade.response_time),
        })),
    )

const isLaterThan = (candidate: DatedAcquisition, current: DatedAcquisition): boolean => {
  if (candidate.acquisition.event !== current.acquisition.event)
    return candidate.acquisition.event > current.acquisition.event
  return candidate.occurredAt > current.occurredAt
}

export const findLatestAcquisition = (
  owned: OwnedPlayer,
  moves: LeagueMoves,
): PlayerAcquisition | null =>
  [
    ...draftAcquisitions(owned, moves),
    ...pickupAcquisitions(owned, moves),
    ...tradeAcquisitions(owned, moves),
  ].reduce<DatedAcquisition | null>(
    (latest, candidate) => (latest && !isLaterThan(candidate, latest) ? latest : candidate),
    null,
  )?.acquisition ?? null
