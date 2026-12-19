import { PLAYER_HUB_PARAMS, PUSHED_PLAYER_ENTRY_KEY } from "@pbd/lib/constants/PlayerHub"

type ParamsEdit = (params: URLSearchParams) => void

type PushedPlayerState = Record<typeof PUSHED_PLAYER_ENTRY_KEY, true>

export const pushedPlayerState = (): PushedPlayerState => ({ [PUSHED_PLAYER_ENTRY_KEY]: true })

export const isPushedPlayerEntry = (): boolean =>
  window.history.state?.[PUSHED_PLAYER_ENTRY_KEY] === true

const editedUrl = (edit: ParamsEdit): string => {
  const params = new URLSearchParams(window.location.search)
  edit(params)
  const queryString = params.toString()
  return queryString ? `?${queryString}` : window.location.pathname
}

export const replaceParams = (edit: ParamsEdit): void => {
  const url = editedUrl(edit)
  if (url === (window.location.search || window.location.pathname)) return
  window.history.replaceState(isPushedPlayerEntry() ? pushedPlayerState() : null, "", url)
}

export const writeQuery =
  (query: string): ParamsEdit =>
  (params) => {
    const trimmed = query.trim()
    if (trimmed) params.set(PLAYER_HUB_PARAMS.query, trimmed)
    else params.delete(PLAYER_HUB_PARAMS.query)
  }

export const pushKeepingQuery = (
  draftQuery: string,
  edit: ParamsEdit,
  state: PushedPlayerState | null,
): void => {
  replaceParams(writeQuery(draftQuery))
  window.history.pushState(state, "", editedUrl(edit))
}
