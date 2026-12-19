"use client"

import { FilterBar } from "@pbd/components/Filters/FilterBar"
import { ForfeitsFilterSheet } from "@pbd/components/Forfeits/Filter/ForfeitsFilterSheet"
import { useForfeitFilterActions } from "@pbd/hooks/forfeits/useForfeitFilterActions"
import { useForfeitFilters } from "@pbd/hooks/forfeits/useForfeitFilters"
import { forfeitsHref } from "@pbd/lib/constants/Pages"
import { forfeitDisplayLabel } from "@pbd/lib/forfeits/selection"
import { COMBINED_SCOPE, getLeagueLabel } from "@pbd/lib/leagues"
import type { LeagueScope } from "@pbd/lib/leagues"
import { participantLabelForSlug } from "@pbd/lib/people"
import type { ActiveFilter } from "@pbd/types/filters.types"
import { useRouter, useSearchParams } from "next/navigation"
import { useState } from "react"

type Props = {
  scope: LeagueScope
  leagueSelectable?: boolean
}

export const ForfeitsFilterBar = ({ scope, leagueSelectable = false }: Props) => {
  const router = useRouter()
  const query = useSearchParams().toString()
  const { cadence, gameweek, type, subType, person } = useForfeitFilters()
  const { selectCadence, selectForfeit, selectGameweek, selectPerson } = useForfeitFilterActions()
  const [isSheetOpen, setSheetOpen] = useState(false)

  const showCombined = () =>
    router.push(query ? `${forfeitsHref(COMBINED_SCOPE)}?${query}` : forfeitsHref(COMBINED_SCOPE))

  const active: ActiveFilter[] = [
    ...(leagueSelectable && scope !== COMBINED_SCOPE
      ? [{ key: "league", label: getLeagueLabel(scope), onRemove: showCombined }]
      : []),
    ...(cadence === "annual"
      ? [{ key: "cadence", label: "Annual", onRemove: () => selectCadence("weekly") }]
      : []),
    ...(type
      ? [
          {
            key: "type",
            label: forfeitDisplayLabel(type, subType),
            onRemove: () => selectForfeit(null),
          },
        ]
      : []),
    ...(gameweek
      ? [{ key: "gameweek", label: `GW ${gameweek}`, onRemove: () => selectGameweek(null) }]
      : []),
    ...(person
      ? [
          {
            key: "person",
            label: participantLabelForSlug(person),
            onRemove: () => selectPerson(null),
          },
        ]
      : []),
  ]

  return (
    <>
      <FilterBar activeFilters={active} onOpen={() => setSheetOpen(true)} />
      <ForfeitsFilterSheet
        scope={scope}
        leagueSelectable={leagueSelectable}
        open={isSheetOpen}
        onOpenChange={setSheetOpen}
      />
    </>
  )
}
