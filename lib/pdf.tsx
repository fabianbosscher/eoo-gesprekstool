import { Document, Font, Image, Link, Page, StyleSheet, Text, View, renderToBuffer } from '@react-pdf/renderer'
import type { ReactNode } from 'react'
import type { ReportSection } from './types'
import { getTemplate } from './templates'
import {
  EOO_SUPPORT_EMAIL,
  EOO_SUPPORT_PHONE,
  hasOffer,
  mapContentStrings,
  resolveCover,
  splitSections,
} from './content'
import type { ReportView } from './report-view'
import { LOGO_COLOR_DATA_URL, LOGO_WHITE_DATA_URL } from './logos'
import { MONTSERRAT_BOLD, MONTSERRAT_BOLD_ITALIC, MONTSERRAT_REGULAR } from './fonts'

Font.register({
  family: 'Montserrat',
  fonts: [
    { src: MONTSERRAT_REGULAR, fontWeight: 400 },
    { src: MONTSERRAT_BOLD, fontWeight: 700 },
    { src: MONTSERRAT_BOLD_ITALIC, fontWeight: 700, fontStyle: 'italic' },
  ],
})
// Nederlandse woorden niet op Engelse wijze afbreken.
Font.registerHyphenationCallback((word) => [word])

// EOO-huisstijl
const C = {
  marine: '#03173D',
  blue: '#208AD0',
  green: '#53D4A7',
  cyan: '#4FB7D2',
  yellow: '#FDC652',
  orange: '#E07F51',
  violet: '#CBA2D6',
  pink: '#F39CA4',
  offWhite: '#FDFDFD',
  white: '#FFFFFF',
  card: '#F5F9FD',
  line: '#DDEAF5',
  row: '#E8F2FA',
  muted: '#8AAFC7',
  meta: '#56708C',
}
const ACCENTS = [C.blue, C.green, C.yellow, C.orange, C.violet, C.cyan, C.pink]
const LOGO_RATIO = 2.548
// Op deze kleuren is marine tekst beter leesbaar dan wit.
const LIGHT_ACCENTS = new Set([C.yellow, C.green, C.violet, C.pink, C.cyan])

