"use client"

import { FilterSection } from "@pbd/components/Filters/FilterSection"
import { KitShirt } from "@pbd/components/KitShirt/KitShirt"
import { ToggleGroup, ToggleGroupItem } from "@pbd/components/ui/toggle-group"
import { FILTER_CHIP_PILL_CLASSES } from "@pbd/lib/constants/Pills"
import type { PlayerHubClub } from "@pbd/types/playerHub.types"

type Props = {
  clubs: PlayerHubClub[]
  selected: string | null
  onSelect: (club: string | null) => void
}

const ALL_CLUBS = "all"

const KIT_SIZE = 16

export const PlayerClubPicker = ({ clubs, selected, onSelect }: Props) => (
  <FilterSection title="Club">
    <ToggleGroup
      type="single"
      value={selected ?? ALL_CLUBS}
      onValueChange={(value) => onSelect(value === ALL_CLUBS || value === "" ? null : value)}
      spacing={2}
      aria-label="Club"
      className="w-full flex-wrap justify-start"
    >
      <ToggleGroupItem value={ALL_CLUBS} className={FILTER_CHIP_PILL_CLASSES}>
        All clubs
      </ToggleGroupItem>
      {clubs.map((club) => (
        <ToggleGroupItem
          key={club.shortName}
          value={club.shortName}
          className={FILTER_CHIP_PILL_CLASSES}
        >
          <KitShirt club={club.shortName} size={KIT_SIZE} />
          {club.name}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  </FilterSection>
)
