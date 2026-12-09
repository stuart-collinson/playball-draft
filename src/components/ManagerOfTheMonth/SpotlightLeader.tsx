import { PodiumPlinth } from "@pbd/components/ManagerOfTheMonth/PodiumPlinth"
import { StackedFaces } from "@pbd/components/ManagerOfTheMonth/StackedFaces"
import { cn } from "@pbd/lib/className"
import { jointNamesLabel } from "@pbd/lib/fpl/stats/managerOfTheMonth"
import type { PodiumStep } from "@pbd/types/managerOfTheMonth.types"
import { Crown } from "lucide-react"
import type { JSX } from "react"

type Props = {
  step: PodiumStep
  lead: number | null
  isCrowned: boolean
  isLive: boolean
}

const LEADER_CIRCLES = 3

const PAIR = 2

const titleOf = (isCrowned: boolean, isJoint: boolean): string => {
  if (isCrowned) return isJoint ? "Joint Managers of the Month" : "Manager of the Month"
  return isJoint ? "Joint leaders" : "Leading"
}

export const SpotlightLeader = ({ step, lead, isCrowned, isLive }: Props): JSX.Element => {
  const isJoint = step.managers.length > 1
  const isPair = step.managers.length === PAIR
  const [leader] = step.managers

  return (
    <div className="flex min-w-0 flex-col items-center text-center [--motm-step:var(--motm-accent)]">
      <div
        className={cn(
          "relative flex items-center justify-center",
          isJoint ? "h-30 w-full" : "size-36",
        )}
      >
        <span
          aria-hidden
          className="motm-halo absolute -inset-3 rounded-full motion-safe:animate-motm-glow"
        />
        {!isJoint && (
          <span
            aria-hidden
            className="motm-ring absolute inset-2.5 rounded-full motion-safe:animate-motm-orbit"
          />
        )}
        <StackedFaces
          managers={step.managers}
          maxCircles={LEADER_CIRCLES}
          faceClassName={cn(
            "relative border-0",
            isJoint ? "ring-[3px] ring-(--motm-accent)" : "size-27 ring-4 ring-motm-stage",
            isJoint && (isPair ? "size-20" : "size-16"),
          )}
          loading="eager"
        />
        {isCrowned && (
          <Crown
            aria-hidden
            className="absolute -top-2.5 left-1/2 size-9 -translate-x-1/2 rotate-[-8deg] fill-motm-gold text-motm-gold drop-shadow-[0_4px_14px_var(--color-motm-gold)] motion-safe:animate-float"
          />
        )}
      </div>
      <span className="mt-1 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-(--motm-accent)/40 bg-(--motm-accent)/10 px-2.5 py-1 text-[9px] font-black uppercase leading-none tracking-[0.22em] text-(--motm-accent)">
        {isLive && (
          <span
            aria-hidden
            className="size-1.5 rounded-full bg-(--motm-accent) shadow-[0_0_8px_var(--motm-accent)] motion-safe:animate-pulse"
          />
        )}
        {titleOf(isCrowned, isJoint)}
      </span>
      <p
        className={cn(
          "mt-2 max-w-full pb-0.5 font-black uppercase italic leading-none tracking-tight",
          isJoint ? "line-clamp-2 text-xl" : "truncate text-[26px]",
          isCrowned ? "motm-gilt" : "text-foreground",
        )}
      >
        {jointNamesLabel(step.managers.map((manager) => manager.managerName))}
      </p>
      {!isJoint && leader && (
        <p className="mt-1 max-w-full truncate text-[11px] text-muted-foreground">
          {leader.teamName}
        </p>
      )}
      <div className="mt-2.5 flex items-baseline gap-1 rounded-full border border-foreground/10 bg-background/40 px-4 py-1.5 backdrop-blur-sm">
        <span className="text-3xl font-black tabular-nums leading-none text-(--motm-accent)">
          {step.points}
        </span>
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
          pts
        </span>
      </div>
      {lead !== null && (
        <p className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
          {`${lead} clear`}
        </p>
      )}
      <PodiumPlinth rank={step.rank} className="h-20" />
    </div>
  )
}
