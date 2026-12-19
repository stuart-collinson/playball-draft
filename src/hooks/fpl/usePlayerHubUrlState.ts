"use client"

import { useDebouncedValue } from "@pbd/hooks/useDebouncedValue"
import { PLAYER_HUB_FILTER_PARAMS, PLAYER_HUB_PARAMS } from "@pbd/lib/constants/PlayerHub"
import {
  isPushedPlayerEntry,
  pushKeepingQuery,
  pushedPlayerState,
  replaceParams,
  writeQuery,
} from "@pbd/lib/fpl/playerHub/history"
import { parsePlayerParam } from "@pbd/lib/fpl/playerHub/params"
import type { PlayerHubFilterActions } from "@pbd/types/playerHub.types"
import { useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"

type PlayerHubUrlState = {
  draftQuery: string
  setDraftQuery: (query: string) => void
  selectedPlayerId: number | null
  openPlayer: (playerId: number) => void
  closePlayer: () => void
  filterActions: PlayerHubFilterActions
}

const QUERY_SETTLE_DELAY_MS = 300

const queryInUrl = (): string =>
  new URLSearchParams(window.location.search).get(PLAYER_HUB_PARAMS.query) ?? ""

export const usePlayerHubUrlState = (): PlayerHubUrlState => {
  const searchParams = useSearchParams()
  const [draftQuery, setDraftQuery] = useState(
    () => searchParams.get(PLAYER_HUB_PARAMS.query) ?? "",
  )
  const settledQuery = useDebouncedValue(draftQuery, QUERY_SETTLE_DELAY_MS)

  useEffect(() => {
    replaceParams(writeQuery(settledQuery))
  }, [settledQuery])

  useEffect(() => {
    const restoreQueryFromHistory = () => setDraftQuery(queryInUrl())
    window.addEventListener("popstate", restoreQueryFromHistory)
    return () => window.removeEventListener("popstate", restoreQueryFromHistory)
  }, [])

  const openPlayer = (playerId: number) =>
    pushKeepingQuery(
      draftQuery,
      (params) => params.set(PLAYER_HUB_PARAMS.player, String(playerId)),
      pushedPlayerState(),
    )

  const closePlayer = () => {
    if (isPushedPlayerEntry()) {
      window.history.back()
      return
    }
    replaceParams((params) => {
      params.delete(PLAYER_HUB_PARAMS.player)
      writeQuery(draftQuery)(params)
    })
  }

  const setFilterParam = (key: string, value: string | null) =>
    pushKeepingQuery(
      draftQuery,
      (params) => {
        if (value === null) params.delete(key)
        else params.set(key, value)
      },
      null,
    )

  const clearFilters = () =>
    pushKeepingQuery(
      draftQuery,
      (params) => {
        for (const key of PLAYER_HUB_FILTER_PARAMS) params.delete(key)
      },
      null,
    )

  return {
    draftQuery,
    setDraftQuery,
    selectedPlayerId: parsePlayerParam(searchParams.get(PLAYER_HUB_PARAMS.player)),
    openPlayer,
    closePlayer,
    filterActions: {
      selectClub: (club) => setFilterParam(PLAYER_HUB_PARAMS.club, club),
      selectPosition: (position) => setFilterParam(PLAYER_HUB_PARAMS.position, position),
      selectOwner: (owner) => setFilterParam(PLAYER_HUB_PARAMS.owner, owner),
      clearFilters,
    },
  }
}
