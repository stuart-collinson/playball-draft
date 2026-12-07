import { cn } from "@pbd/lib/className"
import {
  SUMMARY_CHIP_CLASSES,
  SUMMARY_STANDING_BADGES,
} from "@pbd/lib/constants/GameweekSummaryStyles"
import type { SummaryStanding } from "@pbd/types/gameweekSummary.types"
import type { JSX } from "react"

type Props = {
  standing: SummaryStanding
}

export const SummaryStandingBadge = ({ standing }: Props): JSX.Element | null => {
  const badge = SUMMARY_STANDING_BADGES[standing]
  if (!badge) return null

  const BadgeIcon = badge.icon

  return (
    <span className={cn(SUMMARY_CHIP_CLASSES, badge.className)}>
      <BadgeIcon className="size-2.5" aria-hidden="true" />
      {badge.label}
    </span>
  )
}