const s = StyleSheet.create({
  // Voorblad
  coverPage: { backgroundColor: C.marine, fontFamily: 'Montserrat', color: C.white },
  coverInner: { flex: 1, paddingTop: 54, paddingBottom: 46, paddingHorizontal: 56, justifyContent: 'space-between' },
  coverStrip: { flexDirection: 'row', marginBottom: 18 },
  coverStripBar: { width: 28, height: 4, borderRadius: 2, marginRight: 5 },
  coverEyebrow: { fontSize: 10, fontWeight: 700, color: C.green, textTransform: 'uppercase', letterSpacing: 2 },
  coverTitle: { fontSize: 32, fontWeight: 700, color: C.white, lineHeight: 1.18, marginTop: 12 },
  coverSubtitle: { fontSize: 13, color: C.cyan, marginTop: 16, lineHeight: 1.4 },
  coverMeta: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: C.blue, paddingTop: 18 },
  coverMetaCol: { flex: 1, paddingRight: 12 },
  coverMetaLabel: { fontSize: 7.5, fontWeight: 700, color: C.green, textTransform: 'uppercase', letterSpacing: 1.2 },
  coverMetaValue: { fontSize: 11, fontWeight: 700, color: C.white, marginTop: 4, lineHeight: 1.3 },
  coverFooter: { fontSize: 7.5, color: C.muted, marginTop: 22 },

  // Inhoudspagina's
  page: {
    backgroundColor: C.offWhite,
    fontFamily: 'Montserrat',
    fontSize: 9.5,
    color: C.marine,
    paddingTop: 74,
    paddingBottom: 62,
    paddingHorizontal: 50,
    lineHeight: 1.5,
  },
  header: {
    position: 'absolute',
    top: 28,
    left: 50,
    right: 50,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 9,
    borderBottomWidth: 1,
    borderBottomColor: C.line,
  },
  headerText: { fontSize: 7.5, color: C.meta },
  footer: {
    position: 'absolute',
    bottom: 26,
    left: 50,
    right: 50,
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontSize: 7,
    color: C.muted,
  },

  section: { marginBottom: 22 },
  headingNr: { fontSize: 8, fontWeight: 700, color: C.blue, letterSpacing: 1.5 },
  h1: { fontSize: 17, fontWeight: 700, color: C.marine, marginTop: 2, marginBottom: 10, lineHeight: 1.25 },
  h3: { fontSize: 10, fontWeight: 700, color: C.marine, marginBottom: 6 },
  lead: { fontSize: 10.5, lineHeight: 1.6, color: C.marine },
  paragraph: { fontSize: 9.5, lineHeight: 1.55, color: C.marine, marginBottom: 6 },
  meta: { fontSize: 8, color: C.meta, lineHeight: 1.4 },

  bulletRow: { flexDirection: 'row', marginBottom: 4 },
  bulletDot: { width: 4.5, height: 4.5, borderRadius: 2.25, marginTop: 5, marginRight: 8 },
  bulletText: { flex: 1, fontSize: 9.5, lineHeight: 1.5, color: C.marine },

  box: { backgroundColor: C.card, borderRadius: 6, padding: 14, marginTop: 12 },
  accentBox: {
    backgroundColor: C.card,
    borderRadius: 6,
    borderLeftWidth: 3,
    borderLeftColor: C.blue,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },

  stats: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 12, gap: 8 },
  stat: {
    flexGrow: 1,
    flexBasis: '22%',
    backgroundColor: C.card,
    borderRadius: 5,
    borderTopWidth: 3,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  statValue: { fontSize: 14, fontWeight: 700, color: C.marine, textAlign: 'center' },
  statLabel: {
    fontSize: 7,
    fontWeight: 700,
    color: C.meta,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: 3,
    textAlign: 'center',
  },

  people: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  person: {
    width: '48.8%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.card,
    borderRadius: 6,
    padding: 9,
  },
  avatar: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 9,
  },
  avatarText: { fontSize: 8.5, fontWeight: 700, lineHeight: 1 },
  personName: { fontSize: 9.5, fontWeight: 700, color: C.marine, lineHeight: 1.3 },

  topic: {
    flexDirection: 'row',
    backgroundColor: C.card,
    borderRadius: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 7,
  },
  topicBar: { width: 3, borderRadius: 1.5, marginRight: 11 },
  topicTitle: { fontSize: 10, fontWeight: 700, color: C.marine, marginBottom: 4 },

  table: { borderRadius: 6, marginTop: 4 },
  thead: {
    flexDirection: 'row',
    backgroundColor: C.marine,
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  th: { fontSize: 7.5, fontWeight: 700, color: C.white, textTransform: 'uppercase', letterSpacing: 0.8 },
  tr: { flexDirection: 'row', paddingVertical: 7, paddingHorizontal: 10 },
  td: { fontSize: 9, color: C.marine, lineHeight: 1.4, paddingRight: 8 },
  tdStrong: { fontWeight: 700 },
  ttotal: {
    flexDirection: 'row',
    backgroundColor: C.blue,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
  },
  ttotalText: { fontSize: 10, fontWeight: 700, color: C.white },

  stepRow: { flexDirection: 'row' },
  stepRail: { width: 22, alignItems: 'center', marginRight: 10 },
  stepCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: C.blue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNr: { fontSize: 8.5, fontWeight: 700, color: C.white, lineHeight: 1 },
  stepLine: { width: 1.5, flexGrow: 1, backgroundColor: C.line, marginVertical: 3 },
  stepBody: { flex: 1, paddingTop: 2, paddingBottom: 12 },
  stepText: { fontSize: 9.5, fontWeight: 700, color: C.marine, lineHeight: 1.4 },

  booking: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EAF9F3',
    borderRadius: 6,
    borderLeftWidth: 3,
    borderLeftColor: C.green,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginTop: 14,
  },
  bookingButton: {
    backgroundColor: C.blue,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 5,
  },
  bookingButtonText: { fontSize: 8.5, fontWeight: 700, color: C.white },

  contactCard: { flexDirection: 'row', borderRadius: 8, marginTop: 2 },
  contactLeft: {
    width: '42%',
    backgroundColor: C.marine,
    padding: 18,
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
    justifyContent: 'center',
  },
  contactRight: {
    flex: 1,
    backgroundColor: C.card,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    justifyContent: 'center',
  },
  contactName: { fontSize: 13, fontWeight: 700, color: C.white, lineHeight: 1.3, marginTop: 10 },
  contactRole: { fontSize: 9, color: C.cyan, marginTop: 2 },
  contactCompany: { fontSize: 8, color: C.muted, marginTop: 2 },
  contactRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4 },
  contactLabel: {
    width: 62,
    fontSize: 7,
    fontWeight: 700,
    color: C.meta,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  contactValue: { flex: 1, fontSize: 9.5, color: C.marine },
  closing: { marginTop: 30, alignItems: 'center' },
  closingLine: { fontSize: 10, color: C.meta, textAlign: 'center' },
  tagline: { fontSize: 17, fontWeight: 700, color: C.marine, textAlign: 'center', marginTop: 4 },
})

