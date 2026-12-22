import { plural } from "@pbd/lib/format"

type Props = {
  days: number
  pointsAdrift: number
  isRepeat: boolean
}

export const TickerHeadlines = ({ days, pointsAdrift, isRepeat }: Props) => (
  <p
    aria-hidden={isRepeat}
    className="flex items-center gap-[1.1em] whitespace-nowrap pr-[1.1em] font-medium text-[1.05em]"
  >
    <strong className="font-bold uppercase tracking-[0.02em]">
      Ass to Ass counter 🍑: {plural(days, "day")}
    </strong>
    <span aria-hidden="true" className="ass-to-ass-separator size-[0.4em]" />
    <span>Ewan Nelson has been bottom of the Premiership after every gameweek since GW1</span>
    <span aria-hidden="true" className="ass-to-ass-separator size-[0.4em]" />
    <span>Gap to 7th place: {plural(pointsAdrift, "point")}</span>
    <span aria-hidden="true" className="ass-to-ass-separator size-[0.4em]" />
  </p>
)
