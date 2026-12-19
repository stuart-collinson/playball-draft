import { leagueOwnedPlayersOptions } from "@pbd/hooks/fpl/fpl.cache"
import { useTRPC } from "@pbd/trpc/react"
import { useQuery } from "@tanstack/react-query"

export const useLeagueOwnedPlayers = (leagueId: number | null) => {
  const trpc = useTRPC()

  return useQuery(leagueOwnedPlayersOptions(trpc, leagueId))
}
