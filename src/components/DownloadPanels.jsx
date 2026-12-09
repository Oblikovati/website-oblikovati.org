import { Download, ExternalLink, ShieldCheck, Terminal } from 'lucide-react'
import CopyCodeBlock from './CopyCodeBlock.jsx'
import {
  HOMEBREW_TAP_REPO,
  PACKAGES_BASE,
  REPO_RELEASES,
} from '../data/site.js'
import {
  buildLinuxCommands,
  buildMacosCommands,
  buildWindowsCommands,
  channelMetadata,
  findManifestArtifact,
  formatByteSize,
  shortSha256,
} from '../download/releaseCatalog.js'

const LINUX_METHODS = [
  { id: 'apt', label: 'Debian / Ubuntu (APT)', tag: '.deb repo' },
  { id: 'dnf', label: 'Fedora / RHEL (DNF)', tag: '.rpm repo' },
  { id: 'aur', label: 'Arch Linux (AUR)', tag: 'PKGBUILD' },
  { id: 'direct', label: 'AppImage & Direct Packages', tag: 'Portable' },
]

export function LinuxInstallPanel({ channel, arch, linuxMethod, onLinuxMethodChange, manifest, feedState }) {
  const cmds = buildLinuxCommands(channel)
  const meta = channelMetadata(channel)
  return (
    <div className="space-y-6">
      <LinuxMethodTabs active={linuxMethod} onSelect={onLinuxMethodChange} />
      {linuxMethod === 'apt' && <LinuxAptCard cmds={cmds} meta={meta} />}
      {linuxMethod === 'dnf' && <LinuxDnfCard cmds={cmds} meta={meta} />}
      {linuxMethod === 'aur' && <LinuxAurCard cmds={cmds} meta={meta} />}
      <DirectArtifactList
        title={linuxMethod === 'direct' ? 'Recommended Portable & Direct Packages' : 'Direct Linux Package Downloads'}
        feedState={feedState}
        items={buildLinuxArtifactRows(manifest, arch)}
      />
    </div>
  )
}

function LinuxMethodTabs({ active, onSelect }) {
  return (
    <div role="tablist" aria-label="Linux installation method" className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
      {LINUX_METHODS.map((item) => {
        const selected = active === item.id
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onSelect(item.id)}
            className={`rounded border px-4 py-3 text-left transition-colors ${
              selected
                ? 'border-signal bg-signal/15 text-slatey-100'
                : 'border-ink-700 bg-ink-850 text-slatey-300 hover:border-ink-600 hover:text-slatey-100'
            }`}
          >
            <div className="font-mono text-2xs uppercase tracking-label text-signal-soft">{item.tag}</div>
            <div className="mt-1 text-sm font-medium">{item.label}</div>
          </button>
        )
      })}
    </div>
  )
}

function LinuxAptCard({ cmds, meta }) {
  return (
    <article className="surface-card space-y-4 p-6 sm:p-8">
      <PanelHeader
        badge="Recommended for Ubuntu, Debian, Mint & Pop!_OS"
        title={`Install ${meta.packageName} from the signed APT repository`}
        body="Configures the OpenPGP keyring and DEB822 repository on packages.oblikovati.org for automatic updates via apt, plus desktop MIME icons and CAD document thumbnails."
      />
      <CopyCodeBlock label="Ubuntu / Debian terminal (amd64 & arm64)" code={cmds.apt} />
      <p className="text-xs text-slatey-400">
        Prefer a single keyring package? Download{' '}
        <a href={cmds.aptKeyringDebUrl} className="font-mono text-signal hover:underline">
          oblikovati-archive-keyring_{meta.id}_all.deb
        </a>{' '}
        from <span className="font-mono text-slatey-300">{PACKAGES_BASE}</span>.
      </p>
    </article>
  )
}

function LinuxDnfCard({ cmds, meta }) {
  return (
    <article className="surface-card space-y-4 p-6 sm:p-8">
      <PanelHeader
        badge="Recommended for Fedora, RHEL, Rocky & AlmaLinux"
        title={`Install ${meta.packageName} from the signed DNF / RPM repository`}
        body="Enforces both RPM package signature verification (gpgcheck=1) and repository metadata verification (repo_gpgcheck=1) for x86_64 and aarch64."
      />
      <CopyCodeBlock label="Fedora / RHEL terminal (x86_64 & aarch64)" code={cmds.dnf} />
    </article>
  )
}

function LinuxAurCard({ cmds, meta }) {
  return (
    <article className="surface-card space-y-4 p-6 sm:p-8">
      <PanelHeader
        badge="Recommended for Arch Linux & derivatives"
        title={`Build & install ${meta.aurPackage}`}
        body="Installs native binaries, desktop entries, shell completions, and FreeDesktop CAD thumbnailers via pacman."
      />
      <CopyCodeBlock label="Arch Linux PKGBUILD" code={cmds.aur} />
      <p className="text-xs text-slatey-400">
        Hosted PKGBUILD snapshot:{' '}
        <a href={cmds.aurPkgbuildUrl} className="font-mono text-signal hover:underline">
          {cmds.aurPkgbuildUrl}
        </a>
      </p>
    </article>
  )
}

