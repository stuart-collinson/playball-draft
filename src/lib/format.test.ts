import { fmtDate, plural } from "@pbd/lib/format"
import { describe, expect, it } from "vitest"

describe("fmtDate", () => {
  it("formats an ISO timestamp as day/month/year", () => {
    expect(fmtDate("2026-09-01T18:30:00.000Z")).toBe("01/09/2026")
  })

  it("pins to UK time so a late summer evening rolls into the next day", () => {
    expect(fmtDate("2026-08-31T23:30:00.000Z")).toBe("01/09/2026")
  })

  it("stays on the same day in winter when UK time is UTC", () => {
    expect(fmtDate("2026-12-31T23:30:00.000Z")).toBe("31/12/2026")
  })
})

describe("plural", () => {
  it("keeps the word singular for exactly one", () => {
    expect(plural(1, "save")).toBe("1 save")
  })

  it("adds an s for zero and for more than one", () => {
    expect([plural(0, "goal"), plural(12, "goal")]).toEqual(["0 goals", "12 goals"])
  })

  it("uses the given plural for words that don't just take an s", () => {
    expect([plural(1, "match", "matches"), plural(3, "match", "matches")]).toEqual([
      "1 match",
      "3 matches",
    ])
  })
})
