import { Button } from "@pbd/components/ui/button"
import { cn } from "@pbd/lib/className"
import { gameweekRangeLabel } from "@pbd/lib/fpl/stats/managerOfTheMonth"
import type { GameweekMonth } from "@pbd/types/managerOfTheMonth.types"
import { ChevronLeft, ChevronRight } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import type { JSX } from "react"

type Props = {
  months: GameweekMonth[]
  month: GameweekMonth
  playingEvent: number | null
  onSelect: (monthKey: string) => void
}

type StepButtonProps = {
  target: GameweekMonth | undefined
  label: string
  icon: LucideIcon
  onSelect: (monthKey: string) => void
}

const StepButton = ({ target, label, icon: Icon, onSelect }: StepButtonProps): JSX.Element => (
  <Button
    variant="ghost"
    size="icon"
    aria-label={target ? `${label}: ${target.label}` : label}
    disabled={!target}
    className={cn(
      "rounded-full border border-foreground/10 bg-background/40 backdrop-blur-sm",
      !target && "invisible",
    )}
    onClick={() => target && onSelect(target.key)}
  >
    <Icon className="size-5" />
  </Button>
)

export const MonthStepper = ({ months, month, playingEvent, onSelect }: Props): JSX.Element => {
  const index = months.findIndex((candidate) => candidate.key === month.key)

  return (
    <div className="flex items-center justify-between gap-3">
      <StepButton
        target={months[index - 1]}
        label="Previous month"
        icon={ChevronLeft}
        onSelect={onSelect}
      />
      <div className="flex min-w-0 flex-col items-center" aria-live="polite">
        <span className="text-lg font-black uppercase tracking-[0.18em] text-foreground">
          {month.label}
        </span>
        <span className="text-[10px] font-bold uppercase tabular-nums tracking-[0.2em] text-muted-foreground">
          {gameweekRangeLabel(month)}
          {playingEvent !== null && ` · GW${playingEvent} live`}
        </span>
      </div>
      <StepButton
        target={months[index + 1]}
        label="Next month"
        icon={ChevronRight}
        onSelect={onSelect}
      />
    </div>
  )
}
