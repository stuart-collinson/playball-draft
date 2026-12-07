import { EmptyState } from "@pbd/components/EmptyState/EmptyState"
import { GameweekSummaryBody } from "@pbd/components/GameweekSummary/GameweekSummaryBody"
import { GameweekSummarySkeleton } from "@pbd/components/GameweekSummary/GameweekSummarySkeleton"
import type { LeagueSlug } from "@pbd/lib/constants/Fpl"
import type { GameweekSummary } from "@pbd/types/gameweekSummary.types"
import type { JSX } from "react"

type Props = {
  league: LeagueSlug
  summary: GameweekSummary | null
  isLoading: boolean
  isError: boolean
}

export const GameweekSummaryContent = ({
  league,
  summary,
  isLoading,
  isError,
}: Props): JSX.Element => {
  if (summary && summary.managers.length > 0) {
    return <GameweekSummaryBody league={league} summary={summary} />
  }
  if (isLoading) return <GameweekSummarySkeleton />
  if (isError) {
    return (
      <EmptyState
        title="Couldn't Load The Summary"
        message="FPL didn't send back every squad. It'll try again in a moment."
      />
    )
  }

  return (
    <EmptyState
      title="Nothing In Play"
      message="The summary fills in once a gameweek is under way."
    />
  )
}
