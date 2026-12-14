import type { LeagueSlug } from "@pbd/lib/constants/Fpl"
import type { OwnerPlaceholderCopy, UnownedStatus } from "@pbd/types/playerHub.types"

export const PLAYER_HUB_PARAMS = {
  query: "q",
  player: "player",
} as const

export const PUSHED_PLAYER_ENTRY_KEY = "playerHubPushedPlayer"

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

export const OWNER_PLACEHOLDER_COPY: Record<UnownedStatus, OwnerPlaceholderCopy> = {
  freeAgent: { badge: "FA", title: "Free agent", caption: "Up for grabs" },
  onWaivers: { badge: "W", title: "On waivers", caption: "Waiver claim only" },
  unknown: { badge: "?", title: "Owner unknown", caption: "FPL didn't say" },
}
