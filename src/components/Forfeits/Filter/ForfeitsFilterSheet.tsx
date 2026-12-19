"use client"

import { FilterSheet } from "@pbd/components/Filters/FilterSheet"
import { PersonPicker } from "@pbd/components/Filters/PersonPicker"
import { ForfeitLeaguePicker } from "@pbd/components/Forfeits/Filter/ForfeitLeaguePicker"
import { ForfeitSchedulePicker } from "@pbd/components/Forfeits/Filter/ForfeitSchedulePicker"
import { ForfeitTypePicker } from "@pbd/components/Forfeits/Filter/ForfeitTypePicker"
import { ForfeitWeekPicker } from "@pbd/components/Forfeits/Filter/ForfeitWeekPicker"
import { useForfeitFilterActions } from "@pbd/hooks/forfeits/useForfeitFilterActions"
import { useForfeitFilters } from "@pbd/hooks/forfeits/useForfeitFilters"
import { useGameState } from "@pbd/hooks/fpl/useGameState"
import { forfeitsHref } from "@pbd/lib/constants/Pages"
import { COMBINED_SCOPE } from "@pbd/lib/leagues"
import type { LeagueScope } from "@pbd/lib/leagues"
import { leaguePeople } from "@pbd/lib/people"
import { useRouter, useSearchParams } from "next/navigation"

type Props = {
  scope: LeagueScope
  leagueSelectable?: boolean
  open: boolean
  onOpenChange: (open: boolean) => void
}

export const ForfeitsFilterSheet = ({
  scope,
  leagueSelectable = false,
  open,
  onOpenChange,
}: Props) => {
  const router = useRouter()
  const query = useSearchParams().toString()
  const { cadence, gameweek, type, subType, person, hasActiveFilters } = useForfeitFilters()
  const { selectCadence, selectForfeit, selectGameweek, selectPerson, clearFilters } =
    useForfeitFilterActions()
  const { data: gameState } = useGameState()

  const isScoped = leagueSelectable && scope !== COMBINED_SCOPE

  const selectLeague = (next: LeagueScope) =>
    router.push(query ? `${forfeitsHref(next)}?${query}` : forfeitsHref(next))

  const clearAll = () => {
    if (isScoped) router.push(forfeitsHref(COMBINED_SCOPE))
    else clearFilters()
  }

  return (
    <FilterSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Filter forfeits"
      description="Narrow the archive by league, schedule, forfeit, game week and person."
      submitLabel="Show forfeits"
      canClear={hasActiveFilters || isScoped}
      onClear={clearAll}
    >
      {leagueSelectable && <ForfeitLeaguePicker selected={scope} onSelect={selectLeague} />}
      <ForfeitSchedulePicker selected={cadence} onSelect={selectCadence} />
      <ForfeitTypePicker cadence={cadence} selected={subType ?? type} onSelect={selectForfeit} />
      {cadence === "weekly" && (
        <ForfeitWeekPicker
          playedGameweeks={gameState?.currentEvent ?? 0}
          selected={gameweek}
          onSelect={selectGameweek}
        />
      )}
      <PersonPicker
        title="Person"
        people={leaguePeople(scope)}
        selected={person}
        onSelect={selectPerson}
      />
    </FilterSheet>
  )
}
