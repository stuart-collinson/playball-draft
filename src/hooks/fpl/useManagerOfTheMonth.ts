import { managerOfTheMonthOptions } from "@pbd/hooks/fpl/fpl.cache"
import { useGameState } from "@pbd/hooks/fpl/useGameState"
import { totalsNeedRefresh } from "@pbd/lib/fpl/stats/managerOfTheMonth"
import { useTRPC } from "@pbd/trpc/react"
import type { RouterInput } from "@pbd/types/api.types"
import { useSuspenseQuery } from "@tanstack/react-query"
import { useEffect } from "react"

export const useManagerOfTheMonth = (input: RouterInput["fpl"]["managerOfTheMonth"]) => {
  const trpc = useTRPC()
  const { data: gameState } = useGameState()
  const currentEvent = gameState?.currentEvent ?? null
  const query = useSuspenseQuery(managerOfTheMonthOptions(trpc, input, currentEvent))
  const needsRefresh = totalsNeedRefresh(query.data, currentEvent)
  const { refetch } = query

  useEffect(() => {
    if (needsRefresh) void refetch()
  }, [needsRefresh, refetch])

  return query
}
