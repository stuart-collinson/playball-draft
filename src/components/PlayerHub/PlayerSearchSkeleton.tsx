import { PlayerResultListSkeleton } from "@pbd/components/PlayerHub/PlayerResultListSkeleton"
import { Skeleton } from "@pbd/components/ui/skeleton"

export const PlayerSearchSkeleton = () => (
  <div className="flex flex-col gap-4">
    <Skeleton className="h-12 w-full rounded-xl" />
    <Skeleton className="h-8 w-24 rounded-full" />
    <PlayerResultListSkeleton />
  </div>
)
