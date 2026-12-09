"use client"

import { EmptyState } from "@pbd/components/EmptyState/EmptyState"
import { LiveMonthStandings } from "@pbd/components/ManagerOfTheMonth/LiveMonthStandings"
import { MonthStandings } from "@pbd/components/ManagerOfTheMonth/MonthStandings"
import { MonthStepper } from "@pbd/components/ManagerOfTheMonth/MonthStepper"
import { useGameState } from "@pbd/hooks/fpl/useGameState"
import { useManagerOfTheMonth } from "@pbd/hooks/fpl/useManagerOfTheMonth"
import { liveEventIn, resolveMonth, startedMonths } from "@pbd/lib/fpl/stats/managerOfTheMonth"
import { useSearchParams } from "next/navigation"
import type { JSX } from "react"

type Props = {
  leagueIds: number[]
}

const MONTH_PARAM = "month"

const NO_LIVE_POINTS: Record<number, number> = {}

export const ManagerOfTheMonthView = ({ leagueIds }: Props): JSX.Element => {
  const { data } = useManagerOfTheMonth({ leagueIds })
  const { data: gameState } = useGameState()
  const searchParams = useSearchParams()

  const currentEvent = gameState?.currentEvent ?? data.countedEvents.at(-1) ?? null
  const months = startedMonths(data.months, currentEvent)
  const month = resolveMonth(months, searchParams.get(MONTH_PARAM))

  if (!month)
    return (
      <EmptyState
        title="No Months Yet"
        message="Manager of the Month appears once the first gameweek deadline has passed."
      />
    )

  const liveEvent = liveEventIn(month, data.countedEvents, currentEvent)
  const playingEvent = gameState?.isGameweekActive ? liveEvent : null

  const selectMonth = (monthKey: string): void => {
    const params = new URLSearchParams(searchParams.toString())
    params.set(MONTH_PARAM, monthKey)
    window.history.pushState(null, "", `?${params.toString()}`)
  }

  return (
    <div className="flex flex-col gap-4">
      <MonthStepper
        months={months}
        month={month}
        playingEvent={playingEvent}
        onSelect={selectMonth}
      />
      {liveEvent === null ? (
        <MonthStandings managers={data.managers} monthKey={month.key} livePoints={NO_LIVE_POINTS} />
      ) : (
        <LiveMonthStandings leagueIds={leagueIds} managers={data.managers} monthKey={month.key} />
      )}
    </div>
  )
}
