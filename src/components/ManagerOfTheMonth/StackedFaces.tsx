import { PersonFace } from "@pbd/components/PersonFace/PersonFace"
import { cn } from "@pbd/lib/className"
import { personSlug, personSlugForApiId } from "@pbd/lib/people"
import type { MonthStanding } from "@pbd/types/managerOfTheMonth.types"
import type { JSX } from "react"

type Props = {
  managers: MonthStanding[]
  maxCircles: number
  faceClassName: string
  loading?: "eager" | "lazy"
}

const faceSlugOf = (manager: MonthStanding): string =>
  personSlugForApiId(manager.entryApiId) ?? personSlug(manager.managerName)

export const StackedFaces = ({
  managers,
  maxCircles,
  faceClassName,
  loading,
}: Props): JSX.Element => {
  const shown = managers.length > maxCircles ? managers.slice(0, maxCircles - 1) : managers
  const hiddenCount = managers.length - shown.length

  return (
    <div className="flex items-center justify-center -space-x-3">
      {shown.map((manager) => (
        <PersonFace
          key={manager.entryApiId}
          slug={faceSlugOf(manager)}
          className={faceClassName}
          loading={loading}
        />
      ))}
      {hiddenCount > 0 && (
        <span
          className={cn(
            "flex items-center justify-center rounded-full bg-muted text-xs font-black text-foreground",
            faceClassName,
          )}
        >
          {`+${hiddenCount}`}
        </span>
      )}
    </div>
  )
}
