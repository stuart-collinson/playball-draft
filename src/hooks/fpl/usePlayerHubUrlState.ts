"use client"

import { useDebouncedValue } from "@pbd/hooks/useDebouncedValue"
import { PLAYER_HUB_PARAMS } from "@pbd/lib/constants/PlayerHub"
import { parsePlayerParam } from "@pbd/lib/fpl/playerHub/params"
import { useSearchParams } from "next/navigation"
import { useEffect, useRef, useState } from "react"

type PlayerHubUrlState = {
  draftQuery: string
  setDraftQuery: (query: string) => void
  selectedPlayerId: number | null
  openPlayer: (playerId: number) => void
  closePlayer: () => void
}

type ParamsEdit = (params: URLSearchParams) => void

const QUERY_SETTLE_DELAY_MS = 300

const editedUrl = (edit: ParamsEdit): string => {
  const params = new URLSearchParams(window.location.search)
  edit(params)
  const queryString = params.toString()
  return queryString ? `?${queryString}` : window.location.pathname
}

const replaceParams = (edit: ParamsEdit): void => {
  const url = editedUrl(edit)
  if (url === (window.location.search || window.location.pathname)) return
  window.history.replaceState(null, "", url)
}

const writeQuery =
  (query: string): ParamsEdit =>
  (params) => {
    const trimmed = query.trim()
    if (trimmed) params.set(PLAYER_HUB_PARAMS.query, trimmed)
    else params.delete(PLAYER_HUB_PARAMS.query)
  }

export const usePlayerHubUrlState = (): PlayerHubUrlState => {
  const searchParams = useSearchParams()
  const [draftQuery, setDraftQuery] = useState(
    () => searchParams.get(PLAYER_HUB_PARAMS.query) ?? "",
  )
  const settledQuery = useDebouncedValue(draftQuery, QUERY_SETTLE_DELAY_MS)
  const hasPushedPlayerRef = useRef(false)

  useEffect(() => {
    replaceParams(writeQuery(settledQuery))
  }, [settledQuery])

  const openPlayer = (playerId: number): void => {
    replaceParams(writeQuery(draftQuery))
    window.history.pushState(
      null,
      "",
      editedUrl((params) => params.set(PLAYER_HUB_PARAMS.player, String(playerId))),
    )
    hasPushedPlayerRef.current = true
  }

  const closePlayer = (): void => {
    if (hasPushedPlayerRef.current) {
      hasPushedPlayerRef.current = false
      window.history.back()
      return
    }
    replaceParams((params) => params.delete(PLAYER_HUB_PARAMS.player))
  }

  return {
    draftQuery,
    setDraftQuery,
    selectedPlayerId: parsePlayerParam(searchParams.get(PLAYER_HUB_PARAMS.player)),
    openPlayer,
    closePlayer,
  }
}
