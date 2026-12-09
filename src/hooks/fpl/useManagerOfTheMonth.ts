import { managerOfTheMonthOptions } from "@pbd/hooks/fpl/fpl.cache"
import { useLiveFreshness } from "@pbd/hooks/fpl/useLiveFreshness"
import { useTRPC } from "@pbd/trpc/react"
import type { RouterInput } from "@pbd/types/api.types"
import { useSuspenseQuery } from "@tanstack/react-query"

export const useManagerOfTheMonth = (input: RouterInput["fpl"]["managerOfTheMonth"]) => {
  const trpc = useTRPC()
  const liveFreshness = useLiveFreshness()

  return useSuspenseQuery({ ...managerOfTheMonthOptions(trpc, input), ...liveFreshness })
}
