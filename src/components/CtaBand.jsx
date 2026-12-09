import { Download, Github } from 'lucide-react'
import Reveal from './Reveal.jsx'
import { REPO_APP } from '../data/site.js'
import { handleSpaLinkClick } from '../route.js'

export default function CtaBand() {
  return (
    <section className="py-20 sm:py-28">
      <div className="container-content">
        <Reveal>
          <div className="relative overflow-hidden rounded-md border border-signal/30 bg-ink-850 p-10 text-center shadow-glow sm:p-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 bg-grid-faint bg-grid opacity-50 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]"
            />
            <h2 className="text-3xl font-semibold tracking-tight text-slatey-100 sm:text-4xl">
              Shape with precision. Own your tools.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-slatey-300">
              Install Oblikovati natively on Linux, macOS, or Windows, or
              inspect the source code and contribute on GitHub.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a
                href="/download"
                onClick={(e) => handleSpaLinkClick(e, '/download')}
                className="btn-primary"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download Oblikovati
              </a>
              <a href={REPO_APP} target="_blank" rel="noreferrer" className="btn-secondary">
                <Github className="h-4 w-4" aria-hidden="true" />
                View Source
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
