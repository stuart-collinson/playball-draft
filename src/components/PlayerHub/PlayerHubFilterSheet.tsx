"use client"

import { FilterSheet } from "@pbd/components/Filters/FilterSheet"
import { PersonPicker } from "@pbd/components/Filters/PersonPicker"
import { PlayerClubPicker } from "@pbd/components/PlayerHub/PlayerClubPicker"
import { PlayerPositionPicker } from "@pbd/components/PlayerHub/PlayerPositionPicker"
import { usePlayerHubFilters } from "@pbd/hooks/fpl/usePlayerHubFilters"
import { usePlayerSearchIndex } from "@pbd/hooks/fpl/usePlayerSearchIndex"
import { COMBINED_SCOPE } from "@pbd/lib/leagues"
import { leaguePeople } from "@pbd/lib/people"
import type { PlayerHubFilterActions } from "@pbd/types/playerHub.types"

type Props = {
  actions: PlayerHubFilterActions
  open: boolean
  onOpenChange: (open: boolean) => void
}

const OWNERS = leaguePeople(COMBINED_SCOPE)

export const PlayerHubFilterSheet = ({ actions, open, onOpenChange }: Props) => {
  const { data: index } = usePlayerSearchIndex()
  const { club, position, owner, hasActiveFilters } = usePlayerHubFilters()
  const { selectClub, selectPosition, selectOwner, clearFilters } = actions

  return (
    <FilterSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Filter players"
      description="Narrow the players by position, owner and club."
      submitLabel="Show players"
      canClear={hasActiveFilters}
      onClear={clearFilters}
    >
      <PlayerPositionPicker selected={position?.code ?? null} onSelect={selectPosition} />
      <PersonPicker
        title="Owner"
        people={OWNERS}
        selected={owner?.slug ?? null}
        onSelect={selectOwner}
      />
      <PlayerClubPicker
        clubs={index.clubs}
        selected={club?.shortName ?? null}
        onSelect={selectClub}
      />
    </FilterSheet>
  )
}
