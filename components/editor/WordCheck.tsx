'use client'

import { useState } from 'react'
import { applyTermChanges, collectTerms, confirmTerm, type ReportDraft } from '@/lib/content'
import type { TermKind } from '@/lib/types'
import { EditorCard, inputCls } from './fields'

const KIND_LABEL: Record<TermKind, string> = {
  persoon: 'Persoon',
  bedrijf: 'Bedrijf',
  product: 'Product',
  plaats: 'Plaats',
  vakterm: 'Term',
}
const COLLAPSED = 10

// Bovenaan de editor: alle namen en termen, aan te passen en overal door te voeren.
export function WordCheck({
  draft,
  onChange,
}: {
  draft: ReportDraft
  onChange: (draft: ReportDraft) => void
}) {
  const terms = collectTerms(draft)
  const [edits, setEdits] = useState<Record<string, string>>({})
  const [remember, setRemember] = useState(true)
  const [showAll, setShowAll] = useState(false)
  const [manualFrom, setManualFrom] = useState('')
  const [manualTo, setManualTo] = useState('')
  const [feedback, setFeedback] = useState('')

  const valueOf = (term: string) => edits[term] ?? term
  const changes = terms
    .map((t) => ({ from: t.term, to: valueOf(t.term).trim() }))
    .filter((c) => c.to && c.to !== c.from)
  const uncertainCount = terms.filter((t) => t.uncertain).length
  const visible = showAll ? terms : terms.slice(0, Math.max(COLLAPSED, uncertainCount))

  function apply(list: { from: string; to: string }[]) {
    if (!list.length) return
    const { draft: next, count } = applyTermChanges(draft, list)
    onChange(next)
    setEdits({})
    setFeedback(
      `${list.length === 1 ? `"${list[0].from}" is` : `${list.length} namen of termen zijn`} aangepast, ${count}× vervangen in het verslag.`
    )
    if (remember) {
      list.forEach(({ from, to }) =>
        fetch('/api/corrections', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ wrong: from, correct: to }),
        }).catch(() => {})
      )
    }
  }

  return (
    <EditorCard
      title="Namen en termen"
      accent="border-l-eoo-yellow"
      description={
        <>
          De namen en termen uit dit verslag. Spraakherkenning verstaat die nogal eens verkeerd. Pas de schrijfwijze
          aan en voer het in één keer overal door.
          {uncertainCount > 0 && (
            <>
              {' '}
              Bij <strong className="text-eoo-marine">{uncertainCount}</strong> twijfelt Claude, die staan bovenaan.
            </>
          )}
        </>
      }
    >
      {terms.length === 0 ? (
        <p className="text-sm text-gray-400">Er zijn geen namen of termen gevonden.</p>
      ) : (
        <div className="divide-y divide-gray-100">
          {visible.map((t) => {
            const value = valueOf(t.term)
            const changed = value.trim() !== '' && value.trim() !== t.term
            return (
              <div key={t.term} className="py-2.5 grid grid-cols-12 gap-2 items-center">
                <div className="col-span-12 sm:col-span-4 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wide text-gray-400 w-14 shrink-0">
                      {KIND_LABEL[t.kind]}
                    </span>
                    <span className={`text-sm truncate ${changed ? 'line-through text-gray-400' : 'text-eoo-marine font-semibold'}`}>
                      {t.term}
                    </span>
                  </div>
                  {t.uncertain && (
                    <div className="mt-1 ml-16 flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wide bg-eoo-yellow/30 text-eoo-marine px-1.5 py-0.5 rounded">
                        Twijfel
                      </span>
                      {t.reason && <span className="text-[11px] text-gray-500">{t.reason}</span>}
                    </div>
                  )}
                </div>
                <input
                  type="text"
                  value={value}
                  onChange={(e) => setEdits({ ...edits, [t.term]: e.target.value })}
                  className={`${inputCls} col-span-12 sm:col-span-5 ${changed ? 'border-eoo-blue bg-blue-50/50' : ''}`}
                  aria-label={`Schrijfwijze van ${t.term}`}
                />
                <div className="col-span-12 sm:col-span-3 flex gap-1.5 flex-wrap">
                  {t.uncertain && t.suggestion && t.suggestion !== t.term && !changed && (
                    <button
                      type="button"
                      onClick={() => setEdits({ ...edits, [t.term]: t.suggestion })}
                      className="text-xs font-semibold text-eoo-blue border border-eoo-blue/40 rounded-lg px-2.5 py-1.5 hover:bg-blue-50"
                      title="Voorstel van Claude overnemen"
                    >
                      {t.suggestion}?
                    </button>
                  )}
                  {t.uncertain && !changed && (
                    <button
                      type="button"
                      onClick={() => onChange(confirmTerm(draft, t.term))}
                      className="text-xs font-semibold text-gray-600 border border-gray-200 rounded-lg px-2.5 py-1.5 hover:bg-gray-50"
                    >
                      Klopt
                    </button>
                  )}
                  {changed && (
                    <button
                      type="button"
                      onClick={() => setEdits({ ...edits, [t.term]: t.term })}
                      className="text-xs text-gray-500 hover:text-eoo-marine px-1.5 py-1.5"
                    >
                      Ongedaan
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {terms.length > visible.length && (
        <button type="button" onClick={() => setShowAll(true)} className="text-sm text-eoo-blue font-semibold hover:underline">
          Toon alle {terms.length} namen en termen
        </button>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="button"
          onClick={() => apply(changes)}
          disabled={changes.length === 0}
          className="bg-eoo-blue text-white text-sm font-bold font-montserrat px-4 py-2.5 rounded-xl hover:bg-blue-600 transition-colors disabled:opacity-40"
        >
          {changes.length === 0
            ? 'Wijzigingen overal doorvoeren'
            : `${changes.length} ${changes.length === 1 ? 'wijziging' : 'wijzigingen'} overal doorvoeren`}
        </button>
        <label className="flex items-center gap-2 text-xs text-gray-600">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="w-4 h-4 accent-eoo-blue"
          />
          Onthouden, zodat het bij volgende gesprekken meteen goed staat
        </label>
      </div>

      <details className="text-sm">
        <summary className="cursor-pointer text-gray-500 hover:text-eoo-marine">Iets anders vervangen dat niet in de lijst staat</summary>
        <div className="grid grid-cols-12 gap-2 items-center mt-2">
          <input
            type="text"
            value={manualFrom}
            onChange={(e) => setManualFrom(e.target.value)}
            placeholder="Verkeerd woord"
            className={`${inputCls} col-span-12 sm:col-span-4`}
          />
          <input
            type="text"
            value={manualTo}
            onChange={(e) => setManualTo(e.target.value)}
            placeholder="Juiste woord"
            className={`${inputCls} col-span-12 sm:col-span-5`}
          />
          <button
            type="button"
            onClick={() => {
              apply([{ from: manualFrom.trim(), to: manualTo.trim() }])
              setManualFrom('')
              setManualTo('')
            }}
            disabled={!manualFrom.trim() || !manualTo.trim()}
            className="col-span-12 sm:col-span-3 border border-eoo-blue text-eoo-blue text-xs font-bold font-montserrat px-3 py-2 rounded-lg hover:bg-blue-50 transition-colors disabled:opacity-40"
          >
            Overal vervangen
          </button>
        </div>
      </details>

      {feedback && <p className="text-xs text-eoo-marine bg-eoo-yellow/20 rounded-lg px-3 py-2">{feedback}</p>}
    </EditorCard>
  )
}
