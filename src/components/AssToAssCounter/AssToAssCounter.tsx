"use client"

import "@pbd/components/AssToAssCounter/AssToAssCounter.css"
import { BreakingTag } from "@pbd/components/AssToAssCounter/BreakingTag"
import { DayCount } from "@pbd/components/AssToAssCounter/DayCount"
import { TickerHeadlines } from "@pbd/components/AssToAssCounter/TickerHeadlines"
import { useAssToAssCounter } from "@pbd/hooks/fpl/useAssToAssCounter"
import { cn } from "@pbd/lib/className"
import { Oswald } from "next/font/google"

type Props = {
  className?: string
}

const tickerFont = Oswald({ weight: ["500", "700"], subsets: ["latin"], display: "swap" })

const SEAMLESS_LOOP_PASSES = ["first", "second", "third", "fourth", "fifth", "sixth"] as const

export const AssToAssCounter = ({ className }: Props) => {
  const counter = useAssToAssCounter()

  if (!counter) return null

  return (
    <div
      className={cn(
        "ass-to-ass-ticker flex h-[2.8em] overflow-hidden text-[12px] sm:text-[15px]",
        tickerFont.className,
        className,
      )}
    >
      <BreakingTag />

      <div className="flex min-w-0 flex-1 items-center overflow-hidden">
        <div className="ass-to-ass-track flex w-max">
          {SEAMLESS_LOOP_PASSES.map((pass) => (
            <TickerHeadlines
              key={pass}
              days={counter.days}
              pointsAdrift={counter.pointsAdrift}
              isRepeat={pass !== "first"}
            />
          ))}
        </div>
      </div>

      <DayCount days={counter.days} />
    </div>
  )
}
