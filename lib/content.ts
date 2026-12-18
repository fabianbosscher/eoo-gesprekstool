import type {
  ReportContact,
  ReportContent,
  ReportCover,
  ReportHighlight,
  ReportSection,
  ReportStat,
  ReportTerm,
  TermKind,
  TemplateId,
} from './types'
import { getTemplate, sectionPlacement, type TemplateDef } from './templates'
import { formatDateNL } from './dates'

export const EOO_WEBSITE = 'www.easyofficeonline.nl'
export const EOO_SUPPORT_EMAIL = 'support@eoo.nl'
export const EOO_SUPPORT_PHONE = '088 010 63 10'
const DEFAULT_FOOTER = 'Vertrouwelijk · Uitsluitend bestemd voor de geadresseerde'

export interface OwnerProfile {
  name: string
  jobTitle?: string | null
  email?: string | null
  phone?: string | null
}

// Alles wat de editor bewerkt: kolommen van het rapport plus de inhoud.
export interface ReportDraft {
  template: TemplateId
  title: string
  clientName: string
  clientEmail: string
  meetingDate: string
  creatorLabel: string
  content: ReportContent
}

const str = (v: unknown): string =>
  typeof v === 'string' ? v : typeof v === 'number' ? String(v) : ''

const strList = (v: unknown): string[] =>
  Array.isArray(v) ? v.map((x) => str(x).trim()).filter(Boolean) : []

const obj = (v: unknown): Record<string, unknown> =>
  v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {}

const objList = (v: unknown): Record<string, unknown>[] => (Array.isArray(v) ? v.map(obj) : [])

export function splitSentences(text: string): string[] {
  return text
    .replace(/([.!?])\s+/g, '$1\n')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)
}

const TERM_KINDS: TermKind[] = ['persoon', 'bedrijf', 'product', 'plaats', 'vakterm']

function toTerm(t: Record<string, unknown>): ReportTerm {
  const kind = TERM_KINDS.find((k) => k === t.kind) ?? 'vakterm'
  return {
    term: str(t.term).trim(),
    kind,
    uncertain: t.uncertain === true,
    suggestion: str(t.suggestion).trim(),
    reason: str(t.reason).trim(),
  }
}

export function defaultContact(owner?: OwnerProfile | null): ReportContact {
  return {
    name: owner?.name ?? '',
    role: owner?.jobTitle ?? '',
    email: owner?.email ?? '',
    phone: owner?.phone ?? '',
    website: EOO_WEBSITE,
  }
}

export function emptyContent(templateId: TemplateId, owner?: OwnerProfile | null): ReportContent {
  const template = getTemplate(templateId)
  return {
    schemaVersion: 2,
    overview: {
      summary: '',
      keyTakeaways: [],
      stats: template.stats.map((s) => ({ label: s.label, value: '' })),
    },
    participants: [],
    sections: template.sections.map((s) => ({ id: s.id, title: s.title, intro: '', points: [] })),
    highlights: [],
    offer: { intro: '', items: [], total: '', validity: '' },
    nextSteps: [],
    actionItems: [],
    contact: defaultContact(owner),
    cover: {},
    terms: [],
  }
}

function legacyStats(raw: Record<string, unknown>): ReportStat[] {
  return [
    { label: 'Duur', value: str(raw.duration) },
    { label: 'Deelnemers', value: str(raw.participants) },
    { label: 'Afspraken', value: str(raw.appointmentsPlanned) },
    { label: 'Deal', value: str(raw.dealValue) },
  ]
}

