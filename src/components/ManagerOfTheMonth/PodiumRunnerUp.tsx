import { PodiumPlinth } from "@pbd/components/ManagerOfTheMonth/PodiumPlinth"
import { StackedFaces } from "@pbd/components/ManagerOfTheMonth/StackedFaces"
import { cn } from "@pbd/lib/className"
import { jointNamesLabel } from "@pbd/lib/fpl/stats/managerOfTheMonth"
import type { PodiumStep } from "@pbd/types/managerOfTheMonth.types"
import type { JSX } from "react"

type RunnerUpPlace = "second" | "third"

type Props = {
  step: PodiumStep
  place: RunnerUpPlace
}

const PLACE_CLASSES: Record<RunnerUpPlace, { step: string; face: string; plinth: string }> = {
  second: {
    step: "[--motm-step:var(--color-motm-silver)]",
    face: "ring-motm-silver",
    plinth: "h-14",
  },
  third: {
    step: "[--motm-step:var(--color-motm-bronze)]",
    face: "ring-motm-bronze",
    plinth: "h-10",
  },
}

const RUNNER_UP_CIRCLES = 2

export const PodiumRunnerUp = ({ step, place }: Props): JSX.Element => {
  const classes = PLACE_CLASSES[place]
  const isShared = step.managers.length > 1

  return (
    <div className={cn("flex min-w-0 flex-col items-center text-center", classes.step)}>
      <StackedFaces
        managers={step.managers}
        maxCircles={RUNNER_UP_CIRCLES}
        faceClassName={cn("border-0 ring-2", isShared ? "size-11" : "size-14", classes.face)}
        loading="eager"
      />
      <p
        className={cn(
          "mt-2 max-w-full font-bold leading-tight text-foreground",
          isShared ? "line-clamp-2 text-xs" : "truncate text-sm",
        )}
      >
        {jointNamesLabel(step.managers.map((manager) => manager.managerName))}
      </p>
      <p className="text-lg font-black tabular-nums leading-tight text-(--motm-step)">
        {step.points}
      </p>
      <PodiumPlinth rank={step.rank} className={classes.plinth} />
    </div>
  )
}
