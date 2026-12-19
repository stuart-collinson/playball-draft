"use client"

import { PlayerHubFilterBar } from "@pbd/components/PlayerHub/PlayerHubFilterBar"
import { PlayerProfileDrawer } from "@pbd/components/PlayerHub/PlayerProfileDrawer"
import { PlayerResultList } from "@pbd/components/PlayerHub/PlayerResultList"
import { PlayerResultsBody } from "@pbd/components/PlayerHub/PlayerResultsBody"
import { PlayerSearchBox } from "@pbd/components/PlayerHub/PlayerSearchBox"
import { useLeagueOwnedPlayers } from "@pbd/hooks/fpl/useLeagueOwnedPlayers"
import { usePlayerHubFilters } from "@pbd/hooks/fpl/usePlayerHubFilters"
import { usePlayerHubUrlState } from "@pbd/hooks/fpl/usePlayerHubUrlState"
import { usePlayerSearchIndex } from "@pbd/hooks/fpl/usePlayerSearchIndex"
import { filterPlayers, ownedElementIdsOf } from "@pbd/lib/fpl/playerHub/filters"
import { normaliseForSearch, searchPlayers } from "@pbd/lib/fpl/playerHub/search"
import type { PlayerHubFilters } from "@pbd/types/playerHub.types"

const TOP_PLAYERS_HEADING = "Top players"

const SEARCH_RESULTS_HEADING = "Results"

const describeNoMatches = (query: string, hasActiveFilters: boolean): string => {
  const trimmed = query.trim()
  if (trimmed && hasActiveFilters) return `Nobody matches “${trimmed}” with these filters.`
  if (trimmed) return `Nobody in FPL matches “${trimmed}”.`
  return "No players match these filters."
}

const resultListKey = (
  normalisedQuery: string,
  { club, position, owner }: PlayerHubFilters,
): string => [normalisedQuery, club?.shortName, position?.code, owner?.slug].join("|")

export const PlayerHub = () => {
  const { data: index } = usePlayerSearchIndex()
  const { draftQuery, setDraftQuery, selectedPlayerId, openPlayer, closePlayer, filterActions } =
    usePlayerHubUrlState()
  const filters = usePlayerHubFilters()
  const { owner } = filters
  const leagueOwnedPlayers = useLeagueOwnedPlayers(owner?.leagueId ?? null)

  const ownedElementIds = owner
    ? ownedElementIdsOf(leagueOwnedPlayers.data ?? [], owner.entryId)
    : null
  const results = searchPlayers(filterPlayers(index.players, filters, ownedElementIds), draftQuery)
  const normalisedQuery = normaliseForSearch(draftQuery)

  const openTopResult = () => {
    const [topResult] = results
    if (topResult) openPlayer(topResult.id)
  }

  return (
    <div className="flex flex-col gap-4">
      <PlayerSearchBox value={draftQuery} onChange={setDraftQuery} onSubmit={openTopResult} />
      <PlayerHubFilterBar actions={filterActions} />
      <PlayerResultsBody
        owner={owner}
        isLoadingSquad={leagueOwnedPlayers.isPending}
        hasSquadError={leagueOwnedPlayers.isError && leagueOwnedPlayers.data === undefined}
        onRetry={() => void leagueOwnedPlayers.refetch()}
      >
        <PlayerResultList
          key={resultListKey(normalisedQuery, filters)}
          heading={normalisedQuery === "" ? TOP_PLAYERS_HEADING : SEARCH_RESULTS_HEADING}
          players={results}
          emptyMessage={describeNoMatches(draftQuery, filters.hasActiveFilters)}
          onSelect={openPlayer}
        />
      </PlayerResultsBody>
      <PlayerProfileDrawer
        playerId={selectedPlayerId}
        players={index.players}
        onClose={closePlayer}
      />
    </div>
  )
}
