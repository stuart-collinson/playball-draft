"use client"

import { EmptyState } from "@pbd/components/EmptyState/EmptyState"
import { MonthSpotlight } from "@pbd/components/ManagerOfTheMonth/MonthSpotlight"
import { MonthStandings } from "@pbd/components/ManagerOfTheMonth/MonthStandings"
import { RollOfHonour } from "@pbd/components/ManagerOfTheMonth/RollOfHonour"
import { useManagerOfTheMonth } from "@pbd/hooks/fpl/useManagerOfTheMonth"
import {
  isMonthCrowned,
  rankMonth,
  resolveMonth,
  rollOfHonour,
  startedMonths,
} from "@pbd/lib/fpl/stats/managerOfTheMonth"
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
  const standings = rankMonth(data.managers, month.key)
  const honours = rollOfHonour(months, data.managers, data.lastSettledEvent)

  const selectMonth = (monthKey: string): void => {
    const params = new URLSearchParams(searchParams.toString())
    params.set(MONTH_PARAM, monthKey)
    window.history.pushState(null, "", `?${params.toString()}`)
  }

  return (
    <div className="flex flex-col gap-4">
      <MonthSpotlight
        months={months}
        month={month}
        standings={standings}
        isCrowned={isMonthCrowned(month, data.lastSettledEvent)}
        playingEvent={playingEvent}
        onSelect={selectMonth}
      />
      {honours.length > 0 && (
        <RollOfHonour honours={honours} selectedKey={month.key} onSelect={selectMonth} />
      )}
      {unscoredEvent !== null && (
        <p className="text-xs text-muted-foreground">
          {`GW${unscoredEvent} points didn't load from FPL, so they aren't counted yet. They'll be added on the next refresh.`}
        </p>
      )}
      <MonthStandings standings={standings} />
    </div>
  )
}
