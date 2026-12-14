import { findLatestAcquisition } from "@pbd/lib/fpl/playerHub/ownerStory"
import type { DraftChoice, Trade, Transaction } from "@pbd/types/fpl.types"
import type { LeagueMoves } from "@pbd/types/playerHub.types"
import { describe, expect, it } from "vitest"

const PALMER = 154

const OWNER = 19443

const RIVAL = 19441

const choice = (overrides: Partial<DraftChoice>): DraftChoice => ({
  choice_time: "2026-08-20T20:01:33Z",
  element: PALMER,
  entry: OWNER,
  entry_name: "",
  id: 1,
  index: 3,
  draft: 1,
  league: 1,
  pick: 3,
  player_first_name: "",
  player_last_name: "",
  round: 1,
  seconds_to_pick: null,
  was_auto: false,
  ...overrides,
})

const transaction = (overrides: Partial<Transaction>): Transaction => ({
  added: "2026-09-01T12:00:00Z",
  element_in: PALMER,
  element_out: 999,
  entry: OWNER,
  event: 4,
  id: 1,
  index: null,
  kind: "w",
  priority: null,
  result: "a",
  note: null,
  ...overrides,
})

const trade = (overrides: Partial<Trade>): Trade => ({
  event: 9,
  id: 1,
  offered_entry: OWNER,
  received_entry: RIVAL,
  offer_time: "2026-10-01T12:00:00Z",
  response_time: "2026-10-01T13:00:00Z",
  state: "p",
  tradeitem_set: [{ element_in: PALMER, element_out: 999 }],
  ...overrides,
})

const moves = (overrides: Partial<LeagueMoves>): LeagueMoves => ({
  startEvent: 1,
  choices: [],
  transactions: [],
  trades: [],
  ...overrides,
})

const OWNED_PALMER = { elementId: PALMER, entryId: OWNER }

describe("findLatestAcquisition", () => {
  it("describes a player kept since the draft by round and pick", () => {
    const result = findLatestAcquisition(OWNED_PALMER, moves({ choices: [choice({})] }))

    expect(result).toEqual({ kind: "draft", event: 1, round: 1, pick: 3 })
  })

  it("dates a drafted player from the league's first gameweek", () => {
    const result = findLatestAcquisition(
      OWNED_PALMER,
      moves({ startEvent: 3, choices: [choice({})] }),
    )

    expect(result).toMatchObject({ kind: "draft", event: 3 })
  })

  it("names an accepted waiver and a free-agent signing by their kind", () => {
    const waiver = findLatestAcquisition(
      OWNED_PALMER,
      moves({ transactions: [transaction({ kind: "w", event: 6 })] }),
    )
    const freeAgent = findLatestAcquisition(
      OWNED_PALMER,
      moves({ transactions: [transaction({ kind: "f", event: 7 })] }),
    )

    expect(waiver).toEqual({ kind: "waiver", event: 6 })
    expect(freeAgent).toEqual({ kind: "freeAgent", event: 7 })
  })

  it("ignores waivers that were not accepted", () => {
    const result = findLatestAcquisition(
      OWNED_PALMER,
      moves({ transactions: [transaction({ result: "di" })] }),
    )

    expect(result).toBeNull()
  })

  it("takes the most recent stint when a player was drafted, dropped and picked up again", () => {
    const result = findLatestAcquisition(
      OWNED_PALMER,
      moves({ choices: [choice({})], transactions: [transaction({ kind: "f", event: 12 })] }),
    )

    expect(result).toEqual({ kind: "freeAgent", event: 12 })
  })

  it("breaks a same-gameweek tie by the later timestamp", () => {
    const result = findLatestAcquisition(
      OWNED_PALMER,
      moves({
        transactions: [
          transaction({ kind: "f", event: 8, added: "2026-10-02T09:00:00Z" }),
          transaction({ kind: "w", event: 8, added: "2026-10-01T09:00:00Z" }),
        ],
      }),
    )

    expect(result).toEqual({ kind: "freeAgent", event: 8 })
  })

  it("credits the offering manager with the player they asked for in a trade", () => {
    const result = findLatestAcquisition(OWNED_PALMER, moves({ trades: [trade({})] }))

    expect(result).toEqual({ kind: "trade", event: 9 })
  })

  it("credits the receiving manager with the player they were offered in a trade", () => {
    const result = findLatestAcquisition(
      { elementId: PALMER, entryId: RIVAL },
      moves({ trades: [trade({ tradeitem_set: [{ element_in: 999, element_out: PALMER }] })] }),
    )

    expect(result).toEqual({ kind: "trade", event: 9 })
  })

  it("ignores trades that were never processed", () => {
    const result = findLatestAcquisition(OWNED_PALMER, moves({ trades: [trade({ state: "o" })] }))

    expect(result).toBeNull()
  })

  it("ignores moves by other managers and for other players", () => {
    const result = findLatestAcquisition(
      OWNED_PALMER,
      moves({
        choices: [choice({ entry: RIVAL })],
        transactions: [transaction({ element_in: 1 }), transaction({ entry: RIVAL })],
      }),
    )

    expect(result).toBeNull()
  })
})
