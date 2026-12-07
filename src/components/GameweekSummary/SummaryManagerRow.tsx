import { SummaryAutoSubRow } from "@pbd/components/GameweekSummary/SummaryAutoSubRow"
import { SummaryPlayerChip } from "@pbd/components/GameweekSummary/SummaryPlayerChip"
import { SummaryStandingBadge } from "@pbd/components/GameweekSummary/SummaryStandingBadge"
import { SummaryToPlayChip } from "@pbd/components/GameweekSummary/SummaryToPlayChip"
import { PersonFace } from "@pbd/components/PersonFace/PersonFace"
import { cn } from "@pbd/lib/className"
import { MAX_LISTED_PLAYERS } from "@pbd/lib/constants/GameweekSummary"
import type { SummaryManager } from "@pbd/types/gameweekSummary.types"
import type { JSX } from "react"

type Props = {
  manager: SummaryManager
}

export const SummaryManagerRow = ({ manager }: Props): JSX.Element => {
  const listedPlayers = manager.playersLeft.slice(0, MAX_LISTED_PLAYERS)
  const unlistedCount = manager.playersLeft.length - listedPlayers.length

  return (
    <article
      className={cn("flex gap-2.5 px-3 py-2", manager.standing === "bottom" && "bg-rank-down/10")}
    >
      <PersonFace slug={manager.slug} className="size-9 shrink-0 ring-0" />

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <p className="truncate text-sm font-bold text-foreground">{manager.name}</p>
          <SummaryStandingBadge standing={manager.standing} />
          <SummaryToPlayChip toPlay={manager.toPlay} />
          <p className="ml-auto flex shrink-0 items-baseline gap-0.5 pl-1">
            <span className="text-2xl font-black leading-none tabular-nums text-foreground">
              {manager.points}
            </span>
            <span className="text-[9px] font-bold uppercase text-muted-foreground">pts</span>
          </p>
        </div>

        {manager.playersLeft.length > 0 && (
          <ul
            className="mt-0.5 flex flex-wrap items-center gap-x-2 leading-[18px]"
            aria-label={`${manager.name}'s players left`}
          >
            {listedPlayers.map((player) => (
              <li key={player.elementId}>
                <SummaryPlayerChip player={player} />
              </li>
            ))}
            {unlistedCount > 0 && (
              <li className="text-[11px] font-semibold text-muted-foreground">
                +{unlistedCount} more
              </li>
            )}
          </ul>
        )}

        {manager.autoSubs.length > 0 && (
          <ul className="mt-0.5 flex flex-col" aria-label={`${manager.name}'s auto-subs`}>
            {manager.autoSubs.map((autoSub) => (
              <li key={autoSub.outgoing.elementId}>
                <SummaryAutoSubRow autoSub={autoSub} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  )
}
