import type { ReportHighlight } from '@/lib/types'
import { SectionTitle } from './SectionTitle'

const ACCENTS = [
  { bar: 'bg-eoo-blue', dot: 'bg-eoo-blue' },
  { bar: 'bg-eoo-green', dot: 'bg-eoo-green' },
  { bar: 'bg-eoo-yellow', dot: 'bg-eoo-yellow' },
  { bar: 'bg-eoo-orange', dot: 'bg-eoo-orange' },
  { bar: 'bg-eoo-violet', dot: 'bg-eoo-violet' },
  { bar: 'bg-eoo-cyan', dot: 'bg-eoo-cyan' },
]

export function SectionHighlights({
  id,
  nr,
  title,
  highlights,
}: {
  id: string
  nr: number
  title: string
  highlights: ReportHighlight[]
}) {
  return (
    <section id={id} className="scroll-mt-8">
      <SectionTitle nr={nr} title={title} />
      <div className="space-y-3">
        {highlights.map((h, i) => {
          const accent = ACCENTS[i % ACCENTS.length]
          return (
            <div key={i} className="bg-[#f5f9fd] rounded-2xl p-4 flex gap-4">
              <div className={`w-1 rounded-full shrink-0 ${accent.bar}`} />
              <div>
                {h.title && <h4 className="font-montserrat font-bold text-eoo-marine mb-1.5">{h.title}</h4>}
                <ul className="space-y-1.5">
                  {h.points.map((p, j) => (
                    <li key={j} className="flex items-start gap-3 text-sm text-eoo-marine">
                      <span className={`w-1.5 h-1.5 rounded-full mt-2 shrink-0 ${accent.dot}`} />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
