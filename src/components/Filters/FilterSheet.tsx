"use client"

import { DrawerScrollArea } from "@pbd/components/DrawerScrollArea/DrawerScrollArea"
import { Button } from "@pbd/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@pbd/components/ui/drawer"
import { usePinnedPageScroll } from "@pbd/hooks/usePinnedPageScroll"
import type { ReactNode } from "react"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  submitLabel: string
  canClear: boolean
  onClear: () => void
  children: ReactNode
}

export const FilterSheet = ({
  open,
  onOpenChange,
  title,
  description,
  submitLabel,
  canClear,
  onClear,
  children,
}: Props) => {
  usePinnedPageScroll(open)

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="mx-auto select-none bg-card data-[vaul-drawer-direction=bottom]:max-h-[85dvh] data-[vaul-drawer-direction=bottom]:rounded-t-3xl sm:max-w-lg">
        <DrawerHeader className="sr-only">
          <DrawerTitle>{title}</DrawerTitle>
          <DrawerDescription>{description}</DrawerDescription>
        </DrawerHeader>

        <DrawerScrollArea className="flex flex-col gap-5 px-5 pt-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {children}
        </DrawerScrollArea>

        <DrawerFooter className="flex-row items-center gap-3 border-t px-5 pt-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={onClear}
            disabled={!canClear}
            className="shrink-0"
          >
            Clear all
          </Button>
          <DrawerClose asChild>
            <Button className="flex-1">{submitLabel}</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
