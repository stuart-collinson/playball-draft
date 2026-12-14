import { playerSearchIndexOptions } from "@pbd/hooks/fpl/fpl.cache"
import { toSearchablePlayers } from "@pbd/lib/fpl/playerHub/search"
import { useTRPC } from "@pbd/trpc/react"
import { useSuspenseQuery } from "@tanstack/react-query"

export const usePlayerSearchIndex = () => {
  const trpc = useTRPC()

  return useSuspenseQuery({ ...playerSearchIndexOptions(trpc), select: toSearchablePlayers })
}