// Zet elke opgeslagen variant (ook rapporten van vóór de sjablonen) om naar de huidige structuur.
export function normalizeContent(
  raw: unknown,
  ctx: { template: TemplateId; owner?: OwnerProfile | null }
): ReportContent {
  const r = obj(raw)
  const isCurrent = r.schemaVersion === 2
  const overview = obj(r.overview)

  const stats: ReportStat[] = Array.isArray(overview.stats)
    ? objList(overview.stats).map((s) => ({ label: str(s.label), value: str(s.value) }))
    : legacyStats(obj(overview.stats))

  const highlights: ReportHighlight[] = objList(r.highlights)
    .map((h) => ({
      title: str(h.title),
      points: Array.isArray(h.points) ? strList(h.points) : splitSentences(str(h.content)),
    }))
    .filter((h) => h.title || h.points.length)

  let sections: ReportSection[]
  if (Array.isArray(r.sections)) {
    sections = objList(r.sections).map((s, i) => ({
      id: str(s.id) || `onderdeel-${i + 1}`,
      title: str(s.title),
      intro: str(s.intro),
      points: strList(s.points),
    }))
  } else {
    sections = []
    if (str(r.proposition).trim()) {
      sections.push({ id: 'propositie', title: 'Onze propositie', intro: str(r.proposition), points: [] })
    }
    if (str(r.collaboration).trim()) {
      sections.push({ id: 'samenwerking', title: 'Samenwerking', intro: str(r.collaboration), points: [] })
    }
  }

  const rawContact = obj(r.contact)
  // Oude rapporten hadden een door AI geraden contactpersoon; die klopte vaak niet.
  const contact: ReportContact =
    isCurrent || !ctx.owner
      ? {
          name: str(rawContact.name),
          role: str(rawContact.role),
          email: str(rawContact.email),
          phone: str(rawContact.phone),
          website: str(rawContact.website) || EOO_WEBSITE,
        }
      : defaultContact(ctx.owner)

  const offer = obj(r.offer)
  const cover = obj(r.cover)

  return {
    schemaVersion: 2,
    overview: {
      summary: str(overview.summary),
      keyTakeaways: strList(overview.keyTakeaways),
      stats,
    },
    participants: objList(r.participants)
      .map((p) => ({ name: str(p.name), role: str(p.role), company: str(p.company) }))
      .filter((p) => p.name || p.role || p.company),
    sections,
    highlights,
    offer: {
      intro: str(offer.intro),
      items: objList(offer.items)
        .map((i) => ({ description: str(i.description), price: str(i.price) }))
        .filter((i) => i.description || i.price),
      total: str(offer.total),
      validity: str(offer.validity),
    },
    nextSteps: objList(r.nextSteps)
      .map((s) => ({ step: str(s.step), date: str(s.date), owner: str(s.owner) }))
      .filter((s) => s.step),
    actionItems: objList(r.actionItems)
      .map((a) => ({ action: str(a.action), owner: str(a.owner), deadline: str(a.deadline) }))
      .filter((a) => a.action),
    contact,
    cover: {
      eyebrow: str(cover.eyebrow),
      subtitle: str(cover.subtitle),
      forValue: str(cover.forValue),
      footer: str(cover.footer),
    },
    terms: objList(r.terms).map(toTerm).filter((t) => t.term),
  }
}

// Wisselt van sjabloon: ingevulde onderdelen en kerncijfers blijven, lege van het oude sjabloon
// verdwijnen en de onderdelen en kerncijfers van het nieuwe sjabloon komen erbij.
export function switchTemplate(content: ReportContent, templateId: TemplateId): ReportContent {
  const template = getTemplate(templateId)
  const filled = content.sections.filter((s) => s.intro.trim() || s.points.some((p) => p.trim()))
  const sections = [
    ...template.sections.map(
      (def) => filled.find((s) => s.id === def.id) ?? { id: def.id, title: def.title, intro: '', points: [] }
    ),
    ...filled.filter((s) => !template.sections.some((def) => def.id === s.id)),
  ]
  const stats = [
    ...template.stats.map(
      (def) =>
        content.overview.stats.find((s) => s.label.trim().toLowerCase() === def.label.toLowerCase()) ?? {
          label: def.label,
          value: '',
        }
    ),
    ...content.overview.stats.filter(
      (s) => s.value.trim() && !template.stats.some((def) => def.label.toLowerCase() === s.label.trim().toLowerCase())
    ),
  ]
  return { ...content, sections, overview: { ...content.overview, stats } }
}

// Haalt lege regels weg voordat er opgeslagen wordt.
export function cleanContent(content: ReportContent): ReportContent {
  const keep = (s: string) => s.trim().length > 0
  return {
    ...content,
    overview: {
      summary: content.overview.summary.trim(),
      keyTakeaways: content.overview.keyTakeaways.map((s) => s.trim()).filter(keep),
      stats: content.overview.stats.filter((s) => keep(s.label) || keep(s.value)),
    },
    participants: content.participants.filter((p) => keep(p.name) || keep(p.role) || keep(p.company)),
    sections: content.sections.map((s) => ({
      ...s,
      points: s.points.map((p) => p.trim()).filter(keep),
    })),
    highlights: content.highlights
      .map((h) => ({ title: h.title.trim(), points: h.points.map((p) => p.trim()).filter(keep) }))
      .filter((h) => h.title || h.points.length),
    offer: {
      ...content.offer,
      items: content.offer.items.filter((i) => keep(i.description) || keep(i.price)),
    },
    nextSteps: content.nextSteps.filter((s) => keep(s.step)),
    actionItems: content.actionItems.filter((a) => keep(a.action)),
  }
}

export interface ResolvedCover {
  eyebrow: string
  title: string
  subtitle: string
  forValue: string
  byValue: string
  dateText: string
  footer: string
}

export function resolveCover(input: {
  template: TemplateId
  title: string
  clientName: string
  meetingDate: string | Date
  creatorName: string
  cover: Partial<ReportCover>
}): ResolvedCover {
  const template = getTemplate(input.template)
  const pick = (value: string | undefined, fallback: string) => (value && value.trim() ? value.trim() : fallback)
  return {
    eyebrow: pick(input.cover.eyebrow, template.label),
    title: input.title,
    subtitle: pick(input.cover.subtitle, template.coverSubtitle),
    forValue: pick(input.cover.forValue, input.clientName),
    byValue: input.creatorName || 'Easy Office Online',
    dateText: formatDateNL(input.meetingDate),
    footer: pick(input.cover.footer, DEFAULT_FOOTER),
  }
}

export function splitSections(content: ReportContent, template: TemplateDef) {
  const filled = content.sections.filter((s) => s.intro.trim() || s.points.length)
  return {
    before: filled.filter((s) => sectionPlacement(template, s.id) === 'before'),
    after: filled.filter((s) => sectionPlacement(template, s.id) === 'after'),
  }
}

