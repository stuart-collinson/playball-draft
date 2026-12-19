import type { ReactNode } from "react"

type Props = {
  title: string
  children: ReactNode
}

export const FilterSection = ({ title, children }: Props) => (
  <section className="flex flex-col gap-2.5">
    <h3 className="font-bold text-[10px] text-muted-foreground uppercase tracking-[0.13em]">
      {title}
    </h3>
    {children}
  </section>
)
