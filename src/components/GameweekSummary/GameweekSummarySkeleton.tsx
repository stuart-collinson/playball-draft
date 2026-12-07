import { Skeleton } from "@pbd/components/ui/skeleton"
import { skeletonKeys } from "@pbd/lib/skeletonKeys"
import type { JSX } from "react"

const SKELETON_ROWS = 4

const LANE_KEYS = skeletonKeys("summary-lane", SKELETON_ROWS)

const ROW_KEYS = skeletonKeys("summary-row", SKELETON_ROWS)

export const GameweekSummarySkeleton = (): JSX.Element => (
  <div className="flex flex-col gap-3" aria-busy="true" aria-label="Loading the summary">
    <div className="flex flex-col gap-2 rounded-2xl border bg-muted/20 p-3">
      <Skeleton className="h-4 w-28" />
      {LANE_KEYS.map((key) => (
        <div key={key} className="flex h-5 items-center gap-2">
          <Skeleton className="size-5 rounded-full" />
          <Skeleton className="h-3 w-14" />
          <Skeleton className="h-2 flex-1 rounded-full" />
        </div>
      ))}
    </div>

    <div className="divide-y overflow-hidden rounded-2xl border">
      {ROW_KEYS.map((key) => (
        <div key={key} className="flex gap-2.5 px-3 py-2.5">
          <Skeleton className="size-9 shrink-0 rounded-full" />
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-5/6" />
          </div>
        </div>
      ))}
    </div>
  </div>
)
