import type { GameweekMonth } from "@pbd/types/managerOfTheMonth.types"
import { Crown } from "lucide-react"
import type { JSX } from "react"

type Props = {
  month: GameweekMonth
}

export const SpotlightWaiting = ({ month }: Props): JSX.Element => (
  <div className="flex flex-col items-center gap-2 px-6 pb-10 pt-6 text-center">
    <span className="flex size-24 items-center justify-center rounded-full border-2 border-dashed border-foreground/20">
      <Crown aria-hidden className="size-9 text-muted-foreground/60" />
    </span>
    <p className="mt-2 text-sm font-bold text-foreground">The spotlight is waiting</p>
    <p className="text-xs text-muted-foreground">{`Nobody has scored in ${month.label} yet.`}</p>
  </div>
)
