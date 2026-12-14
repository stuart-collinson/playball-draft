import { cn } from "@pbd/lib/className"
import type { PlayerFormGameweek } from "@pbd/types/playerHub.types"
import type { JSX } from "react"

type Props = {
  form: PlayerFormGameweek[] | null
}

const HAUL_POINTS = 10

const RETURN_POINTS = 5

const formTone = (points: number): string => {
  if (points >= HAUL_POINTS) return "bg-emerald-500/20 text-emerald-300"
  if (points >= RETURN_POINTS) return "bg-sky-500/15 text-sky-300"
  return "bg-muted/50 text-foreground"
}

export const PlayerFormStrip = ({ form }: Props): JSX.Element => {
  if (form === null)
    return <p className="text-xs text-muted-foreground">Recent form didn't load.</p>
  if (form.length === 0)
    return <p className="text-xs text-muted-foreground">No gameweeks played yet.</p>

  return (
    <ol className="grid grid-cols-5 gap-1.5">
      {form.map((gameweek) => (
        <li
          key={gameweek.event}
          className={cn(
            "flex min-w-0 flex-col items-center rounded-lg px-1 py-1.5",
            formTone(gameweek.points),
          )}
        >
          <span className="text-[9px] font-semibold uppercase text-muted-foreground">
            GW{gameweek.event}
          </span>
          <span className="text-base font-black tabular-nums">{gameweek.points}</span>
          <span className="max-w-full truncate text-[9px] font-semibold text-muted-foreground">
            {gameweek.opponents.join(" ")}
          </span>
        </li>
      ))}
    </ol>
  )
}
