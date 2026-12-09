export const byMetricsDescending =
  <T>(metrics: ((item: T) => number)[]): ((first: T, second: T) => number) =>
  (first, second) => {
    for (const metric of metrics) {
      const difference = metric(second) - metric(first)
      if (difference !== 0) return difference
    }
    return 0
  }

export const sharedRankOf =
  <T>(sorted: readonly T[], metric: (item: T) => number): ((item: T) => number) =>
  (item) =>
    sorted.findIndex((peer) => metric(peer) === metric(item)) + 1
