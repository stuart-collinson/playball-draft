"use client"

import { FilterSection } from "@pbd/components/Filters/FilterSection"
import { ToggleGroup, ToggleGroupItem } from "@pbd/components/ui/toggle-group"
import { FILTER_CHIP_PILL_CLASSES } from "@pbd/lib/constants/Pills"
import { POSITION_FILTERS } from "@pbd/lib/constants/PlayerHub"

type Props = {
  selected: string | null
  onSelect: (position: string | null) => void
}

const ALL_POSITIONS = "all"

export const PlayerPositionPicker = ({ selected, onSelect }: Props) => (
  <FilterSection title="Position">
    <ToggleGroup
      type="single"
      value={selected ?? ALL_POSITIONS}
      onValueChange={(value) => onSelect(value === ALL_POSITIONS || value === "" ? null : value)}
      spacing={2}
      aria-label="Position"
      className="w-full flex-wrap justify-start"
    >
      <ToggleGroupItem value={ALL_POSITIONS} className={FILTER_CHIP_PILL_CLASSES}>
        All
      </ToggleGroupItem>
      {POSITION_FILTERS.map((position) => (
        <ToggleGroupItem
          key={position.code}
          value={position.code}
          className={FILTER_CHIP_PILL_CLASSES}
        >
          {position.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  </FilterSection>
)
