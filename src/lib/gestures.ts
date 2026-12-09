const SWIPE_MIN_DISTANCE_PX = 48

export type SwipeStep = -1 | 0 | 1

export const swipeStep = (deltaX: number, deltaY: number): SwipeStep => {
  const isHorizontal = Math.abs(deltaX) > Math.abs(deltaY)
  if (!isHorizontal || Math.abs(deltaX) < SWIPE_MIN_DISTANCE_PX) return 0
  return deltaX < 0 ? 1 : -1
}
