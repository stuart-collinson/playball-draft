import { managerOfTheMonthOptions } from "@pbd/hooks/fpl/fpl.cache"
import { useGameState } from "@pbd/hooks/fpl/useGameState"
import { useTRPC } from "@pbd/trpc/react"
import type { RouterInput } from "@pbd/types/api.types"
import { useSuspenseQuery } from "@tanstack/react-query"

export const useManagerOfTheMonth = (input: RouterInput["fpl"]["managerOfTheMonth"]) => {
  const trpc = useTRPC()
  const { data: gameState } = useGameState()

  return useSuspenseQuery(managerOfTheMonthOptions(trpc, input, gameState?.currentEvent ?? null))
}
