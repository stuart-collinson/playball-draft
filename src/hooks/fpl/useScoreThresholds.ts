import { scoreThresholdsOptions } from "@pbd/hooks/fpl/fpl.cache"
import { useTRPC } from "@pbd/trpc/react"
import type { RouterInput } from "@pbd/types/api.types"
import { useSuspenseQuery } from "@tanstack/react-query"

export const useScoreThresholds = (input: RouterInput["fpl"]["scoreThresholds"]) => {
  const trpc = useTRPC()

  return useSuspenseQuery(scoreThresholdsOptions(trpc, input))
}
