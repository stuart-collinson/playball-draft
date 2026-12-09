import type { JSX } from "react"

export const SpotlightBackdrop = (): JSX.Element => (
  <div
    aria-hidden
    className="pointer-events-none absolute inset-y-0 left-1/2 -z-10 w-full max-w-md -translate-x-1/2"
  >
    <span className="motm-floor absolute inset-x-0 top-12 h-72" />
    <span className="motm-beam absolute -top-8 left-[6%] h-96 w-36 rotate-[-26deg] motion-safe:animate-motm-sweep" />
    <span className="motm-beam absolute -top-8 right-[6%] h-96 w-36 rotate-[26deg] motion-safe:animate-motm-sweep motion-safe:[animation-direction:alternate-reverse]" />
  </div>
)
