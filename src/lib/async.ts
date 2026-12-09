export const mapWithConcurrency = async <Item, Result>(
  items: readonly Item[],
  limit: number,
  mapper: (item: Item) => Promise<Result>,
): Promise<Result[]> => {
  const pending = items.map((item, index) => ({ item, index }))
  const results: Result[] = new Array(items.length)

  const work = async (): Promise<void> => {
    for (let next = pending.shift(); next; next = pending.shift()) {
      try {
        results[next.index] = await mapper(next.item)
      } catch (error) {
        pending.splice(0)
        throw error
      }
    }
  }

  const workerCount = Math.min(Math.max(limit, 1), items.length)
  await Promise.all(Array.from({ length: workerCount }, work))
  return results
}

export const settleBy = async <Value, Fallback>(
  work: Promise<Value>,
  deadlineMs: number,
  fallback: Fallback,
): Promise<Value | Fallback> => {
  let timer: ReturnType<typeof setTimeout> | undefined
  const expired = new Promise<Fallback>((resolve) => {
    timer = setTimeout(() => resolve(fallback), deadlineMs)
  })
  try {
    return await Promise.race([work, expired])
  } finally {
    clearTimeout(timer)
  }
}