export function MacosInstallPanel({ channel, manifest, feedState }) {
  const cmds = buildMacosCommands(channel)
  const meta = channelMetadata(channel)
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <article className="surface-card space-y-4 p-6 sm:p-8">
          <PanelHeader
            badge="Recommended · Apple Developer ID Notarized"
            title={`Universal macOS Installer (${meta.macosAppName})`}
            body="Single universal binary for Apple Silicon (M1–M4) and Intel Macs with MoltenVK graphics, Finder Quick Look CAD thumbnails, and atomic in-app self-upgrade."
          />
          <PrimaryArtifactActions
            artifact={findManifestArtifact(manifest, 'macos', 'universal', 'dmg')}
            fallbackLabel="Download Universal .dmg"
            feedState={feedState}
          />
        </article>
        <article className="surface-card space-y-4 p-6 sm:p-8">
          <PanelHeader
            badge="Homebrew Cask"
            title="Install via Homebrew Tap"
            body="Installs and upgrades cleanly through Oblikovati/homebrew-tap while respecting Homebrew package ownership."
          />
          <CopyCodeBlock label="macOS Terminal (Homebrew)" code={cmds.brewInstall} />
          <p className="text-xs text-slatey-400">
            Tap repository:{' '}
            <a href={HOMEBREW_TAP_REPO} target="_blank" rel="noreferrer" className="font-mono text-signal hover:underline">
              Oblikovati/homebrew-tap
            </a>
          </p>
        </article>
      </div>
      <DirectArtifactList
        title="All macOS Universal Installers & Archives"
        feedState={feedState}
        items={buildMacosArtifactRows(manifest)}
      />
    </div>
  )
}

export function WindowsInstallPanel({ channel, arch, manifest, feedState }) {
  const cmds = buildWindowsCommands(channel)
  const msi = findManifestArtifact(manifest, 'windows', arch, 'msi')
  const archLabel = arch === 'aarch64' ? 'ARM64' : 'x64'
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <article className="surface-card space-y-4 p-6 sm:p-8">
          <PanelHeader
            badge={`Recommended · Windows 10 / 11 (${archLabel})`}
            title={`Windows MSI Setup (${archLabel})`}
            body="Supports per-user installation (no Administrator prompt) or machine-wide setup, registers Windows Explorer CAD file thumbnails, and enables verified self-upgrade."
          />
          <PrimaryArtifactActions
            artifact={msi}
            fallbackLabel={`Download Windows ${archLabel} .msi`}
            feedState={feedState}
          />
          {channel === 'nightly' && (
            <p className="rounded border border-amber/30 bg-amber/10 px-3.5 py-2.5 text-xs leading-relaxed text-slatey-200">
              Preview Windows builds are not yet Authenticode-signed; SmartScreen may show an unknown-publisher prompt. Verify the Ed25519 manifest or SHA-256 digest below.
            </p>
          )}
        </article>
        <article className="surface-card space-y-4 p-6 sm:p-8">
          <PanelHeader
            badge="Unattended Setup & Self-Upgrade"
            title="CLI Upgrade & WinGet Manifests"
            body="Upgrade portable or MSI installations from PowerShell with Ed25519 manifest and SHA-256 verification."
          />
          <CopyCodeBlock label="PowerShell self-upgrade" code={cmds.selfUpgrade} />
          <p className="text-xs text-slatey-400">
            Published WinGet manifests:{' '}
            <a href={cmds.wingetManifestDirUrl} className="font-mono text-signal hover:underline">
              {cmds.wingetManifestDirUrl}
            </a>
          </p>
        </article>
      </div>
      <DirectArtifactList
        title="All Windows Installers & Portable Archives"
        feedState={feedState}
        items={buildWindowsArtifactRows(manifest)}
      />
    </div>
  )
}

function PanelHeader({ badge, title, body }) {
  return (
    <div>
      <span className="inline-flex items-center gap-1.5 font-mono text-2xs font-semibold uppercase tracking-label text-signal-soft">
        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
        {badge}
      </span>
      <h3 className="mt-2 text-xl font-semibold text-slatey-100">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slatey-300">{body}</p>
    </div>
  )
}

function PrimaryArtifactActions({ artifact, fallbackLabel, feedState }) {
  if (artifact) {
    const size = formatByteSize(artifact.size_bytes)
    return (
      <div className="space-y-2.5 pt-1">
        <a href={artifact.url} className="btn-primary w-full sm:w-auto">
          <Download className="h-4 w-4" aria-hidden="true" />
          {fallbackLabel} {size ? `(${size})` : ''}
        </a>
        <div className="font-mono text-2xs text-slatey-400">
          SHA-256: <span className="select-all text-slatey-300">{artifact.sha256}</span>
        </div>
      </div>
    )
  }
  return (
    <div className="space-y-2.5 pt-1">
      <a href={REPO_RELEASES} target="_blank" rel="noreferrer" className="btn-secondary w-full sm:w-auto">
        <ExternalLink className="h-4 w-4" aria-hidden="true" />
        {feedState === 'loading' ? 'Checking release feed…' : 'View Releases on GitHub'}
      </a>
      {feedState === 'pending' && (
        <p className="font-mono text-2xs text-slatey-400">
          Release build in progress — direct installer links appear automatically once publication completes.
        </p>
      )}
    </div>
  )
}

