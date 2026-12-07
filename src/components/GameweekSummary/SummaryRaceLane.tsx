import { PersonFace } from "@pbd/components/PersonFace/PersonFace"
import { cn } from "@pbd/lib/className"
import type { SummaryManager } from "@pbd/types/gameweekSummary.types"
import { Lock } from "lucide-react"
import { motion } from "motion/react"
import type { JSX } from "react"

type Props = {
  manager: SummaryManager
  positionOf: (points: number) => number
  trackClassName: string
  markerClassName: string
}

const percent = (value: number): string => `${value}%`

export const SummaryRaceLane = ({
  manager,
  positionOf,
  trackClassName,
  markerClassName,
}: Props): JSX.Element => {
  const start = positionOf(manager.points)
  const end = Math.max(start, positionOf(manager.projected))

  return (
    <motion.div layout className="flex h-6 items-center gap-2">
      <PersonFace slug={manager.slug} className="size-5 shrink-0 ring-0" />
      <span className="w-14 shrink-0 truncate text-xs font-semibold text-foreground">
        {manager.name}
      </span>
      <span className="w-5 shrink-0 text-right text-xs font-black tabular-nums text-foreground">
        {manager.points}
      </span>

      <div className="relative mx-1.5 h-full flex-1">
        <span className="absolute inset-x-0 top-1/2 h-px bg-border" />
        <motion.span
          className={cn("absolute top-1/2 h-2 -translate-y-1/2 rounded-full", trackClassName)}
          initial={false}
          animate={{ left: percent(start), width: percent(end - start) }}
        />
        <motion.span
          className={cn(
            "absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card",
            markerClassName,
          )}
          initial={false}
          animate={{ left: percent(start) }}
        />
      </div>

      <span className="flex w-5 shrink-0 justify-start text-xs font-semibold tabular-nums text-muted-foreground">
        {manager.toPlay > 0 ? manager.projected : <Lock className="size-3" aria-hidden="true" />}
      </span>
    </motion.div>
  )
}
