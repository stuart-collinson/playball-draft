import type { SeasonEntryMeta } from "@pbd/types/seasonScores.types"

export type GameweekMonth = {
  key: string
  label: string
  events: number[]
}

export type ManagerMonthPoints = SeasonEntryMeta & {
  pointsByMonth: Record<string, number>
}

export type ManagerOfTheMonth = {
  currentEvent: number | null
  playingEvent: number | null
  unscoredEvent: number | null
  months: GameweekMonth[]
  managers: ManagerMonthPoints[]
}

export type MonthStanding = SeasonEntryMeta & {
  rank: number
  points: number
}
