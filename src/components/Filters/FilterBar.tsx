import { Badge } from "@pbd/components/ui/badge"
import { Button } from "@pbd/components/ui/button"
import type { ActiveFilter } from "@pbd/types/filters.types"
import { SlidersHorizontal, X } from "lucide-react"

type Props = {
  activeFilters: ActiveFilter[]
  onOpen: () => void
}

export const FilterBar = ({ activeFilters, onOpen }: Props) => (
  <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
    <Button
      variant="outline"
      size="sm"
      onClick={onOpen}
      className="shrink-0 rounded-full font-semibold"
    >
      <SlidersHorizontal className="text-muted-foreground" />
      Filters
      {activeFilters.length > 0 && (
        <Badge className="size-5 justify-center rounded-full px-0 text-[11px] font-bold tabular-nums">
          {activeFilters.length}
        </Badge>
      )}
    </Button>

    {activeFilters.map((filter) => (
      <Badge
        key={filter.key}
        asChild
        variant="outline"
        className="h-9 shrink-0 gap-1.5 rounded-full border-primary/35 bg-primary/15 pr-2.5 pl-3.5 text-xs font-semibold text-primary hover:bg-primary/20"
      >
        <button
          type="button"
          aria-label={`Remove ${filter.label} filter`}
          onClick={filter.onRemove}
        >
          {filter.label}
          <X />
        </button>
      </Badge>
    ))}

    {activeFilters.length === 0 && (
      <span className="shrink-0 text-muted-foreground text-xs">Showing everything</span>
    )}
  </div>
)