export function hasOffer(content: ReportContent): boolean {
  const o = content.offer
  return o.items.length > 0 || !!o.total.trim() || !!o.intro.trim()
}

// Geen lookbehind: die werkt niet in oudere Safari-versies.
function termRegExp(term: string): RegExp | null {
  const needle = term.trim()
  if (!needle) return null
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}(?=[^\\p{L}\\p{N}]|$)`, 'giu')
}

// Vervangt een heel woord (of woordgroep), ongeacht hoofdletters.
export function replaceTerm(text: string, from: string, to: string): string {
  const re = termRegExp(from)
  return re ? text.replace(re, (_m, before: string) => before + to) : text
}

function countTerm(text: string, term: string): number {
  const re = termRegExp(term)
  return re ? (text.match(re) ?? []).length : 0
}

// Velden die nooit door een woordvervanging mogen veranderen.
const SKIP_KEYS = new Set(['id', 'email', 'phone', 'website'])

function mapStrings<T>(value: T, fn: (s: string) => string): T {
  if (typeof value === 'string') return fn(value) as T
  if (Array.isArray(value)) return value.map((v) => mapStrings(v, fn)) as T
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [key, v] of Object.entries(value)) out[key] = SKIP_KEYS.has(key) ? v : mapStrings(v, fn)
    return out as T
  }
  return value
}

export function mapContentStrings(content: ReportContent, fn: (s: string) => string): ReportContent {
  return mapStrings(content, fn)
}

// Vervangt een woord overal in het verslag en geeft terug hoe vaak dat gebeurde.
export function replaceInDraft(
  draft: ReportDraft,
  from: string,
  to: string
): { draft: ReportDraft; count: number } {
  const { terms, ...rest } = draft.content
  let count = 0
  const replace = (s: string) => {
    count += countTerm(s, from)
    return replaceTerm(s, from, to)
  }
  const replaced = mapStrings(rest, replace)
  const title = replace(draft.title)
  const clientName = replace(draft.clientName)
  const creatorLabel = replace(draft.creatorLabel)
  if (count === 0) return { draft, count }
  return {
    count,
    draft: {
      ...draft,
      title,
      clientName,
      creatorLabel,
      content: { ...replaced, terms },
    },
  }
}

export function applyCorrections(text: string, corrections: { wrong: string; correct: string }[]): string {
  return corrections.reduce((acc, c) => replaceTerm(acc, c.wrong, c.correct), text)
}

const KIND_ORDER: Record<TermKind, number> = { persoon: 0, bedrijf: 1, product: 2, plaats: 3, vakterm: 4 }

// Alle namen en termen: wat Claude vond, aangevuld met deelnemers, hun bedrijven en de klant.
export function collectTerms(draft: ReportDraft): ReportTerm[] {
  const seen = new Map<string, ReportTerm>()
  const add = (term: ReportTerm) => {
    const key = term.term.trim().toLowerCase()
    if (key && !seen.has(key)) seen.set(key, term)
  }
  draft.content.terms.forEach(add)
  const derived = (term: string, kind: TermKind): ReportTerm => ({
    term: term.trim(),
    kind,
    uncertain: false,
    suggestion: '',
    reason: '',
  })
  draft.content.participants.forEach((p) => {
    add(derived(p.name, 'persoon'))
    if (p.company !== 'Easy Office Online') add(derived(p.company, 'bedrijf'))
  })
  add(derived(draft.clientName, 'persoon'))
  return [...seen.values()].sort(
    (a, b) =>
      Number(b.uncertain) - Number(a.uncertain) ||
      KIND_ORDER[a.kind] - KIND_ORDER[b.kind] ||
      a.term.localeCompare(b.term, 'nl')
  )
}

// Voert een reeks aanpassingen overal door en houdt de lijst met termen bij.
export function applyTermChanges(
  draft: ReportDraft,
  changes: { from: string; to: string }[]
): { draft: ReportDraft; count: number } {
  let next = draft
  let count = 0
  for (const { from, to } of changes) {
    if (!from.trim() || !to.trim() || from.trim() === to.trim()) continue
    const result = replaceInDraft(next, from, to)
    next = result.draft
    count += result.count
  }
  const changed = new Map(changes.map((c) => [c.from.trim().toLowerCase(), c.to.trim()]))
  const terms = next.content.terms.map((t) => {
    const to = changed.get(t.term.toLowerCase())
    return to ? { ...t, term: to, uncertain: false, suggestion: '', reason: '' } : t
  })
  return { draft: { ...next, content: { ...next.content, terms } }, count }
}

// Markeert een twijfelgeval als goedgekeurd.
export function confirmTerm(draft: ReportDraft, term: string): ReportDraft {
  const key = term.trim().toLowerCase()
  return {
    ...draft,
    content: {
      ...draft.content,
      terms: draft.content.terms.map((t) =>
        t.term.toLowerCase() === key ? { ...t, uncertain: false, suggestion: '', reason: '' } : t
      ),
    },
  }
}
