import {
  normaliseForSearch,
  searchPlayers,
  toSearchablePlayers,
} from "@pbd/lib/fpl/playerHub/search"
import type { PlayerSearchEntry } from "@pbd/types/playerHub.types"
import { describe, expect, it } from "vitest"

const RESULT_LIMIT = 10

const entry = (id: number, webName: string, fullName: string): PlayerSearchEntry => ({
  id,
  webName,
  fullName,
  club: "CHE",
  position: "MID",
  totalPoints: 0,
})

const COLE_PALMER = entry(154, "Palmer", "Cole Palmer")
const ALEX_PALMER = entry(301, "Palmer", "Alex Palmer")
const ODEGAARD = entry(7, "Ødegaard", "Martin Ødegaard")
const GYOKERES = entry(8, "Gyökeres", "Viktor Gyökeres")
const TIMBER = entry(9, "J.Timber", "Jurriën Timber")
const ENZO = entry(10, "Enzo", "Enzo Fernández")
const PALHINHA = entry(11, "Palhinha", "João Palhinha")
const SALAH = entry(12, "M.Salah", "Mohamed Salah")

const searchIds = (players: PlayerSearchEntry[], query: string, limit = RESULT_LIMIT): number[] =>
  searchPlayers(toSearchablePlayers(players), query, limit).map((player) => player.id)

describe("normaliseForSearch", () => {
  it("strips accents that decompose into a base letter and a mark", () => {
    expect(normaliseForSearch("Gyökeres Fernández João")).toBe("gyokeres fernandez joao")
  })

  it("spells out letters that have no decomposed form", () => {
    expect(normaliseForSearch("Ødegaard Groß Kadıoğlu Đorđe")).toBe("odegaard gross kadioglu dorde")
  })

  it("turns punctuation into word breaks", () => {
    expect(normaliseForSearch("  J.Timber O'Reilly ")).toBe("j timber o reilly")
  })
})

describe("searchPlayers", () => {
  it("lists players in their given order when the query is blank", () => {
    expect(searchIds([COLE_PALMER, ODEGAARD, GYOKERES], "  ", 2)).toEqual([154, 7])
  })

  it("finds players typed without their accents", () => {
    expect(searchIds([COLE_PALMER, ODEGAARD, GYOKERES], "odegaard")).toEqual([7])
    expect(searchIds([COLE_PALMER, ODEGAARD, GYOKERES], "gyokeres")).toEqual([8])
  })

  it("finds a player by first and last name together", () => {
    expect(searchIds([ALEX_PALMER, COLE_PALMER], "cole palm")).toEqual([154])
  })

  it("finds a player by a name that is not their web name", () => {
    expect(searchIds([ENZO, TIMBER], "fernandez")).toEqual([10])
    expect(searchIds([ENZO, TIMBER], "timber")).toEqual([9])
  })

  it("ranks an exact name above a name prefix above a later word's prefix", () => {
    const namePrefix = entry(13, "Salahuddin", "Ali Salahuddin")
    const laterWordPrefix = entry(14, "Ali", "Ali Salahi")

    expect(searchIds([laterWordPrefix, namePrefix, SALAH], "salah")).toEqual([12, 13, 14])
  })

  it("treats a web name's initial as optional for an exact match", () => {
    expect(searchIds([COLE_PALMER, TIMBER], "timber")).toEqual([9])
    expect(searchIds([TIMBER, entry(16, "Timbers", "Ray Timbers")], "timber")).toEqual([9, 16])
  })

  it("keeps the given order between players matched equally well", () => {
    expect(searchIds([COLE_PALMER, ALEX_PALMER], "palmer")).toEqual([154, 301])
    expect(searchIds([ALEX_PALMER, COLE_PALMER], "palmer")).toEqual([301, 154])
  })

  it("matches inside a name once the query is long enough", () => {
    expect(searchIds([ODEGAARD, PALHINHA], "gaard")).toEqual([7])
    expect(searchIds([ODEGAARD, PALHINHA], "oreilly")).toEqual([])
  })

  it("does not match inside a name for a query shorter than three letters", () => {
    expect(searchIds([PALHINHA, COLE_PALMER], "al")).toEqual([])
  })

  it("puts whole-word matches ahead of matches inside a name", () => {
    const insideMatch = entry(15, "Dalpal", "Dalpal Dalpal")

    expect(searchIds([insideMatch, PALHINHA, COLE_PALMER], "pal")).toEqual([11, 154, 15])
  })

  it("returns no more players than the limit", () => {
    expect(searchIds([COLE_PALMER, ALEX_PALMER, PALHINHA], "pal", 2)).toEqual([154, 301])
  })

  it("returns nothing when no player matches", () => {
    expect(searchIds([COLE_PALMER, ODEGAARD], "zzz")).toEqual([])
  })
})
