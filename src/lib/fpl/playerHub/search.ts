import type {
  PlayerSearchEntry,
  PlayerSearchIndex,
  SearchablePlayer,
  SearchablePlayerIndex,
} from "@pbd/types/playerHub.types"

type PlayerMatch = {
  player: PlayerSearchEntry
  tier: number
  rank: number
}

const UNDECOMPOSABLE_LETTERS: Record<string, string> = {
  æ: "ae",
  ð: "d",
  đ: "d",
  ı: "i",
  ł: "l",
  ø: "o",
  œ: "oe",
  ß: "ss",
  þ: "th",
}

const UNDECOMPOSABLE_LETTER_PATTERN = /[æðđıłøœßþ]/g

const COMBINING_MARK_PATTERN = /\p{M}/gu

const NON_ALPHANUMERIC_RUN_PATTERN = /[^a-z0-9]+/g

const MIN_SUBSTRING_QUERY_LENGTH = 3

const MATCH_TIERS = {
  exactName: 0,
  namePrefix: 1,
  everyWordPrefix: 2,
  substring: 3,
} as const

export const normaliseForSearch = (text: string): string =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(COMBINING_MARK_PATTERN, "")
    .replace(UNDECOMPOSABLE_LETTER_PATTERN, (letter) => UNDECOMPOSABLE_LETTERS[letter] ?? letter)
    .replace(NON_ALPHANUMERIC_RUN_PATTERN, " ")
    .trim()

const withoutSpaces = (normalised: string): string => normalised.replaceAll(" ", "")

const withoutInitials = (normalised: string): string =>
  normalised
    .split(" ")
    .filter((word) => word.length > 1)
    .join(" ")

const toSearchablePlayers = (players: PlayerSearchEntry[]): SearchablePlayer[] =>
  players.map((player) => {
    const webName = normaliseForSearch(player.webName)
    const fullName = normaliseForSearch(player.fullName)
    const names = [...new Set([webName, withoutInitials(webName), fullName])]

    return {
      player,
      names,
      words: [...new Set(names.flatMap((name) => name.split(" ")))],
      compactNames: [withoutSpaces(webName), withoutSpaces(fullName)],
    }
  })

export const toSearchableIndex = (index: PlayerSearchIndex): SearchablePlayerIndex => ({
  players: toSearchablePlayers(index.players),
  clubs: index.clubs,
})

const matchTier = (candidate: SearchablePlayer, query: string, tokens: string[]): number | null => {
  if (candidate.names.includes(query)) return MATCH_TIERS.exactName
  if (candidate.names.some((name) => name.startsWith(query))) return MATCH_TIERS.namePrefix
  if (tokens.every((token) => candidate.words.some((word) => word.startsWith(token))))
    return MATCH_TIERS.everyWordPrefix

  const compactQuery = withoutSpaces(query)
  if (compactQuery.length < MIN_SUBSTRING_QUERY_LENGTH) return null
  if (candidate.compactNames.some((name) => name.includes(compactQuery)))
    return MATCH_TIERS.substring
  return null
}

export const searchPlayers = (
  candidates: SearchablePlayer[],
  rawQuery: string,
): PlayerSearchEntry[] => {
  const query = normaliseForSearch(rawQuery)
  if (!query) return candidates.map((candidate) => candidate.player)

  const tokens = query.split(" ")

  return candidates
    .flatMap((candidate, rank): PlayerMatch[] => {
      const tier = matchTier(candidate, query, tokens)
      return tier === null ? [] : [{ player: candidate.player, tier, rank }]
    })
    .sort((first, second) => first.tier - second.tier || first.rank - second.rank)
    .map((match) => match.player)
}
