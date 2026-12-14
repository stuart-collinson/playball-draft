"use client"

import { PlayerProfileDrawer } from "@pbd/components/PlayerHub/PlayerProfileDrawer"
import { PlayerResultList } from "@pbd/components/PlayerHub/PlayerResultList"
import { PlayerSearchBox } from "@pbd/components/PlayerHub/PlayerSearchBox"
import { usePlayerHubUrlState } from "@pbd/hooks/fpl/usePlayerHubUrlState"
import { usePlayerSearchIndex } from "@pbd/hooks/fpl/usePlayerSearchIndex"
import { normaliseForSearch, searchPlayers } from "@pbd/lib/fpl/playerHub/search"
import type { JSX } from "react"

const RESULT_LIMIT = 25

const TOP_PLAYERS_HEADING = "Top players"

const SEARCH_RESULTS_HEADING = "Results"

export const PlayerHub = (): JSX.Element => {
  const { data: players } = usePlayerSearchIndex()
  const { draftQuery, setDraftQuery, selectedPlayerId, openPlayer, closePlayer } =
    usePlayerHubUrlState()

  const results = searchPlayers(players, draftQuery, RESULT_LIMIT)
  const isBrowsing = normaliseForSearch(draftQuery) === ""

  const openTopResult = (): void => {
    const [topResult] = results
    if (topResult) openPlayer(topResult.id)
  }

  return (
    <div className="flex flex-col gap-4">
      <PlayerSearchBox value={draftQuery} onChange={setDraftQuery} onSubmit={openTopResult} />
      <PlayerResultList
        heading={isBrowsing ? TOP_PLAYERS_HEADING : SEARCH_RESULTS_HEADING}
        players={results}
        query={draftQuery}
        onSelect={openPlayer}
      />
      <PlayerProfileDrawer playerId={selectedPlayerId} players={players} onClose={closePlayer} />
    </div>
  )
}
