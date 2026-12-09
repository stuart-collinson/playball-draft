import { swipeStep } from "@pbd/lib/gestures"
import { useRef } from "react"
import type { PointerEvent } from "react"

type Point = { x: number; y: number }

type SwipeHandlers = {
  onPointerDown: (event: PointerEvent) => void
  onPointerUp: (event: PointerEvent) => void
  onPointerCancel: () => void
}

export const useSwipe = (onStep: (step: 1 | -1) => void): SwipeHandlers => {
  const origin = useRef<Point | null>(null)

  return {
    onPointerDown: (event) => {
      origin.current = { x: event.clientX, y: event.clientY }
    },
    onPointerUp: (event) => {
      const start = origin.current
      origin.current = null
      if (!start) return

      const step = swipeStep(event.clientX - start.x, event.clientY - start.y)
      if (step !== 0) onStep(step)
    },
    onPointerCancel: () => {
      origin.current = null
    },
  }
}
