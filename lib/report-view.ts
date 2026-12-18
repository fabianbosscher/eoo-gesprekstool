import type { ReportContent, TemplateId } from './types'
import { normalizeContent } from './content'
import { getTemplate } from './templates'

// Wat de klantweergave en de PDF nodig hebben van een rapport.
export interface ReportView {
  template: TemplateId
  title: string
  clientName: string
  meetingDate: string
  creatorName: string
  bookingUrl: string | null
  content: ReportContent
}

export interface ReportWithOwner {
  template: string
  title: string
  clientName: string
  meetingDate: Date
  content: string
  creatorLabel: string | null
  showBooking: boolean
  user: {
    name: string
    jobTitle: string | null
    email: string
    phone: string | null
    bookingUrl: string | null
  } | null
}

export const OWNER_SELECT = {
  name: true,
  jobTitle: true,
  email: true,
  phone: true,
  bookingUrl: true,
} as const

export function toReportView(report: ReportWithOwner): ReportView {
  const template = getTemplate(report.template).id
  return {
    template,
    title: report.title,
    clientName: report.clientName,
    meetingDate: report.meetingDate.toISOString(),
    creatorName: report.creatorLabel || report.user?.name || 'Easy Office Online',
    bookingUrl: report.showBooking ? report.user?.bookingUrl ?? null : null,
    content: normalizeContent(JSON.parse(report.content), { template, owner: report.user }),
  }
}

export function pdfFilename(view: ReportView): string {
  const slug = `${getTemplate(view.template).shortLabel}-${view.clientName}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
  return `EOO-${slug}.pdf`
}
