export type StatSlug = (typeof STAT_SLUGS)[number]

export type StatViewSpec =
  | { kind: "leaderboard"; type: "best" | "worst" }
  | { kind: "counts"; type: "relevancy" | "gw-wins" | "gw-losses" }
  | {
      kind: "waivers"
      sortBy: "total" | "avg"
      direction?: "best" | "worst"
      minGws?: number
      maxGws?: number
      limit?: number
    }
  | { kind: "trades"; sortBy: "total" | "avg"; minGws?: number }
  | { kind: "positionHistory" }
  | { kind: "pointsRace" }
  | { kind: "thresholds" }
  | { kind: "bench" }
  | {
      kind: "squadReturns"
      variant:
        | "goals"
        | "assists"
        | "clean-sheets"
        | "defcon"
        | "bonus"
        | "save-points"
        | "yellow-cards"
        | "red-cards"
        | "pen-saves"
        | "own-goals"
    }
  | { kind: "setPieceGoals"; variant: "penalties" | "free-kicks" }
  | { kind: "rivalry" }
  | { kind: "gotAway" }
  | { kind: "freeAgentXi" }
  | { kind: "survival" }
  | { kind: "overPerformance" }

type StatGroup = { key: string; label: string; slugs: StatSlug[] }

export const STAT_TABLE_ROW_LIMIT = 20

const WAIVER_AVG_MIN_GWS = 3
const WORST_WAIVER_MIN_GWS = 3
const TRADE_AVG_MIN_GWS = 3
const ONE_WEEK_WONDER_LIMIT = 10

const CREDITED_PLAYERS_NOTE =
  "Players left on your bench don't count unless they came on as an automatic sub."

const STAT_SLUGS = [
  "position-history",
  "relevancy",
  "best-gw",
  "worst-gw",
  "gw-wins",
  "gw-losses",
  "best-waivers",
  "best-waivers-avg",
  "one-week-wonders",
  "best-trades",
  "best-trades-ppg",
  "points-race",
  "thresholds",
  "bench",
  "goals",
  "assists",
  "clean-sheets",
  "defcon",
  "rivalries",
  "worst-waivers",
  "got-away",
  "free-agent-xi",
  "survival-streak",
  "over-performers",
  "bonus",
  "save-points",
  "yellow-cards",
  "red-cards",
  "pen-saves",
  "pens-scored",
  "free-kicks",
  "own-goals",
] as const

export const RETIRED_STAT_SLUGS = [
  "luck",
  "form",
  "pace",
  "round-robin",
  "streaks",
  "consistency",
] as const

export const STAT_LABELS: Record<StatSlug, string> = {
  "position-history": "Standings",
  relevancy: "Relevancy",
  "best-gw": "Best GW Scores",
  "worst-gw": "Worst GW Scores",
  "gw-wins": "Gameweek Wins",
  "gw-losses": "Gameweek Losses",
  "best-waivers": "Best Waivers (Total)",
  "best-waivers-avg": "Best Waivers (Avg PPG)",
  "one-week-wonders": "One Week Wonders",
  "best-trades": "Best Trades (Total)",
  "best-trades-ppg": "Best Trades (Avg PPG)",
  "points-race": "Points Race",
  thresholds: "60 Point Club",
  bench: "Bench Points Wasted",
  goals: "Most Goals",
  assists: "Most Assists",
  "clean-sheets": "Clean Sheet Points",
  defcon: "Defcon Points",
  rivalries: "Rivalry Grid",
  "worst-waivers": "Worst Waivers",
  "got-away": "The Ones That Got Away",
  "free-agent-xi": "Free Agent XI",
  "survival-streak": "Survival Streak",
  "over-performers": "Clinicality",
  bonus: "Bonus Points",
  "save-points": "Save Points",
  "yellow-cards": "Yellow Cards",
  "red-cards": "Red Cards",
  "pen-saves": "Pen Saves",
  "pens-scored": "Pens Scored",
  "free-kicks": "Free Kicks Scored",
  "own-goals": "Own Goals",
}

