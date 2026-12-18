import Anthropic from '@anthropic-ai/sdk'
import type { OfferMode, ReportContent, TemplateId } from './types'
import { getTemplate, type TemplateDef } from './templates'
import { defaultContact, normalizeContent, type OwnerProfile } from './content'

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

const MODEL = 'claude-sonnet-4-6'
const TOOL_NAME = 'verslag_opslaan'

const SYSTEM_PROMPT = `Je schrijft gespreksverslagen namens Easy Office Online (EOO), de ICT-partner voor het MKB: digitale werkplekken, internet en telefonie, alles onder één dak. Het verslag gaat naar de klant.

Schrijfstijl (EOO-huisstijl):
- Schrijf zoals je praat: korte, actieve zinnen in helder Nederlands. Geen jargon; leg een afkorting kort uit als die echt nodig is.
- "We" en "wij" zijn Easy Office Online. Spreek de klant aan met "jullie" (de organisatie) of "je".
- Vriendelijk en positief. Knelpunten benoem je eerlijk en oplossingsgericht.
- Geen emoji en geen opsommingstekens of streepjes aan het begin van een punt; de opmaak zet zelf bullets.

Kort en krachtig:
- Samenvatting: hooguit 3 zinnen.
- Belangrijkste punten: 3 tot 5, elk één zin van hooguit 15 woorden.
- Besproken punten: per categorie 1 tot 4 punten, elk één zin van hooguit 15 woorden. Liever één scherp punt dan drie vage. Zeg niet twee keer hetzelfde in verschillende onderdelen.
- Onderdelen (sections): een intro van hooguit één zin (mag leeg) en 2 tot 5 punten van hooguit 20 woorden.
- Volgende stappen en actiepunten: concreet, met wie en wanneer als dat in het gesprek genoemd is.

Feiten:
- Gebruik alleen wat in de transcriptie staat. Verzin niets: geen namen, functies, bedragen of data. Ontbreekt iets, laat het veld dan leeg of geef een lege lijst.
- Deelnemers: iedereen die aan het gesprek deelnam. Medewerkers van Easy Office Online krijgen als bedrijf "Easy Office Online".
- De statistiek "Deelnemers" is het aantal personen in je deelnemerslijst.

Namen en termen:
Zet in terms alle eigennamen en vaktermen die in je verslag staan: personen, bedrijven, producten en diensten, plaatsen en vaktermen. Schrijf "term" precies zoals het in jouw verslag staat, elke term één keer. De collega past hier de schrijfwijze aan en dat wordt dan overal doorgevoerd.
De transcriptie komt van spraakherkenning, die namen en vaktermen vaak verkeerd verstaat. Twijfel je of een term goed verstaan is (hij klinkt vreemd, komt in verschillende spellingen voor of lijkt op een bekende naam), zet dan "uncertain" op true, geef in "suggestion" je beste gok voor de juiste schrijfwijze en in "reason" waarom je twijfelt. Anders zijn "suggestion" en "reason" leeg.`

const stringList = (description: string) => ({
  type: 'array',
  description,
  items: { type: 'string' },
})

function buildTool(template: TemplateDef): Anthropic.Tool {
  return {
    name: TOOL_NAME,
    description: 'Sla het gespreksverslag op in de vaste structuur.',
    input_schema: {
      type: 'object',
      properties: {
        summary: { type: 'string', description: 'Samenvatting van het gesprek, hooguit 3 zinnen.' },
        keyTakeaways: stringList('3 tot 5 belangrijkste punten, elk één korte zin.'),
        stats: {
          type: 'array',
          description: 'Kerncijfers, precies deze labels in deze volgorde.',
          items: {
            type: 'object',
            properties: {
              label: { type: 'string', enum: template.stats.map((s) => s.label) },
              value: { type: 'string' },
            },
            required: ['label', 'value'],
          },
        },
        participants: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              role: { type: 'string', description: 'Functie, leeg als onbekend.' },
              company: { type: 'string', description: 'Bedrijf, leeg als onbekend.' },
            },
            required: ['name', 'role', 'company'],
          },
        },
        sections: {
          type: 'array',
          description: 'De onderdelen van dit soort gesprek.',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', enum: template.sections.map((s) => s.id) },
              intro: { type: 'string', description: 'Hooguit één zin, mag leeg.' },
              points: stringList('2 tot 5 korte punten.'),
            },
            required: ['id', 'intro', 'points'],
          },
        },
        highlights: {
          type: 'array',
          description: 'Per categorie 1 tot 4 korte punten. Alleen categorieën waar echt iets over gezegd is.',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string', enum: template.categories },
              points: stringList('1 tot 4 korte punten.'),
            },
            required: ['title', 'points'],
          },
        },
        offer: {
          type: 'object',
          properties: {
            intro: { type: 'string' },
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  description: { type: 'string' },
                  price: { type: 'string', description: 'Alleen als het bedrag genoemd is, anders leeg.' },
                },
                required: ['description', 'price'],
              },
            },
            total: { type: 'string' },
            validity: { type: 'string' },
          },
          required: ['intro', 'items', 'total', 'validity'],
        },
        nextSteps: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              step: { type: 'string' },
              owner: { type: 'string', description: 'Wie het oppakt, leeg als onbekend.' },
              date: { type: 'string', description: 'Wanneer, leeg als onbekend.' },
            },
            required: ['step', 'owner', 'date'],
          },
        },
        actionItems: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              action: { type: 'string' },
              owner: { type: 'string' },
              deadline: { type: 'string' },
            },
            required: ['action', 'owner', 'deadline'],
          },
        },
        terms: {
          type: 'array',
          description: 'Alle namen en vaktermen in het verslag, elk één keer.',
          items: {
            type: 'object',
            properties: {
              term: { type: 'string' },
              kind: { type: 'string', enum: ['persoon', 'bedrijf', 'product', 'plaats', 'vakterm'] },
              uncertain: { type: 'boolean' },
              suggestion: { type: 'string', description: 'Beste gok voor de juiste schrijfwijze, alleen bij twijfel.' },
              reason: { type: 'string', description: 'Waarom je twijfelt, in een paar woorden; leeg zonder twijfel.' },
            },
            required: ['term', 'kind', 'uncertain', 'suggestion', 'reason'],
          },
        },
      },
      required: [
        'summary',
        'keyTakeaways',
        'stats',
        'participants',
        'sections',
        'highlights',
        'offer',
        'nextSteps',
        'actionItems',
        'terms',
      ],
    },
  }
}

