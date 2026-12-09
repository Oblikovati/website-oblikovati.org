import { useEffect, useState } from 'react'
import { Cpu, Sparkles } from 'lucide-react'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import { AppleMark, LinuxMark, WindowsMark } from './OsMarks.jsx'
import {
  LinuxInstallPanel,
  MacosInstallPanel,
  WindowsInstallPanel,
} from './DownloadPanels.jsx'
import { VerificationSection, WebAppCard } from './DownloadVerification.jsx'
import { detectVisitorPlatform } from '../download/detectPlatform.js'
import { channelMetadata } from '../download/releaseCatalog.js'
import { useReleaseFeed } from '../download/useReleaseFeed.js'

const OS_TABS = [
  { id: 'linux', label: 'Linux', sub: '.deb · .rpm · AUR · AppImage', Mark: LinuxMark },
  { id: 'macos', label: 'macOS', sub: 'Universal .dmg · Homebrew · .pkg', Mark: AppleMark },
  { id: 'windows', label: 'Windows', sub: 'x64 & ARM64 .msi · Portable .zip', Mark: WindowsMark },
]

export default function DownloadPage() {
  const [initialDetected] = useState(() =>
    detectVisitorPlatform(window.navigator, window.location.search),
  )
  const [profile, setProfile] = useState(initialDetected)
  const [channel, setChannel] = useState('nightly')
  const { manifest, state: feedState } = useReleaseFeed(channel)

  useEffect(() => {
    window.scrollTo(0, 0)
    const hints = window.navigator?.userAgentData
    if (!hints?.getHighEntropyValues) return
    hints.getHighEntropyValues(['architecture']).then((vals) => {
      if (!vals?.architecture) return
      setProfile((prev) => ({
        ...detectVisitorPlatform(window.navigator, window.location.search, vals.architecture),
        os: prev.os,
        linuxMethod: prev.linuxMethod,
      }))
    }).catch(() => {})
  }, [])

  const meta = channelMetadata(channel)
  return (
    <>
      <Header />
      <main id="main" className="relative overflow-hidden py-16 sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-grid-faint bg-grid [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]"
        />
        <div className="container-content space-y-12">
          <DownloadHero
            detectedOs={initialDetected.detected ? initialDetected.os : null}
            profile={profile}
            channel={channel}
            onChannelChange={setChannel}
            manifest={manifest}
            meta={meta}
          />
          <OsSelectorBar
            activeOs={profile.os}
            arch={profile.arch}
            onSelectOs={(os) => setProfile((p) => ({ ...p, os }))}
            onSelectArch={(arch) => setProfile((p) => ({ ...p, arch }))}
          />
          <ActiveOsSection
            profile={profile}
            onLinuxMethodChange={(linuxMethod) => setProfile((p) => ({ ...p, linuxMethod }))}
            channel={channel}
            manifest={manifest}
            feedState={feedState}
          />
          <WebAppCard />
          <VerificationSection channel={channel} />
        </div>
      </main>
      <Footer />
    </>
  )
}

function DownloadHero({ detectedOs, profile, channel, onChannelChange, manifest, meta }) {
  const osLabel = OS_TABS.find((t) => t.id === profile.os)?.label || 'Desktop'
  const archLabel = profile.os === 'macos' ? 'Universal (Apple Silicon + Intel)' : profile.arch
  const badgePrefix = detectedOs === profile.os ? 'Detected' : 'Selected'
  return (
    <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
      <div>
        <span className="eyebrow">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          {detectedOs ? `${badgePrefix}: ${osLabel} · ${archLabel}` : `${osLabel} · ${archLabel}`}
        </span>
        <h1 className="mt-5 text-3xl font-semibold tracking-tight text-slatey-100 sm:text-5xl">
          Download &amp; Install Oblikovati
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-slatey-300 sm:text-lg">
          {meta.summary}
        </p>
        {manifest?.product_version && (
          <p className="mt-3 font-mono text-xs text-signal-soft">
            Latest {meta.label}: <span className="text-slatey-100">{manifest.product_version}</span>
            {manifest.application_commit ? ` (${manifest.application_commit.slice(0, 9)})` : ''}
          </p>
        )}
      </div>
      <ChannelSwitch channel={channel} onChange={onChannelChange} />
    </div>
  )
}

