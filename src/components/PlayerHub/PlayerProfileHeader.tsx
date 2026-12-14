import { KitShirt } from "@pbd/components/KitShirt/KitShirt"
import { DrawerDescription, DrawerHeader, DrawerTitle } from "@pbd/components/ui/drawer"
import type { PlayerSearchEntry } from "@pbd/types/playerHub.types"
import type { JSX } from "react"

type Props = {
  player: PlayerSearchEntry | null
  fallbackDescription: string
}

export const PlayerProfileHeader = ({ player, fallbackDescription }: Props): JSX.Element => (
  <DrawerHeader className="items-center gap-2 pb-1">
    <span className="flex size-16 items-center justify-center rounded-full bg-muted ring-2 ring-border">
      <KitShirt club={player?.club} size={34} />
    </span>
    <div className="flex min-w-0 max-w-full flex-col items-center gap-0.5">
      <DrawerTitle className="max-w-full truncate text-lg">
        {player?.webName ?? "Player"}
      </DrawerTitle>
      <DrawerDescription className="max-w-full truncate">
        {player
          ? [player.fullName, player.club, player.position].filter(Boolean).join(" · ")
          : fallbackDescription}
      </DrawerDescription>
    </div>
  </DrawerHeader>
)