// Montserrat heeft geen emoji of vinkjes; die zouden als lege vakjes verschijnen.
const UNSUPPORTED = new RegExp(
  '[\\p{Extended_Pictographic}\\u{FE0F}\\u{200D}\\u{2610}\\u{2611}\\u{2713}\\u{2714}\\u{2717}\\u{2718}]',
  'gu'
)
const clean = (text: string) => text.replace(UNSUPPORTED, '').replace(/ {2,}/g, ' ').trim()

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .slice(0, 2)
    .join('')
}

function Heading({ nr, title }: { nr: number; title: string }) {
  return (
    <View minPresenceAhead={60}>
      <Text style={s.headingNr}>{String(nr).padStart(2, '0')}</Text>
      <Text style={s.h1}>{title}</Text>
    </View>
  )
}

function Bullets({ items, color = C.green }: { items: string[]; color?: string }) {
  return (
    <View>
      {items.map((item, i) => (
        <View key={i} style={s.bulletRow} wrap={false}>
          <View style={[s.bulletDot, { backgroundColor: color }]} />
          <Text style={s.bulletText}>{item}</Text>
        </View>
      ))}
    </View>
  )
}

function Avatar({ name, color, size = 26 }: { name: string; color: string; size?: number }) {
  return (
    <View style={[s.avatar, { backgroundColor: color, width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[s.avatarText, { color: LIGHT_ACCENTS.has(color) ? C.marine : C.white, fontSize: size * 0.34 }]}>
        {initials(name) || '?'}
      </Text>
    </View>
  )
}

const HIGHLIGHTED_SECTIONS = new Set(['propositie', 'advies', 'afspraken'])

function TemplateSection({ section, nr }: { section: ReportSection; nr: number }) {
  const body = (
    <>
      {section.intro ? <Text style={s.paragraph}>{section.intro}</Text> : null}
      {section.points.length > 0 && <Bullets items={section.points} />}
    </>
  )
  return (
    <View style={s.section}>
      <Heading nr={nr} title={section.title} />
      {HIGHLIGHTED_SECTIONS.has(section.id) ? <View style={s.accentBox}>{body}</View> : body}
    </View>
  )
}

export function ReportPDF({ view }: { view: ReportView }) {
  const template = getTemplate(view.template)
  const content = mapContentStrings(view.content, clean)
  const cover = resolveCover({
    template: view.template,
    title: clean(view.title),
    clientName: clean(view.clientName),
    meetingDate: view.meetingDate,
    creatorName: clean(view.creatorName),
    cover: content.cover,
  })
  const { before, after } = splitSections(content, template)
  const { overview, participants, highlights, offer, nextSteps, actionItems, contact } = content
  const showNextSteps = nextSteps.length > 0 || actionItems.length > 0 || !!view.bookingUrl

  let nr = 0
  const blocks: ReactNode[] = []

  blocks.push(
    <View key="samenvatting" style={s.section}>
      <Heading nr={++nr} title="Samenvatting" />
      {overview.summary ? <Text style={s.lead}>{overview.summary}</Text> : null}
      {overview.keyTakeaways.length > 0 && (
        <View style={s.box} wrap={false}>
          <Text style={s.h3}>In het kort</Text>
          <Bullets items={overview.keyTakeaways} />
        </View>
      )}
      {overview.stats.length > 0 && (
        <View style={s.stats} wrap={false}>
          {overview.stats.map((stat, i) => (
            <View key={i} style={[s.stat, { borderTopColor: [C.blue, C.green, C.yellow, C.orange][i % 4] }]}>
              <Text style={s.statValue}>{stat.value || '—'}</Text>
              <Text style={s.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  )

  if (participants.length > 0) {
    blocks.push(
      <View key="deelnemers" style={s.section}>
        <Heading nr={++nr} title="Deelnemers" />
        <View style={s.people}>
          {participants.map((p, i) => (
            <View key={i} style={s.person} wrap={false}>
              <Avatar name={p.name} color={ACCENTS[i % ACCENTS.length]} />
              <View style={{ flex: 1 }}>
                <Text style={s.personName}>{p.name || 'Onbekend'}</Text>
                {p.role || p.company ? (
                  <Text style={s.meta}>{[p.role, p.company].filter(Boolean).join(' · ')}</Text>
                ) : null}
              </View>
            </View>
          ))}
        </View>
      </View>
    )
  }

  before.forEach((section) => blocks.push(<TemplateSection key={section.id} section={section} nr={++nr} />))

  if (highlights.length > 0) {
    blocks.push(
      <View key="besproken" style={s.section}>
        <Heading nr={++nr} title={template.highlightsTitle} />
        {highlights.map((h, i) => {
          const color = ACCENTS[i % ACCENTS.length]
          return (
            <View key={i} style={s.topic} wrap={false}>
              <View style={[s.topicBar, { backgroundColor: color }]} />
              <View style={{ flex: 1 }}>
                {h.title ? <Text style={s.topicTitle}>{h.title}</Text> : null}
                <Bullets items={h.points} color={color} />
              </View>
            </View>
          )
        })}
      </View>
    )
  }

  after.forEach((section) => blocks.push(<TemplateSection key={section.id} section={section} nr={++nr} />))

  if (hasOffer(content)) {
    blocks.push(
      <View key="offerte" style={s.section}>
        <Heading nr={++nr} title="Ons voorstel" />
        {offer.intro ? <Text style={s.paragraph}>{offer.intro}</Text> : null}
        {(offer.items.length > 0 || !!offer.total) && (
          <View style={s.table}>
            <View style={s.thead}>
              <Text style={[s.th, { flex: 3 }]}>Omschrijving</Text>
              <Text style={[s.th, { flex: 1, textAlign: 'right' }]}>Prijs</Text>
            </View>
            {offer.items.map((item, i) => (
              <View key={i} style={[s.tr, { backgroundColor: i % 2 === 0 ? C.row : C.white }]} wrap={false}>
                <Text style={[s.td, { flex: 3 }]}>{item.description}</Text>
                <Text style={[s.td, s.tdStrong, { flex: 1, textAlign: 'right', paddingRight: 0 }]}>
                  {item.price || '—'}
                </Text>
              </View>
            ))}
            {offer.total ? (
              <View style={s.ttotal} wrap={false}>
                <Text style={[s.ttotalText, { flex: 3 }]}>Totaal</Text>
                <Text style={[s.ttotalText, { flex: 1, textAlign: 'right' }]}>{offer.total}</Text>
              </View>
            ) : null}
          </View>
        )}
        {offer.validity ? <Text style={[s.meta, { marginTop: 6 }]}>Geldigheid: {offer.validity}</Text> : null}
      </View>
    )
  }

  if (showNextSteps) {
    blocks.push(
      <View key="stappen" style={s.section}>
        <Heading nr={++nr} title="Zo gaan we verder" />
        {nextSteps.map((step, i) => {
          const detail = [step.owner && `Wie: ${step.owner}`, step.date && `Wanneer: ${step.date}`]
            .filter(Boolean)
            .join('     ')
          return (
            <View key={i} style={s.stepRow} wrap={false}>
              <View style={s.stepRail}>
                <View style={s.stepCircle}>
                  <Text style={s.stepNr}>{i + 1}</Text>
                </View>
                {i < nextSteps.length - 1 && <View style={s.stepLine} />}
              </View>
              <View style={s.stepBody}>
                <Text style={s.stepText}>{step.step}</Text>
                {detail ? <Text style={s.meta}>{detail}</Text> : null}
              </View>
            </View>
          )
        })}

        {actionItems.length > 0 && (
          <View style={{ marginTop: nextSteps.length ? 8 : 0 }}>
            <Text style={s.h3}>Actiepunten</Text>
            <View style={s.table}>
              <View style={s.thead}>
                <Text style={[s.th, { flex: 3 }]}>Actie</Text>
                <Text style={[s.th, { flex: 1.4 }]}>Wie</Text>
                <Text style={[s.th, { flex: 1.2 }]}>Wanneer</Text>
              </View>
              {actionItems.map((a, i) => (
                <View
                  key={i}
                  style={[
                    s.tr,
                    { backgroundColor: i % 2 === 0 ? C.row : C.white },
                    i === actionItems.length - 1 ? { borderBottomLeftRadius: 6, borderBottomRightRadius: 6 } : {},
                  ]}
                  wrap={false}
                >
                  <Text style={[s.td, { flex: 3 }]}>{a.action}</Text>
                  <Text style={[s.td, s.tdStrong, { flex: 1.4 }]}>{a.owner || '—'}</Text>
                  <Text style={[s.td, { flex: 1.2 }]}>{a.deadline || '—'}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {view.bookingUrl ? (
          <View style={s.booking} wrap={false}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={s.h3}>Plan direct een vervolgafspraak</Text>
              <Text style={s.meta}>Kies zelf een moment dat jou uitkomt in onze online agenda.</Text>
            </View>
            <Link src={view.bookingUrl} style={{ textDecoration: 'none' }}>
              <View style={s.bookingButton}>
                <Text style={s.bookingButtonText}>Afspraak plannen</Text>
              </View>
            </Link>
          </View>
        ) : null}
      </View>
    )
  }

  const contactRows = [
    ['E-mail', contact.email],
    ['Telefoon', contact.phone],
    ['Website', contact.website],
  ].filter(([, value]) => value)

  blocks.push(
    <View key="contact" style={s.section} wrap={false}>
      <Heading nr={++nr} title="Vragen? Neem gerust contact op" />
      <View style={s.contactCard}>
        <View style={s.contactLeft}>
          <Avatar name={contact.name || 'Easy Office Online'} color={C.blue} size={34} />
          <Text style={s.contactName}>{contact.name || 'Easy Office Online'}</Text>
          {contact.role ? <Text style={s.contactRole}>{contact.role}</Text> : null}
          <Text style={s.contactCompany}>Easy Office Online</Text>
        </View>
        <View style={s.contactRight}>
          {contactRows.map(([label, value]) => (
            <View key={label} style={s.contactRow}>
              <Text style={s.contactLabel}>{label}</Text>
              <Text style={s.contactValue}>{value}</Text>
            </View>
          ))}
          <View style={[s.contactRow, { marginTop: 6, borderTopWidth: 1, borderTopColor: C.line, paddingTop: 8 }]}>
            <Text style={s.contactLabel}>Support</Text>
            <Text style={[s.contactValue, { fontSize: 8.5 }]}>
              {EOO_SUPPORT_EMAIL} · {EOO_SUPPORT_PHONE}
            </Text>
          </View>
        </View>
      </View>
      <View style={s.closing}>
        <Text style={s.closingLine}>Eén aanspreekpunt voor al je ICT.</Text>
        <Text style={s.tagline}>
          Dat is <Text style={{ fontStyle: 'italic', color: C.blue }}>Easy</Text>.
        </Text>
      </View>
    </View>
  )

  return (
    <Document
      title={cover.title}
      author={cover.byValue}
      subject={`${cover.eyebrow} · ${cover.forValue}`}
      creator="Easy Office Online"
      producer="Easy Office Online"
    >
      <Page size="A4" style={s.coverPage}>
        <View style={s.coverInner}>
          <Image src={LOGO_WHITE_DATA_URL} style={{ height: 30, width: 30 * LOGO_RATIO }} />

          <View>
            <View style={s.coverStrip}>
              {[C.blue, C.green, C.yellow, C.orange].map((color) => (
                <View key={color} style={[s.coverStripBar, { backgroundColor: color }]} />
              ))}
            </View>
            <Text style={s.coverEyebrow}>{cover.eyebrow}</Text>
            <Text style={s.coverTitle}>{cover.title}</Text>
            {cover.subtitle ? <Text style={s.coverSubtitle}>{cover.subtitle}</Text> : null}
          </View>

          <View>
            <View style={s.coverMeta}>
              {[
                ['Voor', cover.forValue],
                ['Opgesteld door', cover.byValue],
                ['Datum', cover.dateText],
              ].map(([label, value]) => (
                <View key={label} style={s.coverMetaCol}>
                  <Text style={s.coverMetaLabel}>{label}</Text>
                  <Text style={s.coverMetaValue}>{value || '—'}</Text>
                </View>
              ))}
            </View>
            {cover.footer ? <Text style={s.coverFooter}>{cover.footer}</Text> : null}
          </View>
        </View>
      </Page>

      <Page size="A4" style={s.page}>
        <View fixed style={s.header}>
          <Image src={LOGO_COLOR_DATA_URL} style={{ height: 15, width: 15 * LOGO_RATIO }} />
          <Text style={s.headerText}>
            {cover.eyebrow} · {cover.forValue}
          </Text>
        </View>
        <View fixed style={s.footer}>
          <Text>
            Easy Office Online · {EOO_SUPPORT_EMAIL} · {EOO_SUPPORT_PHONE}
          </Text>
          <Text render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
        </View>

        {blocks}
      </Page>
    </Document>
  )
}

export async function renderReportPDF(view: ReportView): Promise<Buffer> {
  // Direct aanroepen geeft het <Document>-element terug dat renderToBuffer verwacht.
  return renderToBuffer(ReportPDF({ view }))
}
