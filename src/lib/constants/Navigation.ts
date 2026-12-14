import {
  ADMIN_CUPS_HREF,
  ADMIN_FORFEITS_HREF,
  ADMIN_HREF,
  ADMIN_LUCK_HREF,
  CUPS_HREF,
  LUCK_HREF,
  PLAYER_HUB_HREF,
  forfeitsHref,
} from "@pbd/lib/constants/Pages"
import { STAT_GROUPS, STAT_NEEDS_DATABASE, STAT_TILE_LABELS } from "@pbd/lib/constants/Stats"
import type { StatSlug } from "@pbd/lib/constants/Stats"
import { COMBINED_SCOPE, DEFAULT_LEAGUE_SLUG } from "@pbd/lib/leagues"
import {
  Armchair,
  Award,
  BarChart3,
  BrickWall,
  CalendarDays,
  CircleDot,
  ClipboardList,
  Crosshair,
  Crown,
  Dices,
  Disc3,
  Flag,
  Flame,
  Gauge,
  Ghost,
  Goal,
  Hand,
  Handshake,
  HeartPulse,
  Medal,
  RectangleVertical,
  Repeat,
  Rocket,
  Scale,
  Shield,
  ShieldCheck,
  ShieldHalf,
  Shirt,
  Snowflake,
  Sparkles,
  Spline,
  Star,
  Swords,
  Target,
  ThumbsDown,
  TrendingDown,
  TrendingUp,
  Undo2,
  UserPlus,
  UserSearch,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

export type NavigationTile = {
  label: string
  href: string
  icon: LucideIcon
  accent: string
}

type NavigationTileGroup = { heading: string; tiles: NavigationTile[] }

const STAT_ICONS: Record<StatSlug, LucideIcon> = {
  "position-history": TrendingUp,
  relevancy: Target,
  "best-gw": Flame,
  "worst-gw": Snowflake,
  "gw-wins": Crown,
  "gw-losses": ThumbsDown,
  "best-waivers": UserPlus,
  "best-waivers-avg": Gauge,
  "one-week-wonders": Sparkles,
  "best-trades": Repeat,
  "best-trades-ppg": Scale,
  "points-race": Rocket,
  thresholds: BarChart3,
  bench: Armchair,
  goals: Goal,
  assists: Handshake,
  "clean-sheets": ShieldCheck,
  defcon: Shield,
  rivalries: Swords,
  "worst-waivers": TrendingDown,
  "got-away": Ghost,
  "free-agent-xi": Shirt,
  "survival-streak": HeartPulse,
  "over-performers": Crosshair,
  bonus: Star,
  "save-points": Hand,
  "yellow-cards": RectangleVertical,
  "red-cards": RectangleVertical,
  "pen-saves": BrickWall,
  "pens-scored": CircleDot,
  "free-kicks": Spline,
  "own-goals": Undo2,
  "manager-of-the-month": CalendarDays,
}

const STAT_ACCENTS: Record<StatSlug, string> = {
  "position-history": "bg-sky-500/15 text-sky-400",
  relevancy: "bg-cyan-500/15 text-cyan-400",
  "best-gw": "bg-emerald-500/15 text-emerald-400",
  "worst-gw": "bg-orange-500/15 text-orange-400",
  "gw-wins": "bg-green-500/15 text-green-400",
  "gw-losses": "bg-red-500/15 text-red-400",
  "best-waivers": "bg-blue-500/15 text-blue-400",
  "best-waivers-avg": "bg-indigo-500/15 text-indigo-400",
  "one-week-wonders": "bg-fuchsia-500/15 text-fuchsia-400",
  "best-trades": "bg-purple-500/15 text-purple-400",
  "best-trades-ppg": "bg-teal-500/15 text-teal-400",
  "points-race": "bg-rose-500/15 text-rose-400",
  thresholds: "bg-pink-500/15 text-pink-400",
  bench: "bg-stone-500/15 text-stone-400",
  goals: "bg-emerald-500/15 text-emerald-400",
  assists: "bg-sky-500/15 text-sky-400",
  "clean-sheets": "bg-teal-500/15 text-teal-400",
  defcon: "bg-indigo-500/15 text-indigo-400",
  rivalries: "bg-red-500/15 text-red-400",
  "worst-waivers": "bg-orange-500/15 text-orange-400",
  "got-away": "bg-slate-500/15 text-slate-400",
  "free-agent-xi": "bg-lime-500/15 text-lime-400",
  "survival-streak": "bg-violet-500/15 text-violet-400",
  "over-performers": "bg-amber-500/15 text-amber-400",
  bonus: "bg-fuchsia-500/15 text-fuchsia-400",
  "save-points": "bg-cyan-500/15 text-cyan-400",
  "yellow-cards": "bg-yellow-500/15 text-yellow-400",
  "red-cards": "bg-red-500/15 text-red-400",
  "pen-saves": "bg-blue-500/15 text-blue-400",
  "pens-scored": "bg-green-500/15 text-green-400",
  "free-kicks": "bg-purple-500/15 text-purple-400",
  "own-goals": "bg-rose-500/15 text-rose-400",
  "manager-of-the-month": "bg-emerald-500/15 text-emerald-400",
}

const statTile = (slug: StatSlug): NavigationTile => ({
  label: STAT_TILE_LABELS[slug],
  href: `/stats/${COMBINED_SCOPE}/${slug}`,
  icon: STAT_ICONS[slug],
  accent: STAT_ACCENTS[slug],
})

type AdminTilesInput = {
  showLuck: boolean
  showCups: boolean
}

export const buildAdminTiles = ({ showLuck, showCups }: AdminTilesInput): NavigationTile[] => [
  {
    label: "Forfeits",
    href: ADMIN_FORFEITS_HREF,
    icon: Flag,
    accent: "bg-rose-500/15 text-rose-400",
  },
  ...(showLuck
    ? [
        {
          label: "Luck of the Week",
          href: ADMIN_LUCK_HREF,
          icon: Dices,
          accent: "bg-green-500/15 text-green-400",
        },
      ]
    : []),
  ...(showCups
    ? [
        {
          label: "Cups",
          href: ADMIN_CUPS_HREF,
          icon: Award,
          accent: "bg-orange-500/15 text-orange-400",
        },
      ]
    : []),
]

type ImportantTilesInput = {
  showForfeits: boolean
  showLuck: boolean
  showAdmin: boolean
  showCups: boolean
}

export const buildImportantTiles = ({
  showForfeits,
  showLuck,
  showAdmin,
  showCups,
}: ImportantTilesInput): NavigationTile[] => [
  ...(showAdmin
    ? [
        {
          label: "Admin",
          href: ADMIN_HREF,
          icon: ShieldHalf,
          accent: "bg-zinc-500/15 text-zinc-300",
        },
      ]
    : []),
  ...(showCups
    ? [
        {
          label: "Cups",
          href: CUPS_HREF,
          icon: Award,
          accent: "bg-orange-500/15 text-orange-400",
        },
      ]
    : []),
  ...(showForfeits
    ? [
        {
          label: "Forfeits",
          href: forfeitsHref(COMBINED_SCOPE),
          icon: Flag,
          accent: "bg-rose-500/15 text-rose-400",
        },
      ]
    : []),
  ...(showLuck
    ? [
        {
          label: "Luck of the Week",
          href: LUCK_HREF,
          icon: Dices,
          accent: "bg-green-500/15 text-green-400",
        },
      ]
    : []),
  {
    label: "Spin the Wheel",
    href: "/spin-the-wheel",
    icon: Disc3,
    accent: "bg-pink-500/15 text-pink-400",
  },
  {
    label: "Picks",
    href: `/picks/${DEFAULT_LEAGUE_SLUG}`,
    icon: ClipboardList,
    accent: "bg-violet-500/15 text-violet-400",
  },
  {
    label: "Player Hub",
    href: PLAYER_HUB_HREF,
    icon: UserSearch,
    accent: "bg-sky-500/15 text-sky-400",
  },
  {
    label: "Awards",
    href: `/awards/${COMBINED_SCOPE}`,
    icon: Medal,
    accent: "bg-amber-500/15 text-amber-400",
  },
  statTile("position-history"),
  statTile("points-race"),
  statTile("manager-of-the-month"),
  statTile("free-agent-xi"),
]

type StatTileGroupsInput = {
  databaseConfigured: boolean
}

export const buildStatTileGroups = ({
  databaseConfigured,
}: StatTileGroupsInput): NavigationTileGroup[] =>
  STAT_GROUPS.map((group) => ({
    heading: group.label,
    tiles: group.slugs
      .filter((slug) => databaseConfigured || !STAT_NEEDS_DATABASE(slug))
      .map(statTile),
  }))