export const STAT_TILE_LABELS: Record<StatSlug, string> = {
  "position-history": "Standings",
  relevancy: "Relevancy",
  "best-gw": "Best GW",
  "worst-gw": "Worst GW",
  "gw-wins": "GW Wins",
  "gw-losses": "GW Losses",
  "best-waivers": "Waivers",
  "best-waivers-avg": "Waivers PPG",
  "one-week-wonders": "Wonders",
  "best-trades": "Trades",
  "best-trades-ppg": "Trades PPG",
  "points-race": "Race",
  thresholds: "60 Point Club",
  bench: "Bench",
  goals: "Goals",
  assists: "Assists",
  "clean-sheets": "Clean Sheets",
  defcon: "Defcon",
  rivalries: "Rivalries",
  "worst-waivers": "Flops",
  "got-away": "Got Away",
  "free-agent-xi": "FA XI",
  "survival-streak": "Survival",
  "over-performers": "Clinicality",
  bonus: "Bonus",
  "save-points": "Saves",
  "yellow-cards": "Yellows",
  "red-cards": "Reds",
  "pen-saves": "Pen Saves",
  "pens-scored": "Pens",
  "free-kicks": "Free Kicks",
  "own-goals": "Own Goals",
}

export const STAT_VIEWS: Record<StatSlug, StatViewSpec> = {
  "position-history": { kind: "positionHistory" },
  relevancy: { kind: "counts", type: "relevancy" },
  "best-gw": { kind: "leaderboard", type: "best" },
  "worst-gw": { kind: "leaderboard", type: "worst" },
  "gw-wins": { kind: "counts", type: "gw-wins" },
  "gw-losses": { kind: "counts", type: "gw-losses" },
  "best-waivers": { kind: "waivers", sortBy: "total" },
  "best-waivers-avg": { kind: "waivers", sortBy: "avg", minGws: WAIVER_AVG_MIN_GWS },
  "one-week-wonders": {
    kind: "waivers",
    sortBy: "total",
    maxGws: 1,
    limit: ONE_WEEK_WONDER_LIMIT,
  },
  "best-trades": { kind: "trades", sortBy: "total" },
  "best-trades-ppg": { kind: "trades", sortBy: "avg", minGws: TRADE_AVG_MIN_GWS },
  "points-race": { kind: "pointsRace" },
  thresholds: { kind: "thresholds" },
  bench: { kind: "bench" },
  goals: { kind: "squadReturns", variant: "goals" },
  assists: { kind: "squadReturns", variant: "assists" },
  "clean-sheets": { kind: "squadReturns", variant: "clean-sheets" },
  defcon: { kind: "squadReturns", variant: "defcon" },
  rivalries: { kind: "rivalry" },
  "worst-waivers": {
    kind: "waivers",
    sortBy: "total",
    direction: "worst",
    minGws: WORST_WAIVER_MIN_GWS,
  },
  "got-away": { kind: "gotAway" },
  "free-agent-xi": { kind: "freeAgentXi" },
  "survival-streak": { kind: "survival" },
  "over-performers": { kind: "overPerformance" },
  bonus: { kind: "squadReturns", variant: "bonus" },
  "save-points": { kind: "squadReturns", variant: "save-points" },
  "yellow-cards": { kind: "squadReturns", variant: "yellow-cards" },
  "red-cards": { kind: "squadReturns", variant: "red-cards" },
  "pen-saves": { kind: "squadReturns", variant: "pen-saves" },
  "pens-scored": { kind: "setPieceGoals", variant: "penalties" },
  "free-kicks": { kind: "setPieceGoals", variant: "free-kicks" },
  "own-goals": { kind: "squadReturns", variant: "own-goals" },
}

export const STAT_GROUPS: StatGroup[] = [
  {
    key: "race",
    label: "The Race",
    slugs: ["position-history", "points-race"],
  },
  {
    key: "managers",
    label: "The Managers",
    slugs: [
      "over-performers",
      "survival-streak",
      "rivalries",
      "bench",
      "thresholds",
      "goals",
      "assists",
      "pens-scored",
      "free-kicks",
      "clean-sheets",
      "defcon",
      "save-points",
      "pen-saves",
      "bonus",
      "yellow-cards",
      "red-cards",
      "own-goals",
      "best-gw",
      "worst-gw",
      "gw-wins",
      "gw-losses",
      "relevancy",
    ],
  },
  {
    key: "market",
    label: "The Market",
    slugs: [
      "got-away",
      "worst-waivers",
      "one-week-wonders",
      "best-waivers",
      "best-waivers-avg",
      "best-trades",
      "best-trades-ppg",
    ],
  },
]

