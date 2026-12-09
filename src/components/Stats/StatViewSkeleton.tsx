import { LeagueStack } from "@pbd/components/LeagueStack/LeagueStack"
import { ManagerOfTheMonthSkeleton } from "@pbd/components/ManagerOfTheMonth/ManagerOfTheMonthSkeleton"
import { ChartSkeleton } from "@pbd/components/Stats/ChartSkeleton"
import { FreeAgentXiSkeleton } from "@pbd/components/Stats/FreeAgentXiSkeleton"
import { TableSkeleton } from "@pbd/components/TableSkeleton/TableSkeleton"
import { countParticipants } from "@pbd/lib/constants/Participants"
import { STAT_TABLE_ROW_LIMIT, STAT_VIEWS } from "@pbd/lib/constants/Stats"
import type { StatSlug, StatViewSpec } from "@pbd/lib/constants/Stats"
import type { JSX } from "react"

type StatViewSkeletonProps = {
  stat: StatSlug
  leagueIds: number[]
}

const CHART_KINDS = new Set<StatViewSpec["kind"]>(["positionHistory", "pointsRace"])

const PARTICIPANT_ROW_KINDS = new Set<StatViewSpec["kind"]>([
  "counts",
  "thresholds",
  "bench",
  "squadReturns",
  "setPieceGoals",
  "rivalry",
  "survival",
  "overPerformance",
])

const rowCount = (spec: StatViewSpec, leagueIds: number[]): number => {
  if (PARTICIPANT_ROW_KINDS.has(spec.kind)) return countParticipants(leagueIds)
  if (spec.kind === "waivers") return spec.limit ?? STAT_TABLE_ROW_LIMIT

  return STAT_TABLE_ROW_LIMIT
}

export const StatViewSkeleton = ({ stat, leagueIds }: StatViewSkeletonProps): JSX.Element => {
  const spec = STAT_VIEWS[stat]

  if (spec.kind === "freeAgentXi") return <FreeAgentXiSkeleton leagueIds={leagueIds} />
  if (spec.kind === "managerOfTheMonth") return <ManagerOfTheMonthSkeleton leagueIds={leagueIds} />
  if (!CHART_KINDS.has(spec.kind)) return <TableSkeleton rowCount={rowCount(spec, leagueIds)} />

  return (
    <LeagueStack leagueIds={leagueIds} gap="loose">
      {() => <ChartSkeleton />}
    </LeagueStack>
  )
}
