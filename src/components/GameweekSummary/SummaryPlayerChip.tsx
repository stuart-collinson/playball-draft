import { clubKit } from "@pbd/lib/constants/Clubs"
import type { SummaryPlayer } from "@pbd/types/gameweekSummary.types"
import { Shirt } from "lucide-react"
import type { JSX } from "react"

type Props = {
  player: SummaryPlayer
}

export const SummaryPlayerChip = ({ player }: Props): JSX.Element => {
  const kit = clubKit(player.club ?? undefined)

  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-medium leading-[18px] text-foreground/90">
      <Shirt
        size={12}
        strokeWidth={1.5}
        fill={kit.primary}
        color={kit.secondary}
        aria-hidden="true"
      />
      {player.name}
      {player.club && <span className="sr-only">({player.club})</span>}
      {player.fixturesLeft > 1 && (
        <span className="text-[10px] font-bold text-muted-foreground">×{player.fixturesLeft}</span>
      )}
    </span>
  )
}