function DirectArtifactList({ title, items, feedState }) {
  return (
    <div className="surface-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-700/80 px-6 py-4">
        <h4 className="flex items-center gap-2 text-sm font-semibold text-slatey-100">
          <Terminal className="h-4 w-4 text-signal" aria-hidden="true" />
          {title}
        </h4>
        <a
          href={REPO_RELEASES}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 font-mono text-2xs text-slatey-400 hover:text-slatey-100"
        >
          All GitHub Releases
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
      <div className="divide-y divide-ink-700/60">
        {items.map((row) => (
          <ArtifactRow key={row.label} row={row} feedState={feedState} />
        ))}
      </div>
    </div>
  )
}

function ArtifactRow({ row, feedState }) {
  const { artifact } = row
  return (
    <div className="flex flex-col justify-between gap-3 px-6 py-4 sm:flex-row sm:items-center">
      <div>
        <div className="text-sm font-medium text-slatey-100">{row.label}</div>
        <div className="mt-0.5 font-mono text-2xs text-slatey-400">
          {row.detail}
          {artifact ? ` · ${formatByteSize(artifact.size_bytes)} · sha256:${shortSha256(artifact.sha256)}` : ''}
        </div>
      </div>
      {artifact ? (
        <a href={artifact.url} className="btn-secondary shrink-0 px-3.5 py-1.5 text-xs">
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Download
        </a>
      ) : (
        <span className="font-mono text-2xs text-slatey-500">
          {feedState === 'loading' ? 'Loading…' : 'Publishing…'}
        </span>
      )}
    </div>
  )
}

function buildLinuxArtifactRows(manifest, preferredArch) {
  const otherArch = preferredArch === 'aarch64' ? 'x86_64' : 'aarch64'
  return [
    {
      label: 'Linux Portable AppImage (x86_64)',
      detail: 'Self-contained desktop bundle with built-in atomic self-upgrade',
      artifact: findManifestArtifact(manifest, 'linux', 'x86_64', 'appimage'),
    },
    {
      label: `Debian / Ubuntu Package (.deb, ${preferredArch})`,
      detail: 'FHS package with desktop icons, completions, and thumbnailer',
      artifact: findManifestArtifact(manifest, 'linux', preferredArch, 'deb'),
    },
    {
      label: `Fedora / RHEL Package (.rpm, ${preferredArch})`,
      detail: 'GPG-signed RPM package with MIME types and thumbnailer',
      artifact: findManifestArtifact(manifest, 'linux', preferredArch, 'rpm'),
    },
    {
      label: `Debian / Ubuntu Package (.deb, ${otherArch})`,
      detail: `Alternate architecture (${otherArch})`,
      artifact: findManifestArtifact(manifest, 'linux', otherArch, 'deb'),
    },
    {
      label: `Fedora / RHEL Package (.rpm, ${otherArch})`,
      detail: `Alternate architecture (${otherArch})`,
      artifact: findManifestArtifact(manifest, 'linux', otherArch, 'rpm'),
    },
  ]
}

function buildMacosArtifactRows(manifest) {
  return [
    {
      label: 'macOS Universal Disk Image (.dmg)',
      detail: 'Apple Silicon + Intel · Notarized drag-to-Applications bundle',
      artifact: findManifestArtifact(manifest, 'macos', 'universal', 'dmg'),
    },
    {
      label: 'macOS Universal Enterprise Installer (.pkg)',
      detail: 'Apple Silicon + Intel · MDM & command-line installer package',
      artifact: findManifestArtifact(manifest, 'macos', 'universal', 'pkg'),
    },
    {
      label: 'macOS Universal App Archive (.zip)',
      detail: 'Apple Silicon + Intel · Notarized .app archive used by self-upgrade',
      artifact: findManifestArtifact(manifest, 'macos', 'universal', 'zip'),
    },
  ]
}

function buildWindowsArtifactRows(manifest) {
  return [
    {
      label: 'Windows x64 Setup (.msi)',
      detail: '64-bit Intel / AMD · Per-user or per-machine Windows Installer',
      artifact: findManifestArtifact(manifest, 'windows', 'x86_64', 'msi'),
    },
    {
      label: 'Windows ARM64 Setup (.msi)',
      detail: '64-bit Snapdragon / ARM · Native ARM64 Windows Installer',
      artifact: findManifestArtifact(manifest, 'windows', 'aarch64', 'msi'),
    },
    {
      label: 'Windows x64 Portable Archive (.zip)',
      detail: 'Zero-install portable folder with atomic trampoline self-upgrade',
      artifact: findManifestArtifact(manifest, 'windows', 'x86_64', 'zip'),
    },
  ]
}
