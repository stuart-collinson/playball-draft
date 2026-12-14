import { EmptyState } from "@pbd/components/EmptyState/EmptyState"
import { Button } from "@pbd/components/ui/button"
import type { JSX } from "react"

type Props = {
  isMissing: boolean
  onRetry: () => void
}

const MISSING_COPY = {
  title: "Player Not Found",
  message: "FPL doesn't list a player at this link any more.",
}

const UNAVAILABLE_COPY = {
  title: "Player Unavailable",
  message: "Fantasy Premier League didn't return this player. Give it another go.",
}

export const PlayerProfileError = ({ isMissing, onRetry }: Props): JSX.Element => {
  const copy = isMissing ? MISSING_COPY : UNAVAILABLE_COPY

  return (
    <div className="flex flex-col items-center gap-3">
      <EmptyState title={copy.title} message={copy.message} />
      {!isMissing && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}
