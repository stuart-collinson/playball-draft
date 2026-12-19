"use client"

import { usePlayerSearchIndex } from "@pbd/hooks/fpl/usePlayerSearchIndex"
import { parsePlayerHubFilters } from "@pbd/lib/fpl/playerHub/filters"
import type { PlayerHubFilters } from "@pbd/types/playerHub.types"
import { useSearchParams } from "next/navigation"

type PlayerHubFilterState = PlayerHubFilters & {
  hasActiveFilters: boolean
}

export const usePlayerHubFilters = (): PlayerHubFilterState => {
  const searchParams = useSearchParams()
  const { data: index } = usePlayerSearchIndex()
  const filters = parsePlayerHubFilters((key) => searchParams.get(key), index.clubs)

  return {
    ...filters,
    hasActiveFilters: Boolean(filters.club || filters.position || filters.owner),
  }
}
