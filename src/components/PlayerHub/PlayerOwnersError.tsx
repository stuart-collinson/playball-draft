import { EmptyState } from "@pbd/components/EmptyState/EmptyState"
import { Button } from "@pbd/components/ui/button"

type Props = {
  ownerLabel: string
  onRetry: () => void
}

export const PlayerOwnersError = ({ ownerLabel, onRetry }: Props) => (
  <div className="flex flex-col items-center gap-3">
    <EmptyState
      title="Squad Unavailable"
      message={`Fantasy Premier League didn't say who ${ownerLabel} owns. Give it another go.`}
    />
    <Button variant="secondary" size="sm" onClick={onRetry}>
      Try again
    </Button>
  </div>
)
