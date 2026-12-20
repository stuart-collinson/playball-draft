"use client"

import { Input } from "@pbd/components/ui/input"
import { useState } from "react"

type Props = {
  id: string
  value: string
  placeholder: string
  isInvalid: boolean
  onChange: (value: string) => void
}

export const KeyInput = ({ id, value, placeholder, isInvalid, onChange }: Props) => {
  const [isRevealed, setIsRevealed] = useState(false)
  const toggleLabel = isRevealed ? "Hide" : "Show"

  return (
    <div className="relative">
      <Input
        id={id}
        type={isRevealed ? "text" : "password"}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-invalid={isInvalid || undefined}
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        className="h-12 rounded-xl bg-background pr-18 font-mono dark:bg-background"
      />
      <button
        type="button"
        aria-label={`${toggleLabel} key`}
        onClick={() => setIsRevealed((previous) => !previous)}
        className="absolute inset-y-0 right-0 rounded-r-xl px-4 font-mono text-[11px] text-muted-foreground uppercase tracking-[0.18em] outline-none transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        {toggleLabel}
      </button>
    </div>
  )
}
