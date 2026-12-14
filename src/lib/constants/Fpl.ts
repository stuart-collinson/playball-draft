import type { TransactionKind } from "@pbd/types/fpl.types"

export const LEAGUE_IDS = {
  PREMIERSHIP: 4683,
  CHAMPIONSHIP: 18956,
} as const

export type LeagueSlug = "premiership" | "championship"

export const LEAGUE_SLUGS: LeagueSlug[] = ["premiership", "championship"]

export const LEAGUE_SLUG_TO_ID: Record<LeagueSlug, number> = {
  premiership: LEAGUE_IDS.PREMIERSHIP,
  championship: LEAGUE_IDS.CHAMPIONSHIP,
}

export const LEAGUE_IDS_IN_ORDER = LEAGUE_SLUGS.map((slug) => LEAGUE_SLUG_TO_ID[slug])

export const LEAGUE_LABELS: Record<LeagueSlug, string> = {
  premiership: "Premiership",
  championship: "Championship",
}

export const LEAGUE_ABBREVIATIONS: Record<LeagueSlug, string> = {
  premiership: "PREM",
  championship: "CHAMP",
}

export const LEAGUE_PILL_ACTIVE_CLASSES: Record<LeagueSlug, string> = {
  premiership: "data-[state=on]:bg-prem-900 data-[state=on]:text-prem-400",
  championship: "data-[state=on]:bg-champ-900 data-[state=on]:text-champ-400",
}

export const IS_VALID_LEAGUE_SLUG = (slug: string): slug is LeagueSlug =>
  slug === "premiership" || slug === "championship"

const FPL_DRAFT_BASE = "https://draft.premierleague.com/api"

export const FPL_ENDPOINTS = {
  leagueDetails: (id: number) => `${FPL_DRAFT_BASE}/league/${id}/details`,
  draftChoices: (id: number) => `${FPL_DRAFT_BASE}/draft/${id}/choices`,
  transactions: (id: number) => `${FPL_DRAFT_BASE}/draft/league/${id}/transactions`,
  trades: (id: number) => `${FPL_DRAFT_BASE}/draft/league/${id}/trades`,
  bootstrapStatic: () => `${FPL_DRAFT_BASE}/bootstrap-static`,
  game: () => `${FPL_DRAFT_BASE}/game`,
  entryHistory: (entryId: number) => `${FPL_DRAFT_BASE}/entry/${entryId}/history`,
  entryEventPicks: (entryId: number, eventId: number) =>
    `${FPL_DRAFT_BASE}/entry/${entryId}/event/${eventId}`,
  elementSummary: (elementId: number) => `${FPL_DRAFT_BASE}/element-summary/${elementId}`,
  eventLive: (eventId: number) => `${FPL_DRAFT_BASE}/event/${eventId}/live`,
  elementStatus: (leagueId: number) => `${FPL_DRAFT_BASE}/league/${leagueId}/element-status`,
} as const

export const PROCESSED_TRADE_STATE = "p"

export const ON_WAIVERS_ELEMENT_STATUS = "w"

export const TRANSACTION_KIND_BY_CODE: Record<string, TransactionKind> = {
  w: "waiver",
  f: "freeAgent",
}

const NAV_SECTIONS = ["home", "leagues", "gameweek", "transactions", "extra"] as const

export type NavSection = (typeof NAV_SECTIONS)[number]

export const EXTRA_SECTIONS = [
  "extra",
  "admin",
  "awards",
  "forfeits",
  "luck-of-the-week",
  "picks",
  "player-hub",
  "spin-the-wheel",
  "stats",
]

export const LAST_GAMEWEEK = 38 as const

export const FPL_IDLE_PROCESSING_STATUS = "n"

export const GOALKEEPER_ELEMENT_TYPE = 1

export const DEFENDER_ELEMENT_TYPE = 2

const MIDFIELDER_ELEMENT_TYPE = 3

const FORWARD_ELEMENT_TYPE = 4

export const FORMATION_LIMITS: Record<number, { min: number; max: number }> = {
  [GOALKEEPER_ELEMENT_TYPE]: { min: 1, max: 1 },
  [DEFENDER_ELEMENT_TYPE]: { min: 3, max: 5 },
  [MIDFIELDER_ELEMENT_TYPE]: { min: 2, max: 5 },
  [FORWARD_ELEMENT_TYPE]: { min: 1, max: 3 },
}

export const PICKS_DISPLAY_COUNT = 120 as const

export const POSITION_LABELS: Record<number, string> = {
  1: "GK",
  2: "DEF",
  3: "MID",
  4: "FWD",
}
