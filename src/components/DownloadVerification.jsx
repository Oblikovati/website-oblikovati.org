import { ArrowUpRight, Globe, KeyRound, RefreshCw } from 'lucide-react'
import CopyCodeBlock from './CopyCodeBlock.jsx'
import {
  ED25519_PUBKEY_HEX,
  LINUX_GPG_FINGERPRINT,
  PACKAGES_BASE,
  WEB_APP_URL,
} from '../data/site.js'
import { channelMetadata } from '../download/releaseCatalog.js'

export function WebAppCard() {
  return (
    <div className="surface-card flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
      <div>
        <span className="inline-flex items-center gap-1.5 font-mono text-2xs font-semibold uppercase tracking-label text-signal-soft">
          <Globe className="h-3.5 w-3.5" aria-hidden="true" />
          Zero-Install Browser Workspace
        </span>
        <h3 className="mt-2 text-lg font-semibold text-slatey-100">
          Run Oblikovati instantly in your browser
        </h3>
        <p className="mt-1 max-w-2xl text-sm text-slatey-300">
          Evaluate the full parametric CAD kernel and WebGPU viewport at{' '}
          <span className="font-mono text-slatey-200">app.oblikovati.org</span> before installing locally.
        </p>
      </div>
      <a href={WEB_APP_URL} target="_blank" rel="noreferrer" className="btn-secondary shrink-0">
        Launch Web App
        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
      </a>
    </div>
  )
}

export function VerificationSection({ channel }) {
  const meta = channelMetadata(channel)
  const verifyCli = `${meta.cliBinary === 'oblikovati-nightly-cli' ? 'oblikovati-cli' : meta.cliBinary} update status --json`
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <article className="surface-card space-y-4 p-6 sm:p-8">
        <div className="flex items-center gap-2 font-mono text-2xs font-semibold uppercase tracking-label text-signal">
          <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
          Cryptographic Release Verification
        </div>
        <h3 className="text-lg font-semibold text-slatey-100">
          Signed manifests & package repositories
        </h3>
        <p className="text-sm leading-relaxed text-slatey-300">
          Every release feed on <span className="font-mono text-slatey-200">downloads.oblikovati.org</span> carries a detached Ed25519 signature, and every APT/DNF index on <span className="font-mono text-slatey-200">packages.oblikovati.org</span> is signed with the RSA-4096 release key.
        </p>
        <dl className="space-y-3 rounded border border-ink-700 bg-ink-900 p-4 font-mono text-2xs">
          <div>
            <dt className="uppercase tracking-label text-slatey-400">Ed25519 Update Public Key</dt>
            <dd className="mt-1 break-all select-all text-slatey-200">{ED25519_PUBKEY_HEX}</dd>
          </div>
          <div>
            <dt className="uppercase tracking-label text-slatey-400">Linux APT / RPM GPG Fingerprint</dt>
            <dd className="mt-1 break-all select-all text-slatey-200">{LINUX_GPG_FINGERPRINT}</dd>
          </div>
        </dl>
        <div className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-2xs text-signal">
          <a href={meta.manifestUrl} className="hover:underline">update-manifest.json</a>
          <a href={meta.signatureUrl} className="hover:underline">update-manifest.json.sig</a>
          <a href={meta.checksumsUrl} className="hover:underline">checksums.txt</a>
          <a href={`${PACKAGES_BASE}/oblikovati-release.asc`} className="hover:underline">oblikovati-release.asc</a>
        </div>
      </article>

      <article className="surface-card space-y-4 p-6 sm:p-8">
        <div className="flex items-center gap-2 font-mono text-2xs font-semibold uppercase tracking-label text-signal-soft">
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          First-Class Self-Upgrade
        </div>
        <h3 className="text-lg font-semibold text-slatey-100">
          Package-manager aware updates & atomic rollback
        </h3>
        <p className="text-sm leading-relaxed text-slatey-300">
          Oblikovati detects how it was installed. Standalone, AppImage, Windows MSI/portable, and macOS app bundles upgrade atomically with automatic rollback; APT, DNF, AUR, and Homebrew installs delegate cleanly to your system package manager.
        </p>
        <CopyCodeBlock label="Inspect active install origin & feed" code={verifyCli} />
      </article>
    </div>
  )
}
