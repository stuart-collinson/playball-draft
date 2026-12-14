import { PlayerAvailabilityNote } from "@pbd/components/PlayerHub/PlayerAvailabilityNote"
import { PlayerFixtureStrip } from "@pbd/components/PlayerHub/PlayerFixtureStrip"
import { PlayerFormStrip } from "@pbd/components/PlayerHub/PlayerFormStrip"
import { PlayerOwnerCards } from "@pbd/components/PlayerHub/PlayerOwnerCards"
import { PlayerProfileSection } from "@pbd/components/PlayerHub/PlayerProfileSection"
import { PlayerSeasonStats } from "@pbd/components/PlayerHub/PlayerSeasonStats"
import type { PlayerProfile } from "@pbd/types/playerHub.types"
import type { JSX } from "react"

type Props = {
  profile: PlayerProfile
}

export const PlayerProfileDetails = ({ profile }: Props): JSX.Element => (
  <div className="flex flex-col gap-4">
    {profile.availability && <PlayerAvailabilityNote availability={profile.availability} />}
    <PlayerProfileSection title="Owners">
      <PlayerOwnerCards ownership={profile.ownership} />
    </PlayerProfileSection>
    <PlayerProfileSection title="Recent form">
      <PlayerFormStrip form={profile.recentForm} />
    </PlayerProfileSection>
    <PlayerProfileSection title="Next fixtures">
      <PlayerFixtureStrip fixtures={profile.upcomingFixtures} />
    </PlayerProfileSection>
    <PlayerProfileSection title="Season">
      <PlayerSeasonStats season={profile.season} position={profile.player.position} />
    </PlayerProfileSection>
  </div>
)
