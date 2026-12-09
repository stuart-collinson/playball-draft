import { LEAGUE_IDS_IN_ORDER } from "@pbd/lib/constants/Fpl"
import { knownLeagueIdsInput } from "@pbd/server/routers/fpl/inputs"
import { describe, expect, it } from "vitest"

const UNKNOWN_LEAGUE_ID = 1

describe("knownLeagueIdsInput", () => {
  it("accepts every known league once", () => {
    const parsed = knownLeagueIdsInput.safeParse({ leagueIds: [...LEAGUE_IDS_IN_ORDER] })

    expect(parsed.success).toBe(true)
  })

  it("rejects a league asked for twice", () => {
    const [leagueId] = LEAGUE_IDS_IN_ORDER

    const parsed = knownLeagueIdsInput.safeParse({ leagueIds: [leagueId, leagueId] })

    expect(parsed.success).toBe(false)
  })

  it("rejects a league that isn't one of ours", () => {
    const parsed = knownLeagueIdsInput.safeParse({ leagueIds: [UNKNOWN_LEAGUE_ID] })

    expect(parsed.success).toBe(false)
  })
})
