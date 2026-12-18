import type { ReportContent } from '@/lib/types'
import { SectionTitle } from './SectionTitle'

const STAT_ACCENTS = ['border-t-eoo-blue', 'border-t-eoo-green', 'border-t-eoo-yellow', 'border-t-eoo-orange']

export function SectionOverview({ id, nr, content }: { id: string; nr: number; content: ReportContent }) {
  const { overview } = content
  return (
    <section id={id} className="scroll-mt-8">
      <SectionTitle nr={nr} title="Samenvatting" />
      {overview.summary && <p className="text-eoo-marine leading-relaxed text-[15px]">{overview.summary}</p>}

      {overview.keyTakeaways.length > 0 && (
        <div className="bg-[#f5f9fd] rounded-2xl p-5 mt-5">
          <h4 className="font-montserrat font-bold text-eoo-marine text-sm mb-3">In het kort</h4>
          <ul className="space-y-2">
            {overview.keyTakeaways.map((t, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-eoo-marine">
                <span className="w-1.5 h-1.5 rounded-full bg-eoo-green mt-2 shrink-0" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      )}

      {overview.stats.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
          {overview.stats.map((s, i) => (
            <div
              key={i}
              className={`bg-[#f5f9fd] rounded-xl border-t-4 ${STAT_ACCENTS[i % STAT_ACCENTS.length]} px-3 py-4 text-center`}
            >
              <div className="font-montserrat font-bold text-xl text-eoo-marine">{s.value || '—'}</div>
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#56708c] mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
