import { Skeleton } from "@pbd/components/ui/skeleton"
import { skeletonKeys } from "@pbd/lib/skeletonKeys"
import type { JSX } from "react"

const OWNER_SLOTS = skeletonKeys("player-owner", 2)

const FORM_SLOTS = skeletonKeys("player-form", 5)

const FIXTURE_SLOTS = skeletonKeys("player-fixture", 3)

const STAT_SLOTS = skeletonKeys("player-stat", 16)

export const PlayerProfileSkeleton = (): JSX.Element => (
  <div className="flex flex-col gap-4" aria-busy="true">
    <div className="flex flex-col gap-2">
      <Skeleton className="h-2.5 w-14" />
      <div className="grid grid-cols-2 gap-2">
        {OWNER_SLOTS.map((slot) => (
          <Skeleton key={slot} className="h-36 rounded-2xl" />
        ))}
      </div>
    </div>
    <div className="flex flex-col gap-2">
      <Skeleton className="h-2.5 w-20" />
      <div className="grid grid-cols-5 gap-1.5">
        {FORM_SLOTS.map((slot) => (
          <Skeleton key={slot} className="h-14 rounded-lg" />
        ))}
      </div>
    </div>
    <div className="flex flex-col gap-2">
      <Skeleton className="h-2.5 w-20" />
      <div className="grid grid-cols-3 gap-1.5">
        {FIXTURE_SLOTS.map((slot) => (
          <Skeleton key={slot} className="h-10 rounded-lg" />
        ))}
      </div>
    </div>
    <div className="flex flex-col gap-2">
      <Skeleton className="h-2.5 w-14" />
      <div className="grid grid-cols-4 gap-1.5">
        {STAT_SLOTS.map((slot) => (
          <Skeleton key={slot} className="h-12 rounded-lg" />
        ))}
      </div>
    </div>
  </div>
)
