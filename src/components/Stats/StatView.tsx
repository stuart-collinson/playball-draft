"use client"

import { LeagueStack } from "@pbd/components/LeagueStack/LeagueStack"
import { ManagerOfTheMonthView } from "@pbd/components/ManagerOfTheMonth/ManagerOfTheMonthView"
import { ChartSkeleton } from "@pbd/components/Stats/ChartSkeleton"
import { FreeAgentXiView } from "@pbd/components/Stats/FreeAgentXiView"
import { RivalryGrid } from "@pbd/components/Stats/RivalryGrid"
import { BenchTable } from "@pbd/components/Tables/BenchTable"
import { BestTradesTable } from "@pbd/components/Tables/BestTradesTable"
import { BestWaiversTable } from "@pbd/components/Tables/BestWaiversTable"
import { GotAwayTable } from "@pbd/components/Tables/GotAwayTable"
import { GwCountsTable } from "@pbd/components/Tables/GwCountsTable"
import { GwLeaderboardTable } from "@pbd/components/Tables/GwLeaderboardTable"
import { OverPerformanceTable } from "@pbd/components/Tables/OverPerformanceTable"
import { ScoreThresholdsTable } from "@pbd/components/Tables/ScoreThresholdsTable"
import { SetPieceGoalsTable } from "@pbd/components/Tables/SetPieceGoalsTable"
import { SquadReturnsTable } from "@pbd/components/Tables/SquadReturnsTable"
import { SurvivalStreakTable } from "@pbd/components/Tables/SurvivalStreakTable"
import { STAT_VIEWS } from "@pbd/lib/constants/Stats"
import type { StatSlug } from "@pbd/lib/constants/Stats"
import dynamic from "next/dynamic"
import type { JSX } from "react"

type Props = {
  stat: StatSlug
  leagueIds: number[]
}

const PositionHistoryChart = dynamic(
  () =>
    import("@pbd/components/Stats/PositionHistoryChart").then((mod) => mod.PositionHistoryChart),
  { loading: () => <ChartSkeleton /> },
)

const PointsRaceChart = dynamic(
  () => import("@pbd/components/Stats/PointsRaceChart").then((mod) => mod.PointsRaceChart),
  { loading: () => <ChartSkeleton /> },
)

export const StatView = ({ stat, leagueIds }: Props): JSX.Element => {
  const spec = STAT_VIEWS[stat]

  switch (spec.kind) {
    case "leaderboard":
      return <GwLeaderboardTable leagueIds={leagueIds} type={spec.type} />
    case "counts":
      return <GwCountsTable leagueIds={leagueIds} type={spec.type} />
    case "waivers":
      return (
        <BestWaiversTable
          leagueIds={leagueIds}
          sortBy={spec.sortBy}
          direction={spec.direction}
          minGws={spec.minGws}
          maxGws={spec.maxGws}
          limit={spec.limit}
        />
      )
    case "trades":
      return <BestTradesTable leagueIds={leagueIds} sortBy={spec.sortBy} minGws={spec.minGws} />
    case "positionHistory":
      return (
        <LeagueStack leagueIds={leagueIds} gap="loose">
          {(leagueId) => <PositionHistoryChart leagueId={leagueId} />}
        </LeagueStack>
      )
    case "pointsRace":
      return (
        <LeagueStack leagueIds={leagueIds} gap="loose">
          {(leagueId) => <PointsRaceChart leagueId={leagueId} />}
        </LeagueStack>
      )
    case "thresholds":
      return <ScoreThresholdsTable leagueIds={leagueIds} />
    case "bench":
      return <BenchTable leagueIds={leagueIds} />
    case "squadReturns":
      return <SquadReturnsTable leagueIds={leagueIds} variant={spec.variant} />
    case "setPieceGoals":
      return <SetPieceGoalsTable leagueIds={leagueIds} variant={spec.variant} />
    case "rivalry":
      return <RivalryGrid leagueIds={leagueIds} />
    case "gotAway":
      return <GotAwayTable leagueIds={leagueIds} />
    case "freeAgentXi":
      return <FreeAgentXiView leagueIds={leagueIds} />
    case "survival":
      return <SurvivalStreakTable leagueIds={leagueIds} />
    case "overPerformance":
      return <OverPerformanceTable leagueIds={leagueIds} />
    case "managerOfTheMonth":
      return <ManagerOfTheMonthView leagueIds={leagueIds} />
  }
}
