export type TemplateId = 'kennismaking' | 'sitesurvey' | 'evaluatie'

export type OfferMode = 'auto' | 'yes' | 'no'

export interface ReportParticipant {
  name: string
  role: string
  company: string
}

export interface ReportStat {
  label: string
  value: string
}

// Een sjabloon-specifiek onderdeel, bijv. "Wat jullie zoeken" of "Ons advies".
export interface ReportSection {
  id: string
  title: string
  intro: string
  points: string[]
}

// Besproken punten per categorie (Telefonie, Internet, ...), als korte bullets.
export interface ReportHighlight {
  title: string
  points: string[]
}

export interface ReportActionItem {
  action: string
  owner: string
  deadline: string
}

export interface ReportNextStep {
  step: string
  date: string
  owner: string
}

export interface ReportOfferItem {
  description: string
  price: string
}

export interface ReportOffer {
  intro: string
  items: ReportOfferItem[]
  total: string
  validity: string
}

export interface ReportContact {
  name: string
  role: string
  email: string
  phone: string
  website: string
}

// Alleen overschrijvingen: een lege waarde betekent "gebruik de standaard".
export interface ReportCover {
  eyebrow: string
  subtitle: string
  forValue: string
  footer: string
}

export type TermKind = 'persoon' | 'bedrijf' | 'product' | 'plaats' | 'vakterm'

// Namen en termen in het verslag, zodat de agent de schrijfwijze overal in één keer kan aanpassen.
// uncertain: de spraakherkenning heeft dit mogelijk verkeerd verstaan.
export interface ReportTerm {
  term: string
  kind: TermKind
  uncertain: boolean
  suggestion: string
  reason: string
}

export interface ReportContent {
  schemaVersion: 2
  overview: {
    summary: string
    keyTakeaways: string[]
    stats: ReportStat[]
  }
  participants: ReportParticipant[]
  sections: ReportSection[]
  highlights: ReportHighlight[]
  offer: ReportOffer
  nextSteps: ReportNextStep[]
  actionItems: ReportActionItem[]
  contact: ReportContact
  cover: Partial<ReportCover>
  terms: ReportTerm[]
}
