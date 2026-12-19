"use client"

import { FilterBar } from "@pbd/components/Filters/FilterBar"
import { PlayerHubFilterSheet } from "@pbd/components/PlayerHub/PlayerHubFilterSheet"
import { usePlayerHubFilters } from "@pbd/hooks/fpl/usePlayerHubFilters"
import type { ActiveFilter } from "@pbd/types/filters.types"
import type { PlayerHubFilterActions } from "@pbd/types/playerHub.types"
import { useState } from "react"

type Props = {
  actions: PlayerHubFilterActions
}

export const PlayerHubFilterBar = ({ actions }: Props) => {
  const { club, position, owner } = usePlayerHubFilters()
  const { selectClub, selectPosition, selectOwner } = actions
  const [isSheetOpen, setSheetOpen] = useState(false)

  const active: ActiveFilter[] = [
    ...(position
      ? [{ key: "position", label: position.label, onRemove: () => selectPosition(null) }]
      : []),
    ...(owner ? [{ key: "owner", label: owner.label, onRemove: () => selectOwner(null) }] : []),
    ...(club ? [{ key: "club", label: club.name, onRemove: () => selectClub(null) }] : []),
  ]

  return (
    <>
      <FilterBar activeFilters={active} onOpen={() => setSheetOpen(true)} />
      <PlayerHubFilterSheet actions={actions} open={isSheetOpen} onOpenChange={setSheetOpen} />
    </>
  )
}
