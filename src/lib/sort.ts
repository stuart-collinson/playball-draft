export const byMetricsDescending =
  <T>(metrics: ((item: T) => number)[]): ((first: T, second: T) => number) =>
  (first, second) => {
    for (const metric of metrics) {
      const difference = metric(second) - metric(first)
      if (difference !== 0) return difference
    }
    return 0
  }
