"use client"

import { PLAYER_HUB_FILTER_PARAMS, PLAYER_HUB_PARAMS } from "@pbd/lib/constants/PlayerHub"
import { useSearchParams } from "next/navigation"

type PlayerHubFilterActions = {
  selectClub: (club: string | null) => void
  selectPosition: (position: string | null) => void
  selectOwner: (owner: string | null) => void
  clearFilters: () => void
}

export const usePlayerHubFilterActions = (): PlayerHubFilterActions => {
  const searchParams = useSearchParams()

  const withParams = (edit: (params: URLSearchParams) => void) => {
    const params = new URLSearchParams(searchParams.toString())
    edit(params)
    const queryString = params.toString()
    window.history.pushState(null, "", queryString ? `?${queryString}` : window.location.pathname)
  }

  const setParam = (key: string, value: string | null) =>
    withParams((params) => {
      if (value === null) params.delete(key)
      else params.set(key, value)
    })

  return {
    selectClub: (club) => setParam(PLAYER_HUB_PARAMS.club, club),
    selectPosition: (position) => setParam(PLAYER_HUB_PARAMS.position, position),
    selectOwner: (owner) => setParam(PLAYER_HUB_PARAMS.owner, owner),
    clearFilters: () =>
      withParams((params) => {
        for (const key of PLAYER_HUB_FILTER_PARAMS) params.delete(key)
      }),
  }
}
