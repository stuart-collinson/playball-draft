import { leagueDetailsOptions } from "@pbd/hooks/fpl/fpl.cache"
import { useLiveFreshness } from "@pbd/hooks/fpl/useLiveFreshness"
import { calendarDaysSince, findTableBottom } from "@pbd/lib/assToAss"
import { LEAGUE_IDS } from "@pbd/lib/constants/Fpl"
import { minutes } from "@pbd/lib/time"
import { useTRPC } from "@pbd/trpc/react"
import { useQuery } from "@tanstack/react-query"
import { useEffect, useState } from "react"

type AssToAssStats = {
  days: number
  pointsAdrift: number
}

const EWAN_LEAGUE_ENTRY_ID = 19446

const GAMEWEEK_ONE_KICK_OFF_DATE = "2026-08-21"

const MIDNIGHT_CHECK_INTERVAL_MS = minutes(1)

const daysSinceGameweekOne = (): number => calendarDaysSince(GAMEWEEK_ONE_KICK_OFF_DATE, new Date())

export const useAssToAssCounter = (): AssToAssStats | null => {
  const trpc = useTRPC()
  const liveFreshness = useLiveFreshness()
  const [days, setDays] = useState(daysSinceGameweekOne)

  const { data: tableBottom } = useQuery({
    ...leagueDetailsOptions(trpc, LEAGUE_IDS.PREMIERSHIP),
    ...liveFreshness,
    select: findTableBottom,
  })

  useEffect(() => {
    const timer = setInterval(() => setDays(daysSinceGameweekOne()), MIDNIGHT_CHECK_INTERVAL_MS)
    return () => clearInterval(timer)
  }, [])

  if (tableBottom?.leagueEntryId !== EWAN_LEAGUE_ENTRY_ID) return null

  return { days, pointsAdrift: tableBottom.pointsAdrift }
}
