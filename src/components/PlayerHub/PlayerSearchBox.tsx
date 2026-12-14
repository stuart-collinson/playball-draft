"use client"

import { Button } from "@pbd/components/ui/button"
import { Input } from "@pbd/components/ui/input"
import { Search, X } from "lucide-react"
import type { FormEvent, JSX } from "react"
import { useId, useRef } from "react"

type Props = {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
}

export const PlayerSearchBox = ({ value, onChange, onSubmit }: Props): JSX.Element => {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault()
    onSubmit()
  }

  const clearSearch = (): void => {
    onChange("")
    inputRef.current?.focus()
  }

  return (
    <form onSubmit={handleSubmit} className="relative">
      <label htmlFor={inputId} className="sr-only">
        Search players
      </label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        ref={inputRef}
        id={inputId}
        type="search"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="Search any Premier League player"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-12 rounded-xl bg-card pr-11 pl-10 text-base md:text-base [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Clear search"
          onClick={clearSearch}
          className="absolute top-1/2 right-1.5 size-9 -translate-y-1/2 text-muted-foreground"
        >
          <X />
        </Button>
      )}
    </form>
  )
}
