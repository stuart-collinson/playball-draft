import { SkeletonText } from "@pbd/components/SkeletonText/SkeletonText"
import { TableSkeleton } from "@pbd/components/TableSkeleton/TableSkeleton"
import { Skeleton } from "@pbd/components/ui/skeleton"
import { cn } from "@pbd/lib/className"
import { countParticipants } from "@pbd/lib/constants/Participants"
import type { JSX } from "react"

type Props = {
  leagueIds: number[]
}

type StepSkeletonProps = {
  faceClassName: string
  plinthClassName: string
}

const StepSkeleton = ({ faceClassName, plinthClassName }: StepSkeletonProps): JSX.Element => (
  <div className="flex flex-col items-center gap-2">
    <Skeleton className={cn("rounded-full", faceClassName)} />
    <SkeletonText className="w-16 text-sm" />
    <Skeleton className={cn("w-full rounded-b-none rounded-t-2xl", plinthClassName)} />
  </div>
)

export const ManagerOfTheMonthSkeleton = ({ leagueIds }: Props): JSX.Element => (
  <div className="flex flex-col gap-4">
    <div className="overflow-hidden rounded-3xl border border-border bg-card">
      <div className="flex items-center justify-between gap-3 px-3 pt-3">
        <Skeleton className="size-11 rounded-full" />
        <div className="flex flex-col items-center gap-1">
          <SkeletonText className="w-28 text-lg" />
          <SkeletonText className="w-16 text-[10px]" />
        </div>
        <Skeleton className="size-11 rounded-full" />
      </div>
      <div className="grid grid-cols-[1fr_1.5fr_1fr] items-end gap-1.5 px-3 pt-6">
        <StepSkeleton faceClassName="size-14" plinthClassName="h-24" />
        <StepSkeleton faceClassName="size-27" plinthClassName="h-36" />
        <StepSkeleton faceClassName="size-14" plinthClassName="h-20" />
      </div>
    </div>
    <TableSkeleton rowCount={countParticipants(leagueIds)} />
  </div>
)
