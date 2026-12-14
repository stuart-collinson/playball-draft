import { PersonFace } from "@pbd/components/PersonFace/PersonFace"
import { cn } from "@pbd/lib/className"
import type { LeagueSlug } from "@pbd/lib/constants/Fpl"
import { OWNER_CARD_STYLES } from "@pbd/lib/constants/PlayerHub"
import { fmtPts } from "@pbd/lib/format"
import type { OwnerStory, PlayerAcquisition } from "@pbd/types/playerHub.types"
import type { JSX } from "react"

type Props = {
  league: LeagueSlug
  leagueLabel: string
  ownerName: string
  ownerSlug: string
  story: OwnerStory | null
}

type TransferAcquisition = Exclude<PlayerAcquisition, { kind: "draft" }>

const TRANSFER_LABELS: Record<TransferAcquisition["kind"], string> = {
  waiver: "Waiver",
  freeAgent: "FA signing",
  trade: "Trade",
}

const describeAcquisition = (acquisition: PlayerAcquisition): string => {
  if (acquisition.kind === "draft")
    return `Drafted · Rd ${acquisition.round}, pick ${acquisition.pick}`
  return `${TRANSFER_LABELS[acquisition.kind]} · GW${acquisition.event}`
}

export const PlayerOwnerCard = ({
  league,
  leagueLabel,
  ownerName,
  ownerSlug,
  story,
}: Props): JSX.Element => {
  const styles = OWNER_CARD_STYLES[league]

  return (
    <div
      className={cn(
        "flex min-w-0 flex-col items-center gap-1.5 rounded-2xl border px-2 pt-2.5 pb-3 text-center",
        styles.card,
      )}
    >
      <span className={cn("text-[9px] font-black uppercase tracking-[0.2em]", styles.label)}>
        {leagueLabel}
      </span>
      <PersonFace slug={ownerSlug} className={cn("size-12", styles.ring)} />
      <span className="max-w-full truncate text-sm font-bold text-foreground">{ownerName}</span>
      {story && (
        <span className="text-[10px] text-muted-foreground">
          {describeAcquisition(story.acquisition)}
        </span>
      )}
      {story?.pointsSince != null && (
        <span className={cn("text-xs font-black tabular-nums", styles.label)}>
          {fmtPts(story.pointsSince)}
          <span className="ml-1 text-[9px] font-semibold">pts since</span>
        </span>
      )}
    </div>
  )
}
