import { gameweekSummaryOptions } from "@pbd/hooks/fpl/fpl.cache"
import { useLiveFreshness } from "@pbd/hooks/fpl/useLiveFreshness"
import { useTRPC } from "@pbd/trpc/react"
import { skipToken, useQuery } from "@tanstack/react-query"

export const useGameweekSummary = (leagueId: number, isOpen: boolean) => {
  const trpc = useTRPC()
  const liveFreshness = useLiveFreshness()

  return useQuery({
    ...gameweekSummaryOptions(trpc, isOpen ? { leagueId } : skipToken),
    ...liveFreshness,
  })
}
