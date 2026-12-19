import { cn } from "@pbd/lib/className"
import type { ComponentProps } from "react"

type Props = ComponentProps<"div">

export const DrawerScrollArea = ({ className, ...props }: Props) => (
  <div
    data-vaul-no-drag
    className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain", className)}
    {...props}
  />
)
