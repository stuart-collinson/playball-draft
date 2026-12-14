import { cn } from "@pbd/lib/className"
import type { PitchFlag } from "@pbd/types/pitch.types"
import type { PlayerAvailability } from "@pbd/types/playerHub.types"
import { TriangleAlert } from "lucide-react"
import type { JSX } from "react"

type Props = {
  availability: PlayerAvailability
}

const AVAILABILITY_STYLES: Record<PitchFlag, { className: string; fallbackNews: string }> = {
  amber: {
    className: "border-amber-500/40 bg-amber-500/10 text-amber-300",
    fallbackNews: "Doubtful",
  },
  red: {
    className: "border-red-500/40 bg-red-500/10 text-red-300",
    fallbackNews: "Unavailable",
  },
}

export const PlayerAvailabilityNote = ({ availability }: Props): JSX.Element => {
  const style = AVAILABILITY_STYLES[availability.flag]

  return (
    <p
      className={cn(
        "flex items-start gap-2 rounded-xl border px-3 py-2 text-xs font-medium",
        style.className,
      )}
    >
      <TriangleAlert aria-hidden="true" className="mt-px size-4 shrink-0" />
      <span>{availability.news || style.fallbackNews}</span>
    </p>
  )
}
