import type { ReportContact } from '@/lib/types'
import { EOO_SUPPORT_EMAIL, EOO_SUPPORT_PHONE } from '@/lib/content'
import { SectionTitle } from './SectionTitle'

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((n) => n[0]?.toUpperCase() ?? '')
    .slice(0, 2)
    .join('')

export function SectionContact({ id, nr, contact }: { id: string; nr: number; contact: ReportContact }) {
  const website = contact.website.replace(/^https?:\/\//, '')
  const rows = [
    { label: 'E-mail', value: contact.email, href: contact.email ? `mailto:${contact.email}` : '' },
    { label: 'Telefoon', value: contact.phone, href: contact.phone ? `tel:${contact.phone.replace(/\s+/g, '')}` : '' },
    { label: 'Website', value: website, href: website ? `https://${website}` : '' },
  ].filter((r) => r.value)

  return (
    <section id={id} className="scroll-mt-8">
      <SectionTitle nr={nr} title="Vragen? Neem gerust contact op" />
      <div className="grid sm:grid-cols-5 rounded-2xl overflow-hidden border border-gray-100">
        <div className="sm:col-span-2 bg-eoo-marine text-white p-6">
          <div className="w-12 h-12 rounded-full bg-eoo-blue flex items-center justify-center font-montserrat font-bold">
            {initials(contact.name || 'Easy Office Online')}
          </div>
          <div className="font-montserrat font-bold text-lg mt-3">{contact.name || 'Easy Office Online'}</div>
          {contact.role && <div className="text-eoo-cyan text-sm">{contact.role}</div>}
          <div className="text-[#8aafc7] text-xs mt-0.5">Easy Office Online</div>
        </div>
        <div className="sm:col-span-3 bg-[#f5f9fd] p-6 flex flex-col justify-center gap-2.5">
          {rows.map((r) => (
            <div key={r.label} className="flex items-baseline gap-3 text-sm">
              <span className="w-20 shrink-0 text-[11px] font-bold uppercase tracking-wide text-[#56708c]">{r.label}</span>
              <a href={r.href} className="text-eoo-marine hover:text-eoo-blue break-all">
                {r.value}
              </a>
            </div>
          ))}
          <div className="flex items-baseline gap-3 text-sm border-t border-[#ddeaf5] pt-2.5 mt-1">
            <span className="w-20 shrink-0 text-[11px] font-bold uppercase tracking-wide text-[#56708c]">Support</span>
            <span className="text-eoo-marine">
              {EOO_SUPPORT_EMAIL} · {EOO_SUPPORT_PHONE}
            </span>
          </div>
        </div>
      </div>

      <div className="text-center mt-10">
        <p className="text-sm text-[#56708c]">Eén aanspreekpunt voor al je ICT.</p>
        <p className="font-montserrat font-bold text-2xl text-eoo-marine mt-1">
          Dat is <em className="text-eoo-blue">Easy</em>.
        </p>
      </div>
    </section>
  )
}
