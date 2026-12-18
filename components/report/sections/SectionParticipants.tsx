import type { ReportParticipant } from '@/lib/types'
import { SectionTitle } from './SectionTitle'

const AVATAR = ['bg-eoo-blue text-white', 'bg-eoo-green text-eoo-marine', 'bg-eoo-yellow text-eoo-marine', 'bg-eoo-orange text-white', 'bg-eoo-violet text-eoo-marine']

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((n) => n[0]?.toUpperCase() ?? '')
    .slice(0, 2)
    .join('')

export function SectionParticipants({
  id,
  nr,
  participants,
}: {
  id: string
  nr: number
  participants: ReportParticipant[]
}) {
  return (
    <section id={id} className="scroll-mt-8">
      <SectionTitle nr={nr} title="Deelnemers" />
      <div className="grid sm:grid-cols-2 gap-3">
        {participants.map((p, i) => (
          <div key={i} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 font-montserrat font-bold text-sm ${
                AVATAR[i % AVATAR.length]
              }`}
            >
              {initials(p.name) || '?'}
            </div>
            <div className="min-w-0">
              <div className="font-montserrat font-bold text-eoo-marine">{p.name}</div>
              {(p.role || p.company) && (
                <div className="text-sm text-[#56708c]">{[p.role, p.company].filter(Boolean).join(' · ')}</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
