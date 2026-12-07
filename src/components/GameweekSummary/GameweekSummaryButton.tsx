import { cn } from "@pbd/lib/className"
import type { LeagueSlug } from "@pbd/lib/constants/Fpl"
import { SUMMARY_LEAGUE_STYLES } from "@pbd/lib/constants/GameweekSummaryStyles"
import { Binoculars } from "lucide-react"
import type { ComponentProps, JSX } from "react"

type Props = ComponentProps<"button"> & {
  league: LeagueSlug
}

export const GameweekSummaryButton = ({
  league,
  className,
  ...buttonProps
}: Props): JSX.Element => (
  <button
    type="button"
    className={cn(
      "mx-auto mt-3 flex w-2/3 items-center justify-center gap-2 rounded-2xl border px-4 py-2.5 transition-[transform,background-color] active:scale-[0.98]",
      SUMMARY_LEAGUE_STYLES[league].button,
      className,
    )}
    {...buttonProps}
  >
    <Binoculars className="size-[18px] shrink-0" aria-hidden="true" />
    <span className="text-sm font-black text-foreground">Summary</span>
  </button>
)
