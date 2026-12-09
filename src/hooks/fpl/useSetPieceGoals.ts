import { setPieceGoalsOptions } from "@pbd/hooks/fpl/fpl.cache"
import { useTRPC } from "@pbd/trpc/react"
import type { RouterInput } from "@pbd/types/api.types"
import { useSuspenseQuery } from "@tanstack/react-query"

export const useSetPieceGoals = (input: RouterInput["fpl"]["setPieceGoals"]) => {
  const trpc = useTRPC()

  return useSuspenseQuery(setPieceGoalsOptions(trpc, input))
}
