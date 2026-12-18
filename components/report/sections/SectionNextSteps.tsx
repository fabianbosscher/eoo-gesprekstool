import type { ReportActionItem, ReportNextStep } from '@/lib/types'
import { SectionTitle } from './SectionTitle'

export function SectionNextSteps({
  id,
  nr,
  nextSteps,
  actionItems,
  bookingUrl,
}: {
  id: string
  nr: number
  nextSteps: ReportNextStep[]
  actionItems: ReportActionItem[]
  bookingUrl?: string | null
}) {
  return (
    <section id={id} className="scroll-mt-8">
      <SectionTitle nr={nr} title="Zo gaan we verder" />

      {nextSteps.length > 0 && (
        <ol className="mb-6">
          {nextSteps.map((step, i) => (
            <li key={i} className="flex gap-4">
              <div className="flex flex-col items-center">
                <span className="w-8 h-8 rounded-full bg-eoo-blue text-white font-montserrat font-bold text-sm flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                {i < nextSteps.length - 1 && <span className="w-px flex-1 bg-[#ddeaf5] my-1" />}
              </div>
              <div className="pb-5 pt-1">
                <p className="text-eoo-marine font-semibold text-sm">{step.step}</p>
                {(step.owner || step.date) && (
                  <p className="text-xs text-[#56708c] mt-1 flex flex-wrap gap-x-4">
                    {step.owner && <span>Wie: {step.owner}</span>}
                    {step.date && <span>Wanneer: {step.date}</span>}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}

      {bookingUrl && (
        <div className="mb-6 bg-eoo-green/10 border-l-4 border-eoo-green rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 no-print">
          <div>
            <h4 className="font-montserrat font-bold text-eoo-marine">Plan direct een vervolgafspraak</h4>
            <p className="text-sm text-[#56708c] mt-0.5">Kies zelf een moment dat jou uitkomt in onze online agenda.</p>
          </div>
          <a
            href={bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-eoo-blue text-white font-montserrat font-bold px-5 py-2.5 rounded-xl hover:bg-blue-600 transition-colors text-sm whitespace-nowrap"
          >
            Afspraak plannen →
          </a>
        </div>
      )}

      {actionItems.length > 0 && (
        <div>
          <h4 className="font-montserrat font-bold text-eoo-marine mb-3">Actiepunten</h4>
          <div className="rounded-2xl overflow-hidden border border-gray-100">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-eoo-marine text-white text-left">
                  <th className="px-4 py-2.5 font-montserrat font-bold text-xs uppercase tracking-wide">Actie</th>
                  <th className="px-4 py-2.5 font-montserrat font-bold text-xs uppercase tracking-wide">Wie</th>
                  <th className="px-4 py-2.5 font-montserrat font-bold text-xs uppercase tracking-wide">Wanneer</th>
                </tr>
              </thead>
              <tbody>
                {actionItems.map((a, i) => (
                  <tr key={i} className={i % 2 === 0 ? 'bg-[#e8f2fa]' : 'bg-white'}>
                    <td className="px-4 py-2.5 text-eoo-marine">{a.action}</td>
                    <td className="px-4 py-2.5 text-eoo-marine font-semibold whitespace-nowrap">{a.owner || '—'}</td>
                    <td className="px-4 py-2.5 text-eoo-marine whitespace-nowrap">{a.deadline || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  )
}
