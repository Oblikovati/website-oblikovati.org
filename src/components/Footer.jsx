import { Download, Github, Globe, Package } from 'lucide-react'
import { Wordmark } from './Logo.jsx'
import {
  HOMEBREW_TAP_REPO,
  NAV_LINKS,
  PACKAGES_BASE,
  REPO_API,
  REPO_APP,
  WEB_APP_URL,
} from '../data/site.js'
import { handleSpaLinkClick } from '../route.js'

const RESOURCE_LINKS = [
  { label: 'Download & Install', href: '/download', Icon: Download, external: false },
  { label: 'Web Workspace', href: WEB_APP_URL, Icon: Globe, external: true },
  { label: 'Linux Package Repo', href: `${PACKAGES_BASE}/oblikovati-release.asc`, Icon: Package, external: true },
  { label: 'Homebrew Tap (GitHub)', href: HOMEBREW_TAP_REPO, Icon: Github, external: true },
  { label: 'Application (GitHub)', href: REPO_APP, Icon: Github, external: true },
  { label: 'Automation API (GitHub)', href: REPO_API, Icon: Github, external: true },
]

export default function Footer() {
  return (
    <footer className="border-t border-ink-700/70 bg-ink-950">
      <div className="container-content py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Wordmark />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slatey-400">
              Open-source parametric, feature-based mechanical CAD software.
            </p>
          </div>

          <nav aria-label="Sections">
            <h2 className="text-sm font-semibold text-slatey-200">Navigation</h2>
            <ul className="mt-4 space-y-2.5">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => handleSpaLinkClick(e, link.href)}
                    className="text-sm text-slatey-400 transition-colors hover:text-slatey-100"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Resources">
            <h2 className="text-sm font-semibold text-slatey-200">Distribution &amp; Source</h2>
            <ul className="mt-4 space-y-2.5">
              {RESOURCE_LINKS.map((link) => {
                const { Icon } = link
                return (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={link.external ? undefined : (e) => handleSpaLinkClick(e, link.href)}
                      target={link.external ? '_blank' : undefined}
                      rel={link.external ? 'noreferrer' : undefined}
                      className="inline-flex items-center gap-2 text-sm text-slatey-400 transition-colors hover:text-slatey-100"
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      {link.label}
                    </a>
                  </li>
                )
              })}
            </ul>
          </nav>
        </div>

        <div className="mt-12 border-t border-ink-700/70 pt-8">
          <p className="text-xs leading-relaxed text-slatey-500">
            Autodesk&reg; Inventor&reg;, SolidWorks&reg;, and Siemens NX&reg; are
            trademarks of their respective owners and are referenced for
            identification only. Oblikovati is not affiliated with or endorsed by
            them.
          </p>
          <div className="mt-5 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <p className="text-sm text-slatey-500">&copy; 2026 Oblikovati</p>
            <p className="text-sm text-slatey-500">
              Application: GPL-2.0 &middot; API: Apache-2.0
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
