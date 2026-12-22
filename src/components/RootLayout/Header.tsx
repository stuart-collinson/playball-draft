"use client"

import { AssToAssCounter } from "@pbd/components/AssToAssCounter/AssToAssCounter"
import { AccessKeyButton } from "@pbd/components/RootLayout/AccessKeyButton"
import { GameweekBadge } from "@pbd/components/RootLayout/GameweekBadge"
import { Separator } from "@pbd/components/ui/separator"
import { usePathname } from "next/navigation"

type Props = {
  showAccessKey: boolean
}

const HEADERLESS_PATHNAME = "/home"

export const Header = ({ showAccessKey }: Props) => {
  const pathname = usePathname()

  if (pathname === HEADERLESS_PATHNAME) return null

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4">
        <p className="font-bold text-[22px] leading-none tracking-tight">
          Playball <span className="font-normal text-muted-foreground">Draft</span>
        </p>

        <div className="flex items-center gap-3">
          <GameweekBadge />
          {showAccessKey && (
            <>
              <Separator
                orientation="vertical"
                className="first:hidden data-[orientation=vertical]:h-5"
              />
              <AccessKeyButton />
            </>
          )}
        </div>
      </div>
      <AssToAssCounter />
    </header>
  )
}
