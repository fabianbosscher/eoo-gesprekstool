import type { OfferMode, TemplateId } from './types'

export interface SectionDef {
  id: string
  title: string
  placement: 'before' | 'after'
  guidance: string
}

export interface StatDef {
  label: string
  guidance: string
}

export interface TemplateDef {
  id: TemplateId
  label: string
  shortLabel: string
  description: string
  purpose: string
  coverSubtitle: string
  highlightsTitle: string
  highlightsGuidance: string
  categories: string[]
  sections: SectionDef[]
  stats: StatDef[]
  defaultOfferMode: OfferMode
}

const SERVICE_CATEGORIES = ['Algemeen', 'Telefonie', 'Internet', 'Netwerk', 'Werkplekken', 'Overig']

const DURATION: StatDef = { label: 'Duur', guidance: 'geschatte gespreksduur, bijv. "~45 min"' }
const PARTICIPANTS: StatDef = {
  label: 'Deelnemers',
  guidance: 'het aantal personen in de deelnemerslijst, als cijfer',
}

export const TEMPLATES: Record<TemplateId, TemplateDef> = {
  kennismaking: {
    id: 'kennismaking',
    label: 'Kennismakingsgesprek',
    shortLabel: 'Kennismaking',
    description: 'Eerste gesprek met een prospect: wat speelt er, wat zoeken ze en wat kunnen wij betekenen.',
    purpose:
      'Een eerste kennismakingsgesprek met een prospect: een bedrijf dat nog geen klant is. Doel van het gesprek: begrijpen hoe de organisatie werkt, wat er speelt en wat ze zoeken, laten zien wat Easy Office Online kan betekenen en een concrete vervolgstap afspreken.',
    coverSubtitle: 'Fijn dat we kennis konden maken.',
    highlightsTitle: 'Besproken punten',
    highlightsGuidance: 'wat er per onderwerp is besproken over de huidige situatie en de wensen',
    categories: SERVICE_CATEGORIES,
    sections: [
      {
        id: 'situatie',
        title: 'Jullie organisatie',
        placement: 'before',
        guidance:
          'wie de klant is en hoe ze nu werken: omvang (medewerkers, locaties), huidige ICT-partner of leveranciers en wat nu goed gaat',
      },
      {
        id: 'wensen',
        title: 'Wat jullie zoeken',
        placement: 'before',
        guidance: 'de wensen, uitdagingen en ergernissen die de klant noemde, en waarom ze nu in gesprek gaan',
      },
      {
        id: 'propositie',
        title: 'Wat wij voor jullie kunnen doen',
        placement: 'after',
        guidance:
          'hoe Easy Office Online inspeelt op precies deze wensen; alleen diensten die in het gesprek aan bod kwamen of er logisch op aansluiten, geen algemene verkooppraat',
      },
    ],
    stats: [
      DURATION,
      PARTICIPANTS,
      { label: 'Vervolgafspraken', guidance: 'aantal concreet ingeplande vervolgafspraken, als cijfer' },
      { label: 'Indicatie', guidance: 'genoemd maand- of totaalbedrag; "—" als er geen bedrag is genoemd' },
    ],
    defaultOfferMode: 'auto',
  },

  sitesurvey: {
    id: 'sitesurvey',
    label: 'Sitesurvey',
    shortLabel: 'Sitesurvey',
    description: 'Opname op locatie: wat staat er, wat valt op en wat adviseren we.',
    purpose:
      'Een sitesurvey: een bezoek op locatie bij een (aanstaande) klant om de huidige ICT-omgeving vast te leggen: telefonie, internet, netwerk, werkplekken en de ruimtes zelf. Doel: een betrouwbaar beeld van de situatie als basis voor advies, planning en offerte.',
    coverSubtitle: 'Wat we tijdens ons bezoek hebben gezien.',
    highlightsTitle: 'Inventarisatie',
    highlightsGuidance:
      'feitelijke bevindingen per onderdeel: wat er staat, merk of type, aantallen, leeftijd en staat. Geen advies, dat hoort bij "Ons advies"',
    categories: ['Telefonie', 'Internet', 'Netwerk', 'Werkplekken', 'Overig'],
    sections: [
      {
        id: 'locatie',
        title: 'Locatie en ruimtes',
        placement: 'before',
        guidance:
          'de locatie(s), de bekeken ruimtes (kantoren, meterkast, serverruimte), bekabeling en bijzonderheden zoals wifi-bereik of toegang',
      },
      {
        id: 'aandachtspunten',
        title: 'Aandachtspunten',
        placement: 'after',
        guidance:
          'knelpunten en risico\'s die opvielen, zoals verouderde of onveilige apparatuur, slechte dekking of één zwakke schakel',
      },
      {
        id: 'advies',
        title: 'Ons advies',
        placement: 'after',
        guidance: 'concrete aanbevelingen die volgen uit de bevindingen, het belangrijkste eerst',
      },
    ],
    stats: [
      DURATION,
      PARTICIPANTS,
      { label: 'Werkplekken', guidance: 'aantal werkplekken als dat is genoemd of geteld, anders "—"' },
      { label: 'Aandachtspunten', guidance: 'aantal punten in het onderdeel "Aandachtspunten", als cijfer' },
    ],
    defaultOfferMode: 'auto',
  },

  evaluatie: {
    id: 'evaluatie',
    label: 'Evaluatiegesprek',
    shortLabel: 'Evaluatie',
    description: 'Terugblik met een bestaande klant: wat gaat goed, wat kan beter en wat spreken we af.',
    purpose:
      'Een evaluatiegesprek met een bestaande klant van Easy Office Online. Doel: samen terugkijken op de dienstverlening en samenwerking, horen wat goed gaat en wat beter kan, en afspraken maken voor de komende periode.',
    coverSubtitle: 'Samen terugkijken en vooruitkijken.',
    highlightsTitle: 'Besproken punten',
    highlightsGuidance: 'wat er per onderwerp is besproken over de huidige diensten',
    categories: SERVICE_CATEGORIES,
    sections: [
      {
        id: 'goed',
        title: 'Wat goed gaat',
        placement: 'before',
        guidance: 'wat de klant positief noemde over de dienstverlening en de samenwerking',
      },
      {
        id: 'beter',
        title: 'Wat beter kan',
        placement: 'before',
        guidance: 'verbeterpunten, klachten of ergernissen, oplossingsgericht verwoord',
      },
      {
        id: 'afspraken',
        title: 'Afspraken en wensen',
        placement: 'after',
        guidance: 'wat we voor de komende periode hebben afgesproken en welke wensen of uitbreidingen er zijn',
      },
    ],
    stats: [
      DURATION,
      PARTICIPANTS,
      { label: 'Actiepunten', guidance: 'aantal actiepunten, als cijfer' },
      { label: 'Vervolgafspraken', guidance: 'aantal concreet ingeplande vervolgafspraken, als cijfer' },
    ],
    defaultOfferMode: 'no',
  },
}

export const TEMPLATE_LIST: TemplateDef[] = [TEMPLATES.kennismaking, TEMPLATES.sitesurvey, TEMPLATES.evaluatie]

export function isTemplateId(value: unknown): value is TemplateId {
  return value === 'kennismaking' || value === 'sitesurvey' || value === 'evaluatie'
}

export function getTemplate(id: unknown): TemplateDef {
  return isTemplateId(id) ? TEMPLATES[id] : TEMPLATES.kennismaking
}

export function sectionPlacement(template: TemplateDef, sectionId: string): 'before' | 'after' {
  return template.sections.find((s) => s.id === sectionId)?.placement ?? 'after'
}
