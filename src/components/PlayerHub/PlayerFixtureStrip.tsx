import { cn } from "@pbd/lib/className"
import type { PlayerFixture } from "@pbd/types/playerHub.types"
import type { JSX } from "react"

type Props = {
  fixtures: PlayerFixture[] | null
}

const DIFFICULTY_CLASSES: Record<number, string> = {
  1: "bg-emerald-500",
  2: "bg-emerald-400",
  3: "bg-zinc-400",
  4: "bg-rose-500",
  5: "bg-rose-800",
}

const UNKNOWN_DIFFICULTY_CLASS = "bg-zinc-500"

export const PlayerFixtureStrip = ({ fixtures }: Props): JSX.Element => {
  if (fixtures === null)
    return <p className="text-xs text-muted-foreground">Fixtures didn't load.</p>
  if (fixtures.length === 0)
    return <p className="text-xs text-muted-foreground">No fixtures left this season.</p>

  return (
    <ol className="grid grid-cols-3 gap-1.5">
      {fixtures.map((fixture) => (
        <li
          key={`${fixture.event}-${fixture.opponent}`}
          className="flex min-w-0 items-center gap-2 rounded-lg bg-muted/50 px-2 py-1.5"
        >
          <span
            aria-hidden="true"
            className={cn(
              "h-7 w-1 shrink-0 rounded-full",
              DIFFICULTY_CLASSES[fixture.difficulty] ?? UNKNOWN_DIFFICULTY_CLASS,
            )}
          />
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-xs font-bold text-foreground">
              {fixture.opponent}{" "}
              <span className="font-semibold text-muted-foreground">
                ({fixture.isHome ? "H" : "A"})
              </span>
            </span>
            <span className="text-[9px] font-semibold uppercase text-muted-foreground">
              GW{fixture.event} · FDR {fixture.difficulty}
            </span>
          </span>
        </li>
      ))}
    </ol>
  )
}
