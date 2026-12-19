import { LEAGUE_LABELS } from "@pbd/lib/constants/Fpl"
import type { LeagueSlug } from "@pbd/lib/constants/Fpl"
import {
  PARTICIPANTS,
  PARTICIPANT_BY_API_ID,
  PARTICIPANT_BY_ENTRY_ID,
} from "@pbd/lib/constants/Participants"
import type { Participant } from "@pbd/lib/constants/Participants"
import { getLeagueIds, leagueSlugForId } from "@pbd/lib/leagues"
import type { LeagueScope } from "@pbd/lib/leagues"

export type LeaguePerson = {
  slug: string
  label: string
  image: string | null
  league: LeagueSlug
}

const displayName = (participant: Participant | undefined, fallback: string): string =>
  participant?.nickname ?? participant?.name ?? fallback

export const managerNameForApiId = (apiId: number, fallback: string): string =>
  displayName(PARTICIPANT_BY_API_ID[apiId], fallback)

export const managerNameForEntryId = (entryId: number, fallback: string): string =>
  displayName(PARTICIPANT_BY_ENTRY_ID[entryId], fallback)

export const personInitials = (name: string): string =>
  name
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase()

export const personSlug = (name: string): string =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")

export const leaguePeople = (scope: LeagueScope): LeaguePerson[] => {
  const leagueIds = getLeagueIds(scope)

  return PARTICIPANTS.flatMap((participant) => {
    const league = leagueSlugForId(participant.leagueId)
    if (!league || !leagueIds.includes(participant.leagueId)) return []

    return [
      {
        slug: personSlug(participant.name),
        label: participant.nickname ?? participant.name,
        image: participant.image,
        league,
      },
    ]
  })
}

const PARTICIPANTS_BY_SLUG = new Map(
  PARTICIPANTS.map((participant) => [personSlug(participant.name), participant]),
)

export const participantForSlug = (slug: string): Participant | null =>
  PARTICIPANTS_BY_SLUG.get(slug) ?? null

const PARTICIPANT_LABELS_BY_SLUG = new Map(
  PARTICIPANTS.map((participant) => [
    personSlug(participant.name),
    participant.nickname ?? participant.name,
  ]),
)

export const participantLabelForSlug = (slug: string): string =>
  PARTICIPANT_LABELS_BY_SLUG.get(slug) ?? slug

const PARTICIPANT_IMAGES_BY_SLUG = new Map(
  PARTICIPANTS.map((participant) => [personSlug(participant.name), participant.image]),
)

export const participantImageForSlug = (slug: string): string | null =>
  PARTICIPANT_IMAGES_BY_SLUG.get(slug) ?? null

const PARTICIPANT_SLUGS_BY_API_ID = new Map(
  PARTICIPANTS.map((participant) => [participant.apiId, personSlug(participant.name)]),
)

export const personSlugForApiId = (apiId: number): string | null =>
  PARTICIPANT_SLUGS_BY_API_ID.get(apiId) ?? null

const PARTICIPANT_API_IDS_BY_SLUG = new Map(
  PARTICIPANTS.map((participant) => [personSlug(participant.name), participant.apiId]),
)

export const participantApiIdForSlug = (slug: string): number | null =>
  PARTICIPANT_API_IDS_BY_SLUG.get(slug) ?? null

const PARTICIPANT_LEAGUES_BY_SLUG = new Map(
  PARTICIPANTS.map((participant) => [
    personSlug(participant.name),
    leagueSlugForId(participant.leagueId),
  ]),
)

export const participantLeagueForSlug = (slug: string): LeagueSlug | null =>
  PARTICIPANT_LEAGUES_BY_SLUG.get(slug) ?? null

export const peopleLabel = (slugs: readonly string[]): string =>
  slugs.map(participantLabelForSlug).join(" & ")

export const peopleLeaguesLabel = (slugs: readonly string[]): string => {
  const labels = slugs
    .map(participantLeagueForSlug)
    .filter((league): league is LeagueSlug => league !== null)
    .map((league) => LEAGUE_LABELS[league])

  return [...new Set(labels)].join(" · ")
}
