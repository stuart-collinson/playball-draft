import { scoringPicks } from "@pbd/lib/fpl/gameweek/toPlay"
import type { FixtureProgress } from "@pbd/lib/fpl/gameweek/toPlay"
import type { EntryEventPick, SquadLookups, Standing } from "@pbd/types/fpl.types"

export type LivePointsLookups = SquadLookups & {
  pointsByElement: Map<number, number>
}

export const sumSquadLivePoints = (
  picks: EntryEventPick[],
  progress: FixtureProgress,
  lookups: LivePointsLookups,
): number =>
  scoringPicks(picks, progress, lookups).reduce(
    (total, pick) => total + (lookups.pointsByElement.get(pick.element) ?? 0),
    0,
  )

export const gameweekPointsFor = (eventTotal: number, livePoints: number | undefined): number =>
  eventTotal > 0 ? eventTotal : (livePoints ?? 0)

export const gameweekPointsByEntry = (
  standings: Standing[],
  livePoints: Record<number, number>,
): Record<number, number> =>
  Object.fromEntries(
    standings.map((standing) => [
      standing.league_entry,
      gameweekPointsFor(standing.event_total, livePoints[standing.league_entry]),
    ]),
  )
