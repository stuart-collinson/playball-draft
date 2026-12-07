export type GamePhase = "live" | "imminent" | "break" | "idle"

export type GameState = {
  currentEvent: number | null
  phase: GamePhase
  isGameweekActive: boolean
  seasonOver: boolean
  nextDeadline: string | null
}
