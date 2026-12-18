'use client'

import { resolveCover, switchTemplate, type ReportDraft } from '@/lib/content'
import { TEMPLATE_LIST, getTemplate } from '@/lib/templates'
import type { ReportCover } from '@/lib/types'
import { EditorCard, Field, inputCls } from './fields'

export function CoverEditor({
  draft,
  onChange,
  ownerName,
}: {
  draft: ReportDraft
  onChange: (draft: ReportDraft) => void
  ownerName: string
}) {
  const template = getTemplate(draft.template)
  const cover = draft.content.cover
  const defaults = resolveCover({
    template: draft.template,
    title: draft.title,
    clientName: draft.clientName,
    meetingDate: draft.meetingDate,
    creatorName: ownerName,
    cover: {},
  })
  const resolved = resolveCover({
    template: draft.template,
    title: draft.title,
    clientName: draft.clientName,
    meetingDate: draft.meetingDate,
    creatorName: draft.creatorLabel || ownerName,
    cover,
  })

  const setCover = (key: keyof ReportCover, value: string) =>
    onChange({ ...draft, content: { ...draft.content, cover: { ...cover, [key]: value } } })

  return (
    <EditorCard
      title="Voorblad"
      description="Alles wat op het voorblad staat. Laat een veld leeg om de standaardtekst te gebruiken."
    >
      <div>
        <span className="block text-xs font-semibold text-gray-600 mb-1">Soort gesprek</span>
        <div className="grid grid-cols-3 gap-2">
          {TEMPLATE_LIST.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onChange({ ...draft, template: t.id, content: switchTemplate(draft.content, t.id) })}
              className={`px-3 py-2 rounded-xl text-sm font-semibold border transition-colors ${
                draft.template === t.id
                  ? 'bg-eoo-blue text-white border-eoo-blue'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-eoo-blue/40'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-5">
        <div className="lg:col-span-3 space-y-3">
          <Field label="Label bovenaan">
            <input
              type="text"
              value={cover.eyebrow ?? ''}
              placeholder={defaults.eyebrow}
              onChange={(e) => setCover('eyebrow', e.target.value)}
              className={inputCls}
            />
          </Field>
          <Field label="Titel">
            <input
              type="text"
              value={draft.title}
              onChange={(e) => onChange({ ...draft, title: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label="Ondertitel">
            <input
              type="text"
              value={cover.subtitle ?? ''}
              placeholder={template.coverSubtitle}
              onChange={(e) => setCover('subtitle', e.target.value)}
              className={inputCls}
            />
          </Field>
          <div className="grid sm:grid-cols-2 gap-3">
            <Field label="Voor">
              <input
                type="text"
                value={cover.forValue ?? ''}
                placeholder={draft.clientName || 'Naam klant of bedrijf'}
                onChange={(e) => setCover('forValue', e.target.value)}
                className={inputCls}
              />
            </Field>
            <Field label="Opgesteld door">
              <input
                type="text"
                value={draft.creatorLabel}
                placeholder={ownerName}
                onChange={(e) => onChange({ ...draft, creatorLabel: e.target.value })}
                className={inputCls}
              />
            </Field>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <Field label="Datum gesprek">
              <input
                type="date"
                value={draft.meetingDate}
                onChange={(e) => onChange({ ...draft, meetingDate: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Voetregel">
              <input
                type="text"
                value={cover.footer ?? ''}
                placeholder={defaults.footer}
                onChange={(e) => setCover('footer', e.target.value)}
                className={inputCls}
              />
            </Field>
          </div>
        </div>

        {/* Mini-voorbeeld van het voorblad */}
        <div className="lg:col-span-2">
          <div className="bg-eoo-marine rounded-xl p-5 aspect-[1/1.414] flex flex-col justify-between text-white shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-white.png" alt="Easy Office Online" className="h-5 w-auto self-start" />
            <div>
              <div className="flex gap-1 mb-2">
                {['bg-eoo-blue', 'bg-eoo-green', 'bg-eoo-yellow', 'bg-eoo-orange'].map((c) => (
                  <span key={c} className={`h-1 w-5 rounded-full ${c}`} />
                ))}
              </div>
              <div className="text-[9px] font-bold uppercase tracking-widest text-eoo-green">
                {resolved.eyebrow}
              </div>
              <div className="font-montserrat font-bold text-base leading-tight mt-1 break-words">
                {resolved.title || 'Titel'}
              </div>
              <div className="text-[10px] text-eoo-cyan mt-1.5">{resolved.subtitle}</div>
            </div>
            <div>
              <div className="border-t border-eoo-blue/60 pt-2 grid grid-cols-3 gap-1.5">
                {[
                  ['Voor', resolved.forValue],
                  ['Opgesteld door', resolved.byValue],
                  ['Datum', resolved.dateText],
                ].map(([label, value]) => (
                  <div key={label} className="min-w-0">
                    <div className="text-[7px] uppercase tracking-wider text-eoo-green">{label}</div>
                    <div className="text-[9px] font-bold truncate">{value || '—'}</div>
                  </div>
                ))}
              </div>
              <div className="text-[7px] text-[#8aafc7] mt-2 truncate">{resolved.footer}</div>
            </div>
          </div>
        </div>
      </div>
    </EditorCard>
  )
}
