import { StackedFaces } from "@pbd/components/ManagerOfTheMonth/StackedFaces"
import { cn } from "@pbd/lib/className"
import { jointNamesLabel, monthAbbreviation } from "@pbd/lib/fpl/stats/managerOfTheMonth"
import type { MonthWinners } from "@pbd/types/managerOfTheMonth.types"
import { Crown } from "lucide-react"
import type { JSX } from "react"

type Props = {
  honours: MonthWinners[]
  selectedKey: string
  onSelect: (monthKey: string) => void
}

const HONOUR_CIRCLES = 2

const honourLabel = ({ month, points, winners }: MonthWinners): string =>
  `${month.label}: ${jointNamesLabel(winners.map((winner) => winner.managerName))}, ${points} points`

export const RollOfHonour = ({ honours, selectedKey, onSelect }: Props): JSX.Element => (
  <section aria-label="Roll of honour" className="flex flex-col gap-2">
    <div className="flex items-center gap-2">
      <Crown aria-hidden className="size-3 fill-motm-gold text-motm-gold" />
      <span className="shrink-0 text-[9px] font-black uppercase tracking-[0.25em] text-motm-gold">
        Roll of Honour
      </span>
      <span aria-hidden className="h-px flex-1 bg-motm-gold/25" />
    </div>
    <ol className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1">
      {honours.map((honour) => {
        const isSelected = honour.month.key === selectedKey

        return (
          <li key={honour.month.key} className="snap-start">
            <button
              type="button"
              aria-label={honourLabel(honour)}
              aria-current={isSelected ? "true" : undefined}
              onClick={() => onSelect(honour.month.key)}
              className={cn(
                "flex w-20 flex-col items-center gap-1 rounded-2xl border px-2 pb-2 pt-2.5 transition-colors",
                isSelected
                  ? "border-motm-gold/60 bg-motm-gold/10"
                  : "border-border bg-card hover:border-motm-gold/40",
              )}
            >
              <StackedFaces
                managers={honour.winners}
                maxCircles={HONOUR_CIRCLES}
                faceClassName="size-9 border-0 ring-2 ring-motm-gold"
              />
              <span className="mt-0.5 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                {monthAbbreviation(honour.month)}
              </span>
              <span className="text-xs font-black tabular-nums leading-none text-foreground">
                {honour.points}
              </span>
            </button>
          </li>
        )
      })}
    </ol>
  </section>
)
