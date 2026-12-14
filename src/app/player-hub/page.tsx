import { DataErrorBoundary } from "@pbd/components/DataErrorBoundary/DataErrorBoundary"
import { PageTitle } from "@pbd/components/PageTitle/PageTitle"
import { PlayerHub } from "@pbd/components/PlayerHub/PlayerHub"
import { PlayerSearchSkeleton } from "@pbd/components/PlayerHub/PlayerSearchSkeleton"
import { EXTRA_HREF } from "@pbd/lib/constants/Pages"
import { HydrateClient, api, getQueryClient } from "@pbd/trpc/server"
import type { Metadata } from "next"
import type { JSX } from "react"
import { Suspense } from "react"

export const dynamic = "force-dynamic"

const PAGE_TITLE = "Player Hub"

export const metadata: Metadata = { title: PAGE_TITLE }

const PlayerHubPage = (): JSX.Element => {
  void getQueryClient().prefetchQuery(api.fpl.playerSearchIndex.queryOptions())

  return (
    <HydrateClient>
      <PageTitle title={PAGE_TITLE} backHref={EXTRA_HREF} showLeagueFilter={false} />
      <DataErrorBoundary
        title="Players Unavailable"
        message="Fantasy Premier League didn't return its player list. Give it another go."
      >
        <Suspense fallback={<PlayerSearchSkeleton />}>
          <PlayerHub />
        </Suspense>
      </DataErrorBoundary>
    </HydrateClient>
  )
}

export default PlayerHubPage
