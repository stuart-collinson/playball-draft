"use client"

import { EmptyState } from "@pbd/components/EmptyState/EmptyState"
import { MonthStandings } from "@pbd/components/ManagerOfTheMonth/MonthStandings"
import { MonthStepper } from "@pbd/components/ManagerOfTheMonth/MonthStepper"
import { useManagerOfTheMonth } from "@pbd/hooks/fpl/useManagerOfTheMonth"
import { resolveMonth, startedMonths } from "@pbd/lib/fpl/stats/managerOfTheMonth"
import { useSearchParams } from "next/navigation"
import type { JSX } from "react"

type Props = {
  leagueIds: number[]
}

const MONTH_PARAM = "month"

export const ManagerOfTheMonthView = ({ leagueIds }: Props): JSX.Element => {
  const { data } = useManagerOfTheMonth({ leagueIds })
  const searchParams = useSearchParams()

  const months = startedMonths(data.months, data.currentEvent)
  const month = resolveMonth(months, searchParams.get(MONTH_PARAM))

  if (!month)
    return (
      <EmptyState
        title="No Months Yet"
        message="Manager of the Month appears once the first gameweek deadline has passed."
      />
    )

  const playingEvent =
    data.playingEvent !== null && month.events.includes(data.playingEvent)
      ? data.playingEvent
      : null
  const unscoredEvent =
    data.unscoredEvent !== null && month.events.includes(data.unscoredEvent)
      ? data.unscoredEvent
      : null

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
      {unscoredEvent !== null && (
        <p className="text-xs text-muted-foreground">
          {`GW${unscoredEvent} points didn't load from FPL, so they aren't counted yet. They'll be added on the next refresh.`}
        </p>
      )}
      <MonthStandings managers={data.managers} monthKey={month.key} />
    </div>
  )
}
