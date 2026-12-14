import { Skeleton } from "@pbd/components/ui/skeleton"
import { skeletonKeys } from "@pbd/lib/skeletonKeys"
import type { JSX } from "react"

const ROW_SLOTS = skeletonKeys("player-search-row", 10)

export const PlayerSearchSkeleton = (): JSX.Element => (
  <div className="flex flex-col gap-4">
    <Skeleton className="h-12 w-full rounded-xl" />
    <div className="flex flex-col gap-2.5">
      <Skeleton className="h-2.5 w-20" />
      <ul className="divide-y divide-border/60 overflow-hidden rounded-2xl border border-border/60 bg-card">
        {ROW_SLOTS.map((slot) => (
          <li key={slot} className="flex items-center gap-3 px-3 py-2.5">
            <Skeleton className="size-10 shrink-0 rounded-full" />
            <div className="flex flex-1 flex-col gap-1.5">
              <Skeleton className="h-3.5 w-1/3" />
              <Skeleton className="h-3 w-1/2" />
            </div>
            <div className="flex flex-col items-end gap-1.5">
              <Skeleton className="h-3.5 w-10" />
              <Skeleton className="h-2.5 w-14" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  </div>
)
