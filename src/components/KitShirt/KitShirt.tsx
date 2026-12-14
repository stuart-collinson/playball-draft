import { clubKit } from "@pbd/lib/constants/Clubs"
import { Shirt } from "lucide-react"
import type { JSX } from "react"

type Props = {
  club: string | undefined
  size: number
}

export const KitShirt = ({ club, size }: Props): JSX.Element => {
  const kit = clubKit(club)

  return (
    <Shirt
      size={size}
      strokeWidth={1.5}
      fill={kit.primary}
      color={kit.secondary}
      aria-hidden="true"
    />
  )
}
