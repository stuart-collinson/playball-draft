import { SkeletonText } from "@pbd/components/SkeletonText/SkeletonText"
import { TableSkeleton } from "@pbd/components/TableSkeleton/TableSkeleton"
import { Skeleton } from "@pbd/components/ui/skeleton"
import { countParticipants } from "@pbd/lib/constants/Participants"
import type { JSX } from "react"

type Props = {
  leagueIds: number[]
}

export const ManagerOfTheMonthSkeleton = ({ leagueIds }: Props): JSX.Element => (
  <div className="flex flex-col gap-4">
    <div className="flex items-center justify-between gap-3">
      <Skeleton className="size-9 rounded-md" />
      <div className="flex flex-col items-center gap-1">
        <SkeletonText className="w-24 text-lg" />
        <SkeletonText className="w-14 text-xs" />
      </div>
      <Skeleton className="size-9 rounded-md" />
    </div>
    <TableSkeleton rowCount={countParticipants(leagueIds)} />
  </div>
)
