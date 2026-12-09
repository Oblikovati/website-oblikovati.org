import { ArrowRight } from 'lucide-react'
import SectionHeading from './SectionHeading.jsx'
import Reveal from './Reveal.jsx'
import { AppleMark, LinuxMark, WindowsMark } from './OsMarks.jsx'
import { handleSpaLinkClick } from '../route.js'

const PLATFORMS = [
  {
    name: 'Linux',
    href: '/download?os=linux',
    formats: 'APT (.deb) · DNF (.rpm) · AUR · AppImage',
    Mark: LinuxMark,
    body: 'Native Linux binaries with hardware-accelerated Vulkan rendering, signed APT/DNF repositories, and FreeDesktop CAD file thumbnails.',
  },
  {
    name: 'macOS',
    href: '/download?os=macos',
    formats: 'Universal .dmg · Homebrew Tap · .pkg',
    Mark: AppleMark,
    body: 'Apple Developer ID notarized universal builds for Apple Silicon and Intel with Quick Look thumbnails and atomic self-upgrade.',
  },
  {
    name: 'Windows',
    href: '/download?os=windows',
    formats: 'x64 & ARM64 .msi · Portable .zip',
    Mark: WindowsMark,
    body: 'Native Windows x64 and ARM64 installers with per-user or machine-wide setup, Explorer CAD thumbnails, and verified self-upgrade.',
  },
]

export default function Platforms() {
  return (
    <section id="platforms" className="py-20 sm:py-28">
      <div className="container-content">
        <SectionHeading
          eyebrow="Cross-platform"
          title="One CAD platform across desktop operating systems"
          lede="Linux, macOS, and Windows are all native targets with first-class installers, package repositories, and built-in self-upgrade."
        />

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {PLATFORMS.map((platform, index) => {
            const { Mark } = platform
            return (
              <Reveal key={platform.name} delay={index * 80}>
                <article className="surface-card flex h-full flex-col items-center p-8 text-center">
                  <span className="text-signal-soft">
                    <Mark />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-slatey-100">
                    {platform.name}
                  </h3>
                  <p className="mt-1 font-mono text-2xs text-signal">
                    {platform.formats}
                  </p>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-slatey-400">
                    {platform.body}
                  </p>
                  <a
                    href={platform.href}
                    onClick={(e) => handleSpaLinkClick(e, platform.href)}
                    className="mt-6 inline-flex items-center gap-1.5 font-mono text-xs font-medium text-slatey-200 transition-colors hover:text-signal-soft"
                  >
                    Install on {platform.name}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </article>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
