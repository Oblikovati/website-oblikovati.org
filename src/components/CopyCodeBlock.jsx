import { useState } from 'react'
import { Check, Copy } from 'lucide-react'

/**
 * Technical command snippet card with one-click clipboard copy feedback.
 */
export default function CopyCodeBlock({ label, code }) {
  const [copied, setCopied] = useState(false)

  const onCopy = () => {
    navigator.clipboard?.writeText(code)?.then(() => {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    })
  }

  return (
    <div className="overflow-hidden rounded border border-ink-700 bg-ink-900">
      <div className="flex items-center justify-between border-b border-ink-700/80 bg-ink-850/70 px-3.5 py-2">
        <span className="font-mono text-2xs font-medium uppercase tracking-label text-slatey-400">
          {label}
        </span>
        <button
          type="button"
          onClick={onCopy}
          aria-label={`Copy ${label} commands`}
          className="inline-flex items-center gap-1.5 rounded px-2 py-1 font-mono text-2xs font-medium text-slatey-300 transition-colors hover:bg-ink-700/70 hover:text-slatey-100"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-signal-soft" aria-hidden="true" />
              <span className="text-signal-soft">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slatey-200">
        <code>{code}</code>
      </pre>
    </div>
  )
}
