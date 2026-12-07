import { fmtSigned } from "@pbd/lib/format"
import type { SummaryAutoSub } from "@pbd/types/gameweekSummary.types"
import { ArrowRightLeft } from "lucide-react"
import type { JSX } from "react"

type Props = {
  autoSub: SummaryAutoSub
}

export const SummaryAutoSubRow = ({ autoSub }: Props): JSX.Element => (
  <p className="flex items-center gap-1.5 text-[11px] leading-[18px] text-muted-foreground">
    <ArrowRightLeft className="size-3 shrink-0 text-amber-300" aria-hidden="true" />
    <span className="sr-only">Auto-sub:</span>
    <span className="line-through decoration-muted-foreground/60">{autoSub.outgoing.name}</span>
    <span aria-hidden="true">→</span>
    <span className="sr-only">replaced by</span>
    <span className="font-semibold text-foreground">{autoSub.incoming.name}</span>
    <span className="ml-auto shrink-0 font-bold tabular-nums text-foreground">
      {autoSub.isPending ? "yet to play" : fmtSigned(autoSub.points)}
    </span>
  </p>
)
