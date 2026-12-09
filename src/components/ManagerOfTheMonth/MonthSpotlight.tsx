import { MonthStepper } from "@pbd/components/ManagerOfTheMonth/MonthStepper"
import { PodiumRunnerUp } from "@pbd/components/ManagerOfTheMonth/PodiumRunnerUp"
import { SpotlightBackdrop } from "@pbd/components/ManagerOfTheMonth/SpotlightBackdrop"
import { SpotlightLeader } from "@pbd/components/ManagerOfTheMonth/SpotlightLeader"
import { SpotlightWaiting } from "@pbd/components/ManagerOfTheMonth/SpotlightWaiting"
import { useSwipe } from "@pbd/hooks/useSwipe"
import { cn } from "@pbd/lib/className"
import { leadOverNextStep, podiumOf } from "@pbd/lib/fpl/stats/managerOfTheMonth"
import type { GameweekMonth, MonthStanding } from "@pbd/types/managerOfTheMonth.types"
import type { JSX } from "react"

type Props = {
  months: GameweekMonth[]
  month: GameweekMonth
  standings: MonthStanding[]
  isCrowned: boolean
  playingEvent: number | null
  onSelect: (monthKey: string) => void
}

const CROWNED_ACCENT = "[--motm-accent:var(--color-motm-gold)]"

const LEADING_ACCENT = "[--motm-accent:var(--color-motm-emerald)]"

export const MonthSpotlight = ({
  months,
  month,
  standings,
  isCrowned,
  playingEvent,
  onSelect,
}: Props): JSX.Element => {
  const index = months.findIndex((candidate) => candidate.key === month.key)
  const swipe = useSwipe((step) => {
    const target = months[index + step]
    if (target) onSelect(target.key)
  })
  const podium = podiumOf(standings)
  const [leaders, second, third] = podium

  return (
    <section
      aria-label={`${month.label} Manager of the Month`}
      className={cn(
        "motm-stage relative isolate touch-pan-y select-none overflow-hidden rounded-3xl border border-border [&_img]:pointer-events-none",
        isCrowned ? CROWNED_ACCENT : LEADING_ACCENT,
      )}
      {...swipe}
    >
      <SpotlightBackdrop />
      <div className="mx-auto max-w-md px-3 pt-3">
        <MonthStepper
          months={months}
          month={month}
          playingEvent={playingEvent}
          onSelect={onSelect}
        />
      </div>
      <div
        key={month.key}
        className="mx-auto max-w-md motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:duration-500"
      >
        {leaders && leaders.points > 0 ? (
          <div className="grid grid-cols-[1fr_1.5fr_1fr] items-end gap-1.5 px-3 pt-3">
            {second ? <PodiumRunnerUp step={second} place="second" /> : <span />}
            <SpotlightLeader
              step={leaders}
              lead={leadOverNextStep(podium)}
              isCrowned={isCrowned}
              isLive={playingEvent !== null}
            />
            {third ? <PodiumRunnerUp step={third} place="third" /> : <span />}
          </div>
        ) : (
          <SpotlightWaiting month={month} />
        )}
      </div>
    </section>
  )
}
