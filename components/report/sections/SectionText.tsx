import type { ReportSection } from '@/lib/types'
import { SectionTitle } from './SectionTitle'

const HIGHLIGHTED = new Set(['propositie', 'advies', 'afspraken'])

export function SectionText({ id, nr, section }: { id: string; nr: number; section: ReportSection }) {
  const body = (
    <>
      {section.intro && <p className="text-eoo-marine leading-relaxed text-sm mb-3">{section.intro}</p>}
      {section.points.length > 0 && (
        <ul className="space-y-2">
          {section.points.map((p, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-eoo-marine">
              <span className="w-1.5 h-1.5 rounded-full bg-eoo-green mt-2 shrink-0" />
              {p}
            </li>
          ))}
        </ul>
      )}
    </>
  )
  return (
    <section id={id} className="scroll-mt-8">
      <SectionTitle nr={nr} title={section.title} />
      {HIGHLIGHTED.has(section.id) ? (
        <div className="bg-[#f5f9fd] border-l-4 border-eoo-blue rounded-2xl p-5">{body}</div>
      ) : (
        body
      )}
    </section>
  )
}
