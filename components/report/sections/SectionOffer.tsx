import type { ReportOffer } from '@/lib/types'
import { SectionTitle } from './SectionTitle'

export function SectionOffer({ id, nr, offer }: { id: string; nr: number; offer: ReportOffer }) {
  return (
    <section id={id} className="scroll-mt-8">
      <SectionTitle nr={nr} title="Ons voorstel" />
      {offer.intro && <p className="text-eoo-marine text-sm mb-4 leading-relaxed">{offer.intro}</p>}

      {(offer.items.length > 0 || offer.total) && (
        <div className="rounded-2xl overflow-hidden border border-gray-100">
          <table className="w-full">
            <thead>
              <tr className="bg-eoo-marine text-white">
                <th className="text-left px-5 py-3 font-montserrat font-bold text-xs uppercase tracking-wide">
                  Omschrijving
                </th>
                <th className="text-right px-5 py-3 font-montserrat font-bold text-xs uppercase tracking-wide">
                  Prijs
                </th>
              </tr>
            </thead>
            <tbody>
              {offer.items.map((item, i) => (
                <tr key={i} className={i % 2 === 0 ? 'bg-[#e8f2fa]' : 'bg-white'}>
                  <td className="px-5 py-3 text-sm text-eoo-marine">{item.description}</td>
                  <td className="px-5 py-3 text-sm text-right font-semibold text-eoo-marine">{item.price || '—'}</td>
                </tr>
              ))}
            </tbody>
            {offer.total && (
              <tfoot>
                <tr className="bg-eoo-blue text-white">
                  <td className="px-5 py-3 font-montserrat font-bold">Totaal</td>
                  <td className="px-5 py-3 text-right font-montserrat font-bold">{offer.total}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      )}

      {offer.validity && <p className="text-xs text-[#56708c] mt-3">Geldigheid: {offer.validity}</p>}
    </section>
  )
}
