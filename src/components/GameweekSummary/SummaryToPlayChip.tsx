import { cn } from "@pbd/lib/className"
import { SUMMARY_CHIP_CLASSES } from "@pbd/lib/constants/GameweekSummaryStyles"
import { Lock } from "lucide-react"
import type { JSX } from "react"

type Props = {
  toPlay: number
}

export const SummaryToPlayChip = ({ toPlay }: Props): JSX.Element => {
  if (toPlay > 0) {
    return (
      <span className={cn(SUMMARY_CHIP_CLASSES, "bg-muted tabular-nums text-foreground/80")}>
        {toPlay} to play
      </span>
    )
  }

  return (
    <span className={cn(SUMMARY_CHIP_CLASSES, "bg-foreground text-background")}>
      <Lock className="size-2.5" strokeWidth={3} aria-hidden="true" />
      All out
    </span>
  )
}
