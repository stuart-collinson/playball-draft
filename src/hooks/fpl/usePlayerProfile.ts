import { playerProfileOptions } from "@pbd/hooks/fpl/fpl.cache"
import { useTRPC } from "@pbd/trpc/react"
import { useQuery } from "@tanstack/react-query"

export const usePlayerProfile = (elementId: number | null) => {
  const trpc = useTRPC()

  return useQuery(playerProfileOptions(trpc, elementId))
}
