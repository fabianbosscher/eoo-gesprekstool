'use client'

import { useState } from 'react'
import { replaceInDraft, type ReportDraft } from '@/lib/content'
import { EditorCard, inputCls } from './fields'

// Bovenaan de editor: woorden die de spraakherkenning mogelijk verkeerd verstond.
export function WordCheck({
  draft,
  onChange,
}: {
  draft: ReportDraft
  onChange: (draft: ReportDraft) => void
}) {
  const terms = draft.content.uncertainTerms
  const [values, setValues] = useState<Record<string, string>>({})
  const [remember, setRemember] = useState(true)
  const [manualFrom, setManualFrom] = useState('')
  const [manualTo, setManualTo] = useState('')
  const [feedback, setFeedback] = useState('')

  function withoutTerm(d: ReportDraft, term: string): ReportDraft {
    const needle = term.trim().toLowerCase()
    return {
      ...d,
      content: {
        ...d.content,
        uncertainTerms: d.content.uncertainTerms.filter((t) => t.term.trim().toLowerCase() !== needle),
      },
    }
  }

  async function replace(from: string, to: string) {
    const source = from.trim()
    const target = to.trim()
    if (!source || !target) return
    if (source === target) {
      onChange(withoutTerm(draft, source))
      setFeedback(`"${source}" klopt, staat goed.`)
      return
    }
    const { draft: next, count } = replaceInDraft(draft, source, target)
    onChange(withoutTerm(next, source))
    setFeedback(
      count > 0
        ? `"${source}" is ${count}× vervangen door "${target}".`
        : `"${source}" kwam niet (meer) voor in het verslag.`
    )
    if (remember && count > 0) {
      fetch('/api/corrections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wrong: source, correct: target }),
      }).catch(() => {})
    }
  }

  return (
    <EditorCard
      title={terms.length ? 'Controleer namen en woorden' : 'Woord vervangen'}
      accent="border-l-eoo-yellow"
      description={
        terms.length
          ? 'De spraakherkenning verstaat namen en vaktermen soms verkeerd. Pas ze hier aan, dan vervangen we ze overal in het verslag.'
          : 'Staat er een naam of woord verkeerd gespeld? Vervang het hier in één keer in het hele verslag.'
      }
    >
      {terms.length > 0 && (
        <div className="space-y-2">
          {terms.map((t) => {
            const value = values[t.term] ?? (t.suggestion || t.term)
            return (
              <div key={t.term} className="grid grid-cols-12 gap-2 items-center">
                <div className="col-span-12 sm:col-span-4">
                  <div className="text-sm font-semibold text-eoo-marine">{t.term}</div>
                  {t.reason && <div className="text-[11px] text-gray-400">{t.reason}</div>}
                </div>
                <input
                  type="text"
                  value={value}
                  onChange={(e) => setValues({ ...values, [t.term]: e.target.value })}
                  className={`${inputCls} col-span-12 sm:col-span-5`}
                  aria-label={`Juiste schrijfwijze van ${t.term}`}
                />
                <div className="col-span-12 sm:col-span-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => replace(t.term, value)}
                    className="flex-1 bg-eoo-blue text-white text-xs font-bold font-montserrat px-3 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    Vervang
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange(withoutTerm(draft, t.term))}
                    className="flex-1 border border-gray-200 text-gray-600 text-xs font-bold font-montserrat px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Klopt
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="grid grid-cols-12 gap-2 items-center pt-1">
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
            replace(manualFrom, manualTo)
            setManualFrom('')
            setManualTo('')
          }}
          disabled={!manualFrom.trim() || !manualTo.trim()}
          className="col-span-12 sm:col-span-3 border border-eoo-blue text-eoo-blue text-xs font-bold font-montserrat px-3 py-2 rounded-lg hover:bg-blue-50 transition-colors disabled:opacity-40"
        >
          Overal vervangen
        </button>
      </div>

      <label className="flex items-center gap-2 text-xs text-gray-600">
        <input
          type="checkbox"
          checked={remember}
          onChange={(e) => setRemember(e.target.checked)}
          className="w-4 h-4 accent-eoo-blue"
        />
        Onthoud mijn correcties, dan staan ze bij volgende gesprekken meteen goed
      </label>

      {feedback && <p className="text-xs text-eoo-marine bg-eoo-yellow/20 rounded-lg px-3 py-2">{feedback}</p>}
    </EditorCard>
  )
}
