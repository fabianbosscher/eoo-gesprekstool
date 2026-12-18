'use client'

import { useState, type ReactNode } from 'react'
import type { ReportView } from '@/lib/report-view'
import { getTemplate } from '@/lib/templates'
import { hasOffer, resolveCover, splitSections } from '@/lib/content'
import { SectionOverview } from './sections/SectionOverview'
import { SectionParticipants } from './sections/SectionParticipants'
import { SectionText } from './sections/SectionText'
import { SectionHighlights } from './sections/SectionHighlights'
import { SectionOffer } from './sections/SectionOffer'
import { SectionNextSteps } from './sections/SectionNextSteps'
import { SectionContact } from './sections/SectionContact'
import { Logo } from '@/components/Logo'

export function ReportViewer({
  report,
  slug,
  password,
}: {
  report: ReportView
  slug?: string
  password?: string
}) {
  const [activeSection, setActiveSection] = useState('samenvatting')
  const [downloading, setDownloading] = useState(false)

  const template = getTemplate(report.template)
  const { content } = report
  const cover = resolveCover({
    template: report.template,
    title: report.title,
    clientName: report.clientName,
    meetingDate: report.meetingDate,
    creatorName: report.creatorName,
    cover: content.cover,
  })
  const { before, after } = splitSections(content, template)

  // Bouw de onderdelen in documentvolgorde; navigatie en nummering volgen daaruit.
  const items: { id: string; label: string; render: (nr: number) => ReactNode }[] = [
    {
      id: 'samenvatting',
      label: 'Samenvatting',
      render: (nr) => <SectionOverview id="samenvatting" nr={nr} content={content} />,
    },
  ]
  if (content.participants.length > 0) {
    items.push({
      id: 'deelnemers',
      label: 'Deelnemers',
      render: (nr) => <SectionParticipants id="deelnemers" nr={nr} participants={content.participants} />,
    })
  }
  before.forEach((section) =>
    items.push({
      id: `onderdeel-${section.id}`,
      label: section.title,
      render: (nr) => <SectionText id={`onderdeel-${section.id}`} nr={nr} section={section} />,
    })
  )
  if (content.highlights.length > 0) {
    items.push({
      id: 'besproken',
      label: template.highlightsTitle,
      render: (nr) => (
        <SectionHighlights id="besproken" nr={nr} title={template.highlightsTitle} highlights={content.highlights} />
      ),
    })
  }
  after.forEach((section) =>
    items.push({
      id: `onderdeel-${section.id}`,
      label: section.title,
      render: (nr) => <SectionText id={`onderdeel-${section.id}`} nr={nr} section={section} />,
    })
  )
  if (hasOffer(content)) {
    items.push({
      id: 'voorstel',
      label: 'Ons voorstel',
      render: (nr) => <SectionOffer id="voorstel" nr={nr} offer={content.offer} />,
    })
  }
  if (content.nextSteps.length > 0 || content.actionItems.length > 0 || report.bookingUrl) {
    items.push({
      id: 'vervolg',
      label: 'Zo gaan we verder',
      render: (nr) => (
        <SectionNextSteps
          id="vervolg"
          nr={nr}
          nextSteps={content.nextSteps}
          actionItems={content.actionItems}
          bookingUrl={report.bookingUrl}
        />
      ),
    })
  }
  items.push({
    id: 'contact',
    label: 'Contact',
    render: (nr) => <SectionContact id="contact" nr={nr} contact={content.contact} />,
  })

  async function handleDownloadPDF() {
    if (!slug || !password) return
    setDownloading(true)
    try {
      const res = await fetch(`/api/view/${slug}/pdf`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      if (!res.ok) throw new Error('PDF-download mislukt')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `EOO-${template.shortLabel}-${report.clientName}.pdf`
      link.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error(err)
      alert('Er ging iets mis bij het maken van de PDF. Probeer het nog eens.')
    } finally {
      setDownloading(false)
    }
  }

  function scrollTo(id: string) {
    setActiveSection(id)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="min-h-screen bg-[#fdfdfd] flex">
      <aside className="w-60 bg-eoo-marine text-white flex-shrink-0 flex-col fixed top-0 left-0 bottom-0 z-20 no-print hidden md:flex">
        <div className="px-5 py-6 border-b border-white/10">
          <Logo variant="light" height={28} className="text-base leading-tight" />
          <p className="text-eoo-green text-[10px] mt-3 font-bold uppercase tracking-widest">{cover.eyebrow}</p>
          <p className="text-[#8aafc7] text-[11px] mt-1">{cover.dateText}</p>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {items.map((item, i) => (
            <button
              key={item.id}
              onClick={() => scrollTo(item.id)}
              className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-3 text-sm transition-all ${
                activeSection === item.id
                  ? 'bg-eoo-blue text-white font-semibold'
                  : 'text-[#8aafc7] hover:bg-white/5 hover:text-white'
              }`}
            >
              <span className="text-[10px] font-bold tracking-wider opacity-70">{String(i + 1).padStart(2, '0')}</span>
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="px-5 py-4 border-t border-white/10 space-y-2">
          {slug && password && (
            <button
              onClick={handleDownloadPDF}
              disabled={downloading}
              className="w-full bg-eoo-blue text-white font-montserrat font-bold text-xs py-2.5 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              {downloading ? 'PDF maken...' : 'Download PDF'}
            </button>
          )}
          <button
            onClick={() => window.print()}
            className="w-full text-[11px] text-[#8aafc7] hover:text-white transition-colors py-1"
          >
            Afdrukken
          </button>
        </div>
      </aside>

      <main className="md:ml-60 print:ml-0 print:max-w-none flex-1 px-6 md:px-10 py-8 max-w-4xl">
        {/* Alleen bij afdrukken: logo bovenaan */}
        <div className="hidden print:flex items-center justify-between pb-4 mb-6 border-b border-gray-300">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-color.png" alt="Easy Office Online" style={{ height: 36 }} />
          <div className="text-right text-xs text-gray-500">
            <p className="font-semibold text-eoo-marine">{cover.eyebrow}</p>
            <p>{cover.dateText}</p>
          </div>
        </div>

        <header className="bg-eoo-marine text-white rounded-2xl px-7 py-8 mb-10 print:bg-white print:text-eoo-marine print:px-0">
          <div className="flex gap-1.5 mb-4">
            {['bg-eoo-blue', 'bg-eoo-green', 'bg-eoo-yellow', 'bg-eoo-orange'].map((c) => (
              <span key={c} className={`h-1 w-7 rounded-full ${c}`} />
            ))}
          </div>
          <p className="text-eoo-green text-xs font-bold uppercase tracking-widest">{cover.eyebrow}</p>
          <h1 className="font-montserrat font-bold text-3xl mt-2 leading-tight">{cover.title}</h1>
          {cover.subtitle && <p className="text-eoo-cyan mt-3">{cover.subtitle}</p>}
          <div className="grid grid-cols-3 gap-4 border-t border-eoo-blue/60 mt-6 pt-4 text-sm">
            {[
              ['Voor', cover.forValue],
              ['Opgesteld door', cover.byValue],
              ['Datum', cover.dateText],
            ].map(([label, value]) => (
              <div key={label} className="min-w-0">
                <div className="text-[10px] uppercase tracking-wider text-eoo-green font-bold">{label}</div>
                <div className="font-semibold mt-0.5 break-words">{value || '—'}</div>
              </div>
            ))}
          </div>
        </header>

        <div className="space-y-12">
          {items.map((item, i) => (
            <div key={item.id}>{item.render(i + 1)}</div>
          ))}
        </div>

        {slug && password && (
          <div className="md:hidden mt-10 no-print">
            <button
              onClick={handleDownloadPDF}
              disabled={downloading}
              className="w-full bg-eoo-blue text-white font-montserrat font-bold py-3 rounded-xl disabled:opacity-50"
            >
              {downloading ? 'PDF maken...' : 'Download PDF'}
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
