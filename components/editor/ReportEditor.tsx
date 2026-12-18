'use client'

import type { ReportDraft } from '@/lib/content'
import { getTemplate, sectionPlacement } from '@/lib/templates'
import type { ReportContent, ReportSection } from '@/lib/types'
import { CoverEditor } from './CoverEditor'
import { WordCheck } from './WordCheck'
import {
  AddButton,
  BulletList,
  EditorCard,
  Field,
  RemoveButton,
  inputCls,
  removeAt,
  updateAt,
} from './fields'

export function ReportEditor({
  draft,
  onChange,
  ownerName,
}: {
  draft: ReportDraft
  onChange: (draft: ReportDraft) => void
  ownerName: string
}) {
  const template = getTemplate(draft.template)
  const content = draft.content
  const set = (patch: Partial<ReportContent>) => onChange({ ...draft, content: { ...content, ...patch } })

  const stats = content.overview.stats
  const participantStat = stats.findIndex((s) => s.label.trim().toLowerCase() === 'deelnemers')
  const participantCount = content.participants.filter((p) => p.name.trim()).length

  const indexed = content.sections.map((section, index) => ({ section, index }))
  const sectionsBefore = indexed.filter((s) => sectionPlacement(template, s.section.id) === 'before')
  const sectionsAfter = indexed.filter((s) => sectionPlacement(template, s.section.id) === 'after')

  const setSection = (index: number, section: ReportSection) =>
    set({ sections: updateAt(content.sections, index, section) })

  const renderSection = ({ section, index }: { section: ReportSection; index: number }) => {
    const def = template.sections.find((d) => d.id === section.id)
    return (
      <EditorCard
        key={`${section.id}-${index}`}
        title={section.title || 'Onderdeel'}
        description={def ? `Wat hier hoort: ${def.guidance}.` : 'Eigen onderdeel.'}
      >
        <div className="flex gap-2 items-end">
          <Field label="Kop" className="flex-1">
            <input
              type="text"
              value={section.title}
              onChange={(e) => setSection(index, { ...section, title: e.target.value })}
              className={inputCls}
            />
          </Field>
          <RemoveButton
            label="Onderdeel verwijderen"
            onClick={() => set({ sections: removeAt(content.sections, index) })}
          />
        </div>
        <Field label="Inleiding (optioneel, één zin)">
          <textarea
            value={section.intro}
            rows={2}
            onChange={(e) => setSection(index, { ...section, intro: e.target.value })}
            className={`${inputCls} resize-y`}
          />
        </Field>
        <BulletList
          items={section.points}
          onChange={(points) => setSection(index, { ...section, points })}
          addLabel="Punt toevoegen"
        />
      </EditorCard>
    )
  }

  return (
    <div className="space-y-5">
      <WordCheck draft={draft} onChange={onChange} />

      <CoverEditor draft={draft} onChange={onChange} ownerName={ownerName} />

      <EditorCard title="Klant">
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Naam klant">
            <input
              type="text"
              value={draft.clientName}
              onChange={(e) => onChange({ ...draft, clientName: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label="E-mail klant" hint="Hier gaat de link naartoe als je het verslag verstuurt.">
            <input
              type="email"
              value={draft.clientEmail}
              onChange={(e) => onChange({ ...draft, clientEmail: e.target.value })}
              className={inputCls}
            />
          </Field>
        </div>
      </EditorCard>

      <EditorCard title="Samenvatting" description="Hooguit drie zinnen, en de belangrijkste punten in het kort.">
        <textarea
          value={content.overview.summary}
          rows={4}
          onChange={(e) => set({ overview: { ...content.overview, summary: e.target.value } })}
          className={`${inputCls} resize-y`}
        />
        <div>
          <span className="block text-xs font-semibold text-gray-600 mb-2">Belangrijkste punten</span>
          <BulletList
            items={content.overview.keyTakeaways}
            onChange={(keyTakeaways) => set({ overview: { ...content.overview, keyTakeaways } })}
            addLabel="Punt toevoegen"
          />
        </div>
        <div>
          <span className="block text-xs font-semibold text-gray-600 mb-2">Kerncijfers</span>
          <div className="space-y-2">
            {stats.map((stat, i) => (
              <div key={i} className="flex gap-2 items-center">
                <input
                  type="text"
                  value={stat.label}
                  placeholder="Label"
                  onChange={(e) =>
                    set({ overview: { ...content.overview, stats: updateAt(stats, i, { ...stat, label: e.target.value }) } })
                  }
                  className={`${inputCls} w-2/5`}
                />
                <input
                  type="text"
                  value={stat.value}
                  placeholder="Waarde"
                  onChange={(e) =>
                    set({ overview: { ...content.overview, stats: updateAt(stats, i, { ...stat, value: e.target.value }) } })
                  }
                  className={inputCls}
                />
                <RemoveButton
                  label="Kerncijfer verwijderen"
                  onClick={() => set({ overview: { ...content.overview, stats: removeAt(stats, i) } })}
                />
              </div>
            ))}
            <AddButton
              onClick={() =>
                set({ overview: { ...content.overview, stats: [...stats, { label: '', value: '' }] } })
              }
            >
              Kerncijfer toevoegen
            </AddButton>
          </div>
          {participantStat >= 0 && stats[participantStat].value.trim() !== String(participantCount) && (
            <p className="text-xs text-gray-500 mt-2">
              In de deelnemerslijst staan {participantCount} personen.{' '}
              <button
                type="button"
                className="text-eoo-blue font-semibold hover:underline"
                onClick={() =>
                  set({
                    overview: {
                      ...content.overview,
                      stats: updateAt(stats, participantStat, {
                        ...stats[participantStat],
                        value: String(participantCount),
                      }),
                    },
                  })
                }
              >
                Zet op {participantCount}
              </button>
            </p>
          )}
        </div>
      </EditorCard>

      <EditorCard title="Deelnemers">
        <div className="space-y-2">
          {content.participants.map((p, i) => (
            <div key={i} className="flex gap-2 items-center">
              <input
                type="text"
                placeholder="Naam"
                value={p.name}
                onChange={(e) => set({ participants: updateAt(content.participants, i, { ...p, name: e.target.value }) })}
                className={inputCls}
              />
              <input
                type="text"
                placeholder="Functie"
                value={p.role}
                onChange={(e) => set({ participants: updateAt(content.participants, i, { ...p, role: e.target.value }) })}
                className={inputCls}
              />
              <input
                type="text"
                placeholder="Bedrijf"
                value={p.company}
                onChange={(e) =>
                  set({ participants: updateAt(content.participants, i, { ...p, company: e.target.value }) })
                }
                className={inputCls}
              />
              <RemoveButton
                label="Deelnemer verwijderen"
                onClick={() => set({ participants: removeAt(content.participants, i) })}
              />
            </div>
          ))}
          <AddButton
            onClick={() => set({ participants: [...content.participants, { name: '', role: '', company: '' }] })}
          >
            Deelnemer toevoegen
          </AddButton>
        </div>
      </EditorCard>

      {sectionsBefore.map(renderSection)}

      <EditorCard
        title={template.highlightsTitle}
        description="Per onderwerp een paar korte punten. Eén scherp punt zegt meer dan drie vage."
      >
        <datalist id="highlight-categories">
          {template.categories.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
        <div className="space-y-4">
          {content.highlights.map((h, i) => (
            <div key={i} className="rounded-xl border border-gray-100 bg-gray-50/60 p-3 space-y-2">
              <div className="flex gap-2 items-center">
                <input
                  type="text"
                  list="highlight-categories"
                  value={h.title}
                  placeholder="Onderwerp, bijv. Telefonie"
                  onChange={(e) => set({ highlights: updateAt(content.highlights, i, { ...h, title: e.target.value }) })}
                  className={`${inputCls} font-semibold`}
                />
                <RemoveButton
                  label="Onderwerp verwijderen"
                  onClick={() => set({ highlights: removeAt(content.highlights, i) })}
                />
              </div>
              <BulletList
                items={h.points}
                onChange={(points) => set({ highlights: updateAt(content.highlights, i, { ...h, points }) })}
                addLabel="Punt toevoegen"
              />
            </div>
          ))}
          <AddButton onClick={() => set({ highlights: [...content.highlights, { title: '', points: [''] }] })}>
            Onderwerp toevoegen
          </AddButton>
        </div>
      </EditorCard>

      {sectionsAfter.map(renderSection)}

      <div>
        <AddButton
          onClick={() =>
            set({
              sections: [
                ...content.sections,
                { id: `eigen-${Date.now()}`, title: 'Nieuw onderdeel', intro: '', points: [''] },
              ],
            })
          }
        >
          Eigen onderdeel toevoegen
        </AddButton>
      </div>

      <EditorCard
        title="Offerte"
        description="Laat leeg als er geen offerte bij dit verslag hoort; dan verschijnt dit onderdeel niet."
      >
        <Field label="Inleiding">
          <textarea
            value={content.offer.intro}
            rows={2}
            onChange={(e) => set({ offer: { ...content.offer, intro: e.target.value } })}
            className={`${inputCls} resize-y`}
          />
        </Field>
        <div className="space-y-2">
          {content.offer.items.map((item, i) => (
            <div key={i} className="flex gap-2 items-center">
              <input
                type="text"
                placeholder="Dienst of product"
                value={item.description}
                onChange={(e) =>
                  set({ offer: { ...content.offer, items: updateAt(content.offer.items, i, { ...item, description: e.target.value }) } })
                }
                className={inputCls}
              />
              <input
                type="text"
                placeholder="Prijs"
                value={item.price}
                onChange={(e) =>
                  set({ offer: { ...content.offer, items: updateAt(content.offer.items, i, { ...item, price: e.target.value }) } })
                }
                className={`${inputCls} w-40`}
              />
              <RemoveButton
                label="Regel verwijderen"
                onClick={() => set({ offer: { ...content.offer, items: removeAt(content.offer.items, i) } })}
              />
            </div>
          ))}
          <AddButton
            onClick={() =>
              set({ offer: { ...content.offer, items: [...content.offer.items, { description: '', price: '' }] } })
            }
          >
            Regel toevoegen
          </AddButton>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Totaal">
            <input
              type="text"
              value={content.offer.total}
              onChange={(e) => set({ offer: { ...content.offer, total: e.target.value } })}
              className={inputCls}
            />
          </Field>
          <Field label="Geldigheid">
            <input
              type="text"
              value={content.offer.validity}
              placeholder="bijv. 30 dagen"
              onChange={(e) => set({ offer: { ...content.offer, validity: e.target.value } })}
              className={inputCls}
            />
          </Field>
        </div>
      </EditorCard>

      <EditorCard title="Volgende stappen" description="Wat er gaat gebeuren, door wie en wanneer.">
        <div className="space-y-2">
          {content.nextSteps.map((s, i) => (
            <div key={i} className="flex gap-2 items-center">
              <span className="w-6 h-6 rounded-full bg-eoo-blue text-white text-xs font-bold flex items-center justify-center shrink-0">
                {i + 1}
              </span>
              <input
                type="text"
                placeholder="Stap"
                value={s.step}
                onChange={(e) => set({ nextSteps: updateAt(content.nextSteps, i, { ...s, step: e.target.value }) })}
                className={inputCls}
              />
              <input
                type="text"
                placeholder="Wie"
                value={s.owner}
                onChange={(e) => set({ nextSteps: updateAt(content.nextSteps, i, { ...s, owner: e.target.value }) })}
                className={`${inputCls} w-40`}
              />
              <input
                type="text"
                placeholder="Wanneer"
                value={s.date}
                onChange={(e) => set({ nextSteps: updateAt(content.nextSteps, i, { ...s, date: e.target.value }) })}
                className={`${inputCls} w-36`}
              />
              <RemoveButton
                label="Stap verwijderen"
                onClick={() => set({ nextSteps: removeAt(content.nextSteps, i) })}
              />
            </div>
          ))}
          <AddButton onClick={() => set({ nextSteps: [...content.nextSteps, { step: '', owner: '', date: '' }] })}>
            Stap toevoegen
          </AddButton>
        </div>

        <div className="pt-2">
          <span className="block text-xs font-semibold text-gray-600 mb-2">Actiepunten</span>
          <div className="space-y-2">
            {content.actionItems.map((a, i) => (
              <div key={i} className="flex gap-2 items-center">
                <input
                  type="text"
                  placeholder="Actie"
                  value={a.action}
                  onChange={(e) =>
                    set({ actionItems: updateAt(content.actionItems, i, { ...a, action: e.target.value }) })
                  }
                  className={inputCls}
                />
                <input
                  type="text"
                  placeholder="Wie"
                  value={a.owner}
                  onChange={(e) =>
                    set({ actionItems: updateAt(content.actionItems, i, { ...a, owner: e.target.value }) })
                  }
                  className={`${inputCls} w-40`}
                />
                <input
                  type="text"
                  placeholder="Wanneer"
                  value={a.deadline}
                  onChange={(e) =>
                    set({ actionItems: updateAt(content.actionItems, i, { ...a, deadline: e.target.value }) })
                  }
                  className={`${inputCls} w-36`}
                />
                <RemoveButton
                  label="Actiepunt verwijderen"
                  onClick={() => set({ actionItems: removeAt(content.actionItems, i) })}
                />
              </div>
            ))}
            <AddButton
              onClick={() => set({ actionItems: [...content.actionItems, { action: '', owner: '', deadline: '' }] })}
            >
              Actiepunt toevoegen
            </AddButton>
          </div>
        </div>
      </EditorCard>

      <EditorCard
        title="Contact"
        description="Staat op de laatste pagina. Standaard jouw profiel; je functie en telefoonnummer stel je in bij Instellingen."
      >
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Naam">
            <input
              type="text"
              value={content.contact.name}
              onChange={(e) => set({ contact: { ...content.contact, name: e.target.value } })}
              className={inputCls}
            />
          </Field>
          <Field label="Functie">
            <input
              type="text"
              value={content.contact.role}
              onChange={(e) => set({ contact: { ...content.contact, role: e.target.value } })}
              className={inputCls}
            />
          </Field>
          <Field label="E-mail">
            <input
              type="email"
              value={content.contact.email}
              onChange={(e) => set({ contact: { ...content.contact, email: e.target.value } })}
              className={inputCls}
            />
          </Field>
          <Field label="Telefoon">
            <input
              type="tel"
              value={content.contact.phone}
              onChange={(e) => set({ contact: { ...content.contact, phone: e.target.value } })}
              className={inputCls}
            />
          </Field>
          <Field label="Website" className="sm:col-span-2">
            <input
              type="text"
              value={content.contact.website}
              onChange={(e) => set({ contact: { ...content.contact, website: e.target.value } })}
              className={inputCls}
            />
          </Field>
        </div>
      </EditorCard>
    </div>
  )
}
