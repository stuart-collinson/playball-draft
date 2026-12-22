type Props = {
  days: number
}

export const DayCount = ({ days }: Props) => (
  <p className="ass-to-ass-day flex flex-none items-center gap-[0.35em] px-[0.8em] font-bold uppercase tracking-[0.06em]">
    Day <span className="ass-to-ass-day-number">{days}</span>
  </p>
)
