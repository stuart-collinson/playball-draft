import { parsePlayerParam } from "@pbd/lib/fpl/playerHub/params"
import { describe, expect, it } from "vitest"

describe("parsePlayerParam", () => {
  it("reads a positive whole number", () => {
    expect(parsePlayerParam("154")).toBe(154)
  })

  it.each([null, undefined, "", "0", "-4", "1.5", "abc", ["154"]])(
    "rejects %j as a player id",
    (value) => {
      expect(parsePlayerParam(value)).toBeNull()
    },
  )
})