export const STAT_HELP: Partial<Record<StatSlug, string[]>> = {
  "gw-wins": [
    "One manager wins each gameweek in each league by posting the highest score. If two managers tie, the one whose starters scored more goals takes it, and if that is level too the one higher in the league table does.",
  ],
  "gw-losses": [
    "One manager loses each gameweek in each league by posting the lowest score, and does the forfeit. If two managers tie, the one whose starters scored fewer goals takes the loss, and if that is level too the one lower in the league table does.",
  ],
  relevancy: [
    "You score a point here every time you post the highest score in your league for a gameweek, and another every time you post the lowest. A big number means you keep making the headlines, good or bad. A small number means you sit quietly in the middle.",
    "Ties at either end are settled the same way as Survival Streak, so every gameweek has exactly one top and one bottom scorer.",
  ],
  "over-performers": [
    "This compares the goals and assists your starting eleven have actually got with the goals and assists they were expected to get (xGA), based on how good their chances were.",
    `A plus number in green means your players are finishing better than their chances deserve, and that kind of luck tends to run out. A minus number in red means they keep fluffing their chances, so better days could be ahead. The percentage underneath shows how far off you are compared with your expected total. ${CREDITED_PLAYERS_NOTE}`,
  ],
  "clean-sheets": [
    "This adds up the FPL points your starting eleven earned from clean sheets. A clean sheet is worth 4 points to a goalkeeper or defender, 1 to a midfielder and nothing to a forward, so a pile of clean sheets from midfielders can be worth less than a handful from defenders.",
    `The line under each manager shows how many clean sheets those points came from. ${CREDITED_PLAYERS_NOTE}`,
  ],
  bonus: [
    "After every match FPL hands 3, 2 and 1 bonus points to the three best performers on the pitch. This adds up the bonus points your starting eleven have banked across the season.",
    CREDITED_PLAYERS_NOTE,
  ],
  "save-points": [
    "A goalkeeper earns a point for every three saves. This adds up the points your keepers have earned that way.",
    `The line under each manager counts every save, including matches where your keeper made too few to earn a point. ${CREDITED_PLAYERS_NOTE}`,
  ],
  "yellow-cards": [
    "Every yellow card costs the player a point. The most booked manager goes to the top, so this is the hall of shame.",
    `The line under each manager shows the points those cards have cost. A sending off for two yellows counts as a red card instead, because that is how FPL scores it. ${CREDITED_PLAYERS_NOTE}`,
  ],
  "red-cards": [
    "Every red card costs the player three points. The manager with the most sendings off goes to the top.",
    `The line under each manager shows the points those cards have cost, and a sending off for two yellows counts here. ${CREDITED_PLAYERS_NOTE}`,
  ],
  "pen-saves": [
    "Every penalty your goalkeeper saves is worth five points.",
    `The line under each manager shows the points those saves have earned. ${CREDITED_PLAYERS_NOTE}`,
  ],
  "pens-scored": [
    "This counts the penalties your starting eleven have scored. FPL doesn't say how a goal was scored, so this comes from the Premier League's own match stats.",
    `The line under each manager shows how many goals your starters have scored in total. ${CREDITED_PLAYERS_NOTE}`,
  ],
  "free-kicks": [
    "This counts the goals your starting eleven have scored straight from a free kick. FPL doesn't say how a goal was scored, so this comes from the Premier League's own match stats.",
    `The line under each manager shows how many goals your starters have scored in total. ${CREDITED_PLAYERS_NOTE}`,
  ],
  "own-goals": [
    "Every own goal costs the player two points. The manager whose players have put the most into their own net goes to the top.",
    `The line under each manager shows the points those own goals have cost. ${CREDITED_PLAYERS_NOTE}`,
  ],
  rivalries: [
    "Each gameweek your score is compared with one rival's score at a time. Beat them that week and you get a win over them, score less and it is a loss, and matching them is a draw. So every gameweek gives you a separate result against every other manager.",
    "Your nemesis is the rival with the best record against you. Only the weeks between the two of you count, so it is not about who has the most points. If two rivals have beaten you the same number of times, the one who outscored you by more takes it. Beat everyone you have faced and you have no nemesis.",
  ],
}

export const IS_VALID_STAT_SLUG = (slug: string): slug is StatSlug =>
  STAT_SLUGS.includes(slug as StatSlug)

export const STAT_NEEDS_DATABASE = (slug: StatSlug): boolean => STAT_VIEWS[slug].kind === "survival"

export const statUsesMatchStats = (slug: StatSlug): boolean =>
  STAT_VIEWS[slug].kind === "setPieceGoals"
