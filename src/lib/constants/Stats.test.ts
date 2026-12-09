import { IS_VALID_STAT_SLUG, RETIRED_STAT_SLUGS } from "@pbd/lib/constants/Stats"
import { describe, expect, it } from "vitest"

describe("retired stat slugs", () => {
  it("never overlap a live stat, because their redirect would hide its page", () => {
    const stillLive = RETIRED_STAT_SLUGS.filter(IS_VALID_STAT_SLUG)

    expect(stillLive).toEqual([])
  })
})
