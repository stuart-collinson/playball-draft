import { cn } from "@pbd/lib/className"
import type { JSX } from "react"

type Props = {
  rank: number
  className: string
}

export const PodiumPlinth = ({ rank, className }: Props): JSX.Element => (
  <div
    className={cn(
      "motm-plinth mt-2.5 flex w-full items-start justify-center rounded-t-2xl pt-1.5",
      className,
    )}
  >
    <span className="text-2xl font-black tabular-nums leading-none text-(--motm-step)">{rank}</span>
  </div>
)
