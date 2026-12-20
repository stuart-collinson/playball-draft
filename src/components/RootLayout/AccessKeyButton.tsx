"use client"

import { UnlockForm } from "@pbd/components/UnlockCard/UnlockForm"
import { Button } from "@pbd/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@pbd/components/ui/popover"
import { EXTRA_HREF } from "@pbd/lib/constants/Pages"
import { Key, X } from "lucide-react"
import { useId, useState } from "react"

const PANEL_GAP_PX = 14

const VIEWPORT_MARGIN_PX = 12

export const AccessKeyButton = () => {
  const titleId = useId()
  const descriptionId = useId()
  const [isOpen, setIsOpen] = useState(false)

  const onUnlocked = () => {
    setIsOpen(false)
    window.location.assign(EXTRA_HREF)
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Enter your access key"
          className="-mr-2 size-10 rounded-lg text-muted-foreground hover:text-foreground data-[state=open]:bg-accent data-[state=open]:text-foreground"
        >
          <Key className="size-[18px]" />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={PANEL_GAP_PX}
        collisionPadding={VIEWPORT_MARGIN_PX}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="relative w-80 rounded-2xl bg-card p-4 shadow-black/30 shadow-xl"
      >
        <h2
          id={titleId}
          className="mb-3 font-mono text-[11px] text-muted-foreground uppercase leading-8 tracking-[0.2em]"
        >
          Access key
        </h2>

        <UnlockForm audience="view" placeholder="Paste access key" onUnlocked={onUnlocked} />

        <p id={descriptionId} className="mt-3 text-muted-foreground text-xs">
          The league key opens the forfeit archive. The admin key opens that and the admin area too.
        </p>

        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Close"
          onClick={() => setIsOpen(false)}
          className="absolute top-4 right-3 text-muted-foreground hover:text-foreground"
        >
          <X />
        </Button>
      </PopoverContent>
    </Popover>
  )
}
