type ScoreThresholds = {
  over50: number
  over60: number
  over70: number
}

const THRESHOLD_LOW = 50
const THRESHOLD_MID = 60
const THRESHOLD_HIGH = 70

const countAtLeast = (points: number[], threshold: number): number =>
  points.filter((gameweekPoints) => gameweekPoints >= threshold).length

export const countScoreThresholds = (points: number[]): ScoreThresholds => ({
  over50: countAtLeast(points, THRESHOLD_LOW),
  over60: countAtLeast(points, THRESHOLD_MID),
  over70: countAtLeast(points, THRESHOLD_HIGH),
})
