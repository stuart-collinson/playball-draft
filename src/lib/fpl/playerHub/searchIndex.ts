import { POSITION_LABELS } from "@pbd/lib/constants/Fpl"
import type { BootstrapStaticResponse, FplElement } from "@pbd/types/fpl.types"
import type { PlayerSearchEntry } from "@pbd/types/playerHub.types"

type SearchIndexSource = Pick<BootstrapStaticResponse, "elements" | "teams">

export const clubsByTeamId = (teams: SearchIndexSource["teams"]): Map<number, string> =>
  new Map(teams.map((team) => [team.id, team.short_name]))

export const toPlayerSearchEntry = (
  element: FplElement,
  clubByTeamId: Map<number, string>,
): PlayerSearchEntry => ({
  id: element.id,
  webName: element.web_name,
  fullName: `${element.first_name} ${element.second_name}`,
  club: clubByTeamId.get(element.team) ?? "",
  position: POSITION_LABELS[element.element_type] ?? "",
  totalPoints: element.total_points,
})

export const buildPlayerSearchIndex = (source: SearchIndexSource): PlayerSearchEntry[] => {
  const clubByTeamId = clubsByTeamId(source.teams)

  return source.elements
    .map((element) => toPlayerSearchEntry(element, clubByTeamId))
    .sort((first, second) => second.totalPoints - first.totalPoints || first.id - second.id)
}
