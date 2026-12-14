import type { LeagueSlug } from "@pbd/lib/constants/Fpl"

export const PLAYER_HUB_PARAMS = {
  query: "q",
  player: "player",
} as const

export const OWNER_CARD_STYLES: Record<LeagueSlug, { card: string; label: string; ring: string }> =
  {
    premiership: {
      card: "border-prem-600/40 bg-prem-900/40",
      label: "text-prem-400",
      ring: "ring-prem-500/70",
    },
    championship: {
      card: "border-champ-600/40 bg-champ-900/40",
      label: "text-champ-400",
      ring: "ring-champ-500/70",
    },
  }