function ChannelSwitch({ channel, onChange }) {
  return (
    <div className="inline-flex shrink-0 rounded-md border border-ink-700 bg-ink-900 p-1">
      {['nightly', 'stable'].map((id) => {
        const item = channelMetadata(id)
        const active = channel === id
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            className={`rounded px-4 py-2 text-left transition-colors ${
              active ? 'bg-signal-fill text-white' : 'text-slatey-300 hover:text-slatey-100'
            }`}
          >
            <div className="text-xs font-semibold">{item.label}</div>
            <div className={`font-mono text-2xs ${active ? 'text-slatey-100/90' : 'text-slatey-400'}`}>
              {item.badge}
            </div>
          </button>
        )
      })}
    </div>
  )
}

function OsSelectorBar({ activeOs, arch, onSelectOs, onSelectArch }) {
  return (
    <div className="space-y-4">
      <div role="tablist" aria-label="Operating system" className="grid gap-4 md:grid-cols-3">
        {OS_TABS.map((tab) => {
          const { Mark } = tab
          const selected = activeOs === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onSelectOs(tab.id)}
              className={`flex items-center gap-4 rounded-md border p-5 text-left transition-colors ${
                selected
                  ? 'border-signal bg-ink-850 shadow-glow'
                  : 'border-ink-700/80 bg-ink-900/70 hover:border-ink-600 hover:bg-ink-850'
              }`}
            >
              <span className={selected ? 'text-signal-soft' : 'text-slatey-400'}>
                <Mark className="h-7 w-7" />
              </span>
              <div>
                <div className="text-base font-semibold text-slatey-100">{tab.label}</div>
                <div className="font-mono text-2xs text-slatey-400">{tab.sub}</div>
              </div>
            </button>
          )
        })}
      </div>
      {activeOs !== 'macos' && <ArchToggle arch={arch} onSelectArch={onSelectArch} />}
    </div>
  )
}

function ArchToggle({ arch, onSelectArch }) {
  return (
    <div className="flex flex-wrap items-center gap-3 text-xs text-slatey-400">
      <span className="inline-flex items-center gap-1.5 font-mono text-2xs uppercase tracking-label">
        <Cpu className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
        Architecture:
      </span>
      {[
        { id: 'x86_64', label: 'x86_64 (64-bit Intel / AMD)' },
        { id: 'aarch64', label: 'ARM64 (aarch64)' },
      ].map((opt) => (
        <button
          key={opt.id}
          type="button"
          onClick={() => onSelectArch(opt.id)}
          className={`rounded border px-3 py-1 font-mono text-2xs transition-colors ${
            arch === opt.id
              ? 'border-signal/60 bg-signal/15 text-slatey-100'
              : 'border-ink-700 bg-ink-900 text-slatey-400 hover:text-slatey-200'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}

function ActiveOsSection({ profile, onLinuxMethodChange, channel, manifest, feedState }) {
  if (profile.os === 'macos') {
    return <MacosInstallPanel channel={channel} manifest={manifest} feedState={feedState} />
  }
  if (profile.os === 'windows') {
    return (
      <WindowsInstallPanel
        channel={channel}
        arch={profile.arch}
        manifest={manifest}
        feedState={feedState}
      />
    )
  }
  return (
    <LinuxInstallPanel
      channel={channel}
      arch={profile.arch}
      linuxMethod={profile.linuxMethod}
      onLinuxMethodChange={onLinuxMethodChange}
      manifest={manifest}
      feedState={feedState}
    />
  )
}
