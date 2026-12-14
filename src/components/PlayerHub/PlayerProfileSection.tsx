import type { JSX, ReactNode } from "react"

type Props = {
  title: string
  children: ReactNode
}

export const PlayerProfileSection = ({ title, children }: Props): JSX.Element => (
  <section className="flex flex-col gap-2">
    <h3 className="text-[9px] font-black uppercase tracking-[0.25em] text-muted-foreground">
      {title}
    </h3>
    {children}
  </section>
)
