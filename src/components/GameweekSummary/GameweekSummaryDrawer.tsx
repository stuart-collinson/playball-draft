"use client"

import { DrawerScrollArea } from "@pbd/components/DrawerScrollArea/DrawerScrollArea"
import { GameweekSummaryContent } from "@pbd/components/GameweekSummary/GameweekSummaryContent"
import { GameweekSummaryHeading } from "@pbd/components/GameweekSummary/GameweekSummaryHeading"
import { HomeShareButton } from "@pbd/components/Home/HomeShareButton"
import { Button } from "@pbd/components/ui/button"
import { DrawerClose, DrawerContent } from "@pbd/components/ui/drawer"
import { useGameweekSummary } from "@pbd/hooks/fpl/useGameweekSummary"
import { FIT_CONTENT_TOP_DRAWER_CLASSES } from "@pbd/lib/constants/Drawers"
import { LEAGUE_LABELS, LEAGUE_SLUG_TO_ID } from "@pbd/lib/constants/Fpl"
import type { LeagueSlug } from "@pbd/lib/constants/Fpl"
import { X } from "lucide-react"
import type { JSX } from "react"
import { useRef } from "react"

type Props = {
  league: LeagueSlug
  isOpen: boolean
}

export const GameweekSummaryDrawer = ({ league, isOpen }: Props): JSX.Element => {
  const { data, isLoading, isError } = useGameweekSummary(LEAGUE_SLUG_TO_ID[league], isOpen)
  const captureRef = useRef<HTMLDivElement>(null)
  const summary = data ?? null
  const hasManagers = summary !== null && summary.managers.length > 0

  return (
    <DrawerContent className={FIT_CONTENT_TOP_DRAWER_CLASSES}>
      <DrawerClose asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Close"
          className="absolute top-3 right-3 z-10 rounded-full bg-card/85 text-muted-foreground backdrop-blur-sm"
        >
          <X />
        </Button>
      </DrawerClose>

      <DrawerScrollArea className="px-4 pt-3 pb-2.5">
        <div ref={captureRef} className="flex flex-col gap-3 bg-card">
          <GameweekSummaryHeading league={league} summary={summary} />
          <GameweekSummaryContent
            league={league}
            summary={summary}
            isLoading={isLoading}
            isError={isError}
          />
        </div>
      </DrawerScrollArea>

      {hasManagers && (
        <div className="shrink-0 px-4 pb-2">
          <HomeShareButton
            target={captureRef}
            title={`GW${summary.event} ${LEAGUE_LABELS[league]} summary`}
            label="Share to the group"
            className="rounded-xl border bg-muted/40 py-2.5 text-foreground"
          />
        </div>
      )}

      <span
        aria-hidden="true"
        className="mx-auto mb-3 h-2 w-[100px] shrink-0 rounded-full bg-muted"
      />
    </DrawerContent>
  )
}