export interface KnownContactHint {
  name: string
  role: string
  company?: string | null
  notes?: string | null
}

export interface ProcessOptions {
  template: TemplateId
  offerMode: OfferMode
  extraInstructions?: string
  knownContacts?: KnownContactHint[]
  owner?: OwnerProfile | null
}

function offerInstruction(mode: OfferMode): string {
  if (mode === 'yes') {
    return 'Neem een offerte op: vul "offer" met de besproken diensten. Zet een bedrag alleen bij een item als het in het gesprek genoemd is; laat het anders leeg, dan vult de collega het aan.'
  }
  if (mode === 'no') {
    return 'Geen offerte: laat intro, total en validity leeg en geef een lege lijst items.'
  }
  return 'Vul "offer" alleen als er in het gesprek echt een voorstel of bedragen zijn besproken. Anders alles leeg.'
}

function knownContactsBlock(contacts: KnownContactHint[] | undefined): string {
  if (!contacts?.length) return ''
  const lines = contacts.map((c) => {
    const parts = [`Naam: ${c.name}`, `Functie: ${c.role}`]
    if (c.company) parts.push(`Bedrijf: ${c.company}`)
    if (c.notes) parts.push(`Notitie: ${c.notes}`)
    return `- ${parts.join(' · ')}`
  })
  return `\n\nBekende personen. Herken je iemand in de transcriptie, gebruik dan precies deze functie en dit bedrijf:\n${lines.join('\n')}`
}

function buildUserPrompt(
  transcription: string,
  clientName: string,
  clientEmail: string,
  template: TemplateDef,
  options: ProcessOptions
): string {
  const sectionLines = template.sections
    .map((s) => `  - "${s.id}" (${s.title}): ${s.guidance}.`)
    .join('\n')
  const statLines = template.stats.map((s) => `  - ${s.label}: ${s.guidance}.`).join('\n')
  const extra = options.extraInstructions?.trim()

  return `Soort gesprek: ${template.label}
${template.purpose}

Klant (contactpersoon): ${clientName}
E-mail klant: ${clientEmail}

<transcriptie>
${transcription}
</transcriptie>${knownContactsBlock(options.knownContacts)}

Maak het verslag en sla het op met de tool "${TOOL_NAME}".

Onderdelen voor een ${template.label.toLowerCase()}:
${sectionLines}

"${template.highlightsTitle}" (highlights): ${template.highlightsGuidance}. Categorieën: ${template.categories.join(', ')}.

Kerncijfers (stats), in deze volgorde:
${statLines}

Offerte: ${offerInstruction(options.offerMode)}${extra ? `\n\nExtra instructies van de collega die dit verslag maakt: ${extra}` : ''}`
}

export async function processTranscription(
  transcription: string,
  clientName: string,
  clientEmail: string,
  options: ProcessOptions
): Promise<ReportContent> {
  const template = getTemplate(options.template)
  const tool = buildTool(template)

  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 8192,
    system: SYSTEM_PROMPT,
    tools: [tool],
    tool_choice: { type: 'tool', name: TOOL_NAME },
    messages: [
      {
        role: 'user',
        content: buildUserPrompt(transcription, clientName, clientEmail, template, options),
      },
    ],
  })

  if (message.stop_reason === 'max_tokens') {
    throw new Error('Het verslag werd te lang. Probeer het opnieuw of kort de transcriptie in.')
  }

  const block = message.content.find((b) => b.type === 'tool_use')
  if (!block || block.type !== 'tool_use') {
    throw new Error('Claude gaf geen verslag terug.')
  }

  const input = (block.input ?? {}) as Record<string, unknown>
  const rawSections = Array.isArray(input.sections) ? (input.sections as Record<string, unknown>[]) : []
  const rawStats = Array.isArray(input.stats) ? (input.stats as Record<string, unknown>[]) : []

  // Vaste volgorde en titels uit het sjabloon; ontbrekende onderdelen blijven leeg zodat de agent ze kan vullen.
  const sections = template.sections.map((def) => {
    const found: Record<string, unknown> = rawSections.find((s) => s?.id === def.id) ?? {}
    return { id: def.id, title: def.title, intro: found.intro ?? '', points: found.points ?? [] }
  })
  const stats = template.stats.map((def) => {
    const found = rawStats.find((s) => s?.label === def.label)
    const value = typeof found?.value === 'string' ? found.value : ''
    return { label: def.label, value }
  })

  return normalizeContent(
    {
      schemaVersion: 2,
      overview: { summary: input.summary, keyTakeaways: input.keyTakeaways, stats },
      participants: input.participants,
      sections,
      highlights: input.highlights,
      offer: input.offer,
      nextSteps: input.nextSteps,
      actionItems: input.actionItems,
      contact: defaultContact(options.owner),
      cover: {},
      terms: input.terms,
    },
    { template: template.id, owner: options.owner }
  )
}
