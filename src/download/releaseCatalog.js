// Channel identities, package-manager install procedures, and manifest artifact selectors.

import { DOWNLOADS_BASE, PACKAGES_BASE } from '../data/site.js'

const CHANNELS = {
  nightly: {
    id: 'nightly',
    label: 'Preview (Nightly)',
    badge: 'Active Preview',
    packageName: 'oblikovati-nightly',
    cliBinary: 'oblikovati-nightly-cli',
    aurPackage: 'oblikovati-nightly-bin',
    homebrewCask: 'oblikovati-nightly',
    macosAppName: 'Oblikovati Preview.app',
    manifestUrl: `${DOWNLOADS_BASE}/releases/nightly/update-manifest.json`,
    signatureUrl: `${DOWNLOADS_BASE}/releases/nightly/update-manifest.json.sig`,
    checksumsUrl: `${DOWNLOADS_BASE}/releases/nightly/checksums.txt`,
    releaseManifestUrl: `${DOWNLOADS_BASE}/releases/nightly/release-manifest.json`,
    summary:
      'Signed preview builds published from the rust branch across Linux, macOS, and Windows. Co-installable side-by-side with Stable.',
  },
  stable: {
    id: 'stable',
    label: 'Stable',
    badge: 'Upcoming 1.0',
    packageName: 'oblikovati',
    cliBinary: 'oblikovati-cli',
    aurPackage: 'oblikovati-bin',
    homebrewCask: 'oblikovati',
    macosAppName: 'Oblikovati.app',
    manifestUrl: `${DOWNLOADS_BASE}/releases/stable/update-manifest.json`,
    signatureUrl: `${DOWNLOADS_BASE}/releases/stable/update-manifest.json.sig`,
    checksumsUrl: `${DOWNLOADS_BASE}/releases/stable/checksums.txt`,
    releaseManifestUrl: `${DOWNLOADS_BASE}/releases/stable/release-manifest.json`,
    summary:
      'Production-gated stable releases published after final R9 release-cutover certification.',
  },
}

/**
 * Return canonical metadata for `nightly` or `stable`.
 * Example: `channelMetadata('nightly').packageName` -> `'oblikovati-nightly'`.
 */
export function channelMetadata(channel = 'nightly') {
  return CHANNELS[channel] || CHANNELS.nightly
}

/**
 * Build copy-ready APT, DNF, AUR, and AppImage/self-upgrade commands for Linux.
 * Example: `buildLinuxCommands('nightly')`.
 */
export function buildLinuxCommands(channel = 'nightly') {
  const meta = channelMetadata(channel)
  const ch = meta.id
  const pkg = meta.packageName
  return {
    apt: [
      'sudo install -d -m 0755 /usr/share/keyrings',
      `curl -fsSL ${PACKAGES_BASE}/oblikovati-archive-keyring.gpg | sudo tee /usr/share/keyrings/oblikovati-archive-keyring.gpg >/dev/null`,
      `curl -fsSL ${PACKAGES_BASE}/apt/oblikovati-${ch}.sources | sudo tee /etc/apt/sources.list.d/oblikovati-${ch}.sources >/dev/null`,
      `sudo apt-get update && sudo apt-get install -y ${pkg}`,
    ].join('\n'),
    aptKeyringDebUrl: `${PACKAGES_BASE}/apt/oblikovati-archive-keyring_${ch}_all.deb`,
    dnf: [
      `sudo curl -fsSL ${PACKAGES_BASE}/rpm/oblikovati-${ch}.repo -o /etc/yum.repos.d/oblikovati-${ch}.repo`,
      `sudo dnf install -y ${pkg}`,
    ].join('\n'),
    aur: [
      `git clone https://aur.archlinux.org/${meta.aurPackage}.git`,
      `cd ${meta.aurPackage} && makepkg -si`,
    ].join('\n'),
    aurPkgbuildUrl: `${PACKAGES_BASE}/manifests/${ch}/aur/PKGBUILD`,
    upgradeCli: `${meta.cliBinary} update status`,
  }
}

/**
 * Build copy-ready Homebrew Tap and CLI self-upgrade commands for macOS.
 * Example: `buildMacosCommands('nightly')`.
 */
export function buildMacosCommands(channel = 'nightly') {
  const meta = channelMetadata(channel)
  return {
    brewInstall: `brew tap Oblikovati/tap\nbrew install --cask ${meta.homebrewCask}`,
    brewUpgrade: `brew upgrade --cask ${meta.homebrewCask}`,
    appSelfUpgrade: 'oblikovati-cli update check && oblikovati-cli update download && oblikovati-cli update apply --yes',
    caskManifestUrl: `${PACKAGES_BASE}/manifests/${meta.id}/homebrew/Casks/${meta.homebrewCask}.rb`,
  }
}

/**
 * Build copy-ready MSI silent install and CLI self-upgrade commands for Windows.
 * Example: `buildWindowsCommands('nightly')`.
 */
export function buildWindowsCommands(channel = 'nightly') {
  const meta = channelMetadata(channel)
  return {
    perUserMsi: `msiexec /i ${meta.packageName}-<version>-windows-amd64.msi MSIINSTALLPERUSER=1`,
    selfUpgrade: 'oblikovati-cli.exe update check\noblikovati-cli.exe update download\noblikovati-cli.exe update apply --yes',
    wingetManifestDirUrl: `${PACKAGES_BASE}/manifests/${meta.id}/winget/`,
  }
}

/**
 * Look up a specific artifact inside a verified `update-manifest.json` payload.
 * Example: `findManifestArtifact(manifest, 'macos', 'universal', 'dmg')`.
 */
export function findManifestArtifact(manifest, platform, arch, installKind) {
  const list = Array.isArray(manifest?.artifacts) ? manifest.artifacts : []
  return (
    list.find(
      (item) =>
        item.platform === platform &&
        (item.arch === arch || (platform === 'macos' && item.arch === 'universal')) &&
        item.install_kind === installKind,
    ) || null
  )
}

/**
 * Format a byte count into human-readable decimal megabytes (`MB`).
 * Example: `formatByteSize(48234496)` -> `'46.0 MB'`.
 */
export function formatByteSize(bytes) {
  const num = Number(bytes)
  if (!Number.isFinite(num) || num <= 0) return ''
  const mb = num / (1024 * 1024)
  return mb >= 10 ? `${mb.toFixed(1)} MB` : `${mb.toFixed(2)} MB`
}

/**
 * Truncate a 64-char SHA-256 hex digest for compact table display while keeping full copy value.
 * Example: `shortSha256('3af69c09577b4bcd...')` -> `'3af69c09…dee5a97'`.
 */
export function shortSha256(hex = '') {
  const clean = String(hex || '').trim()
  if (clean.length <= 18) return clean
  return `${clean.slice(0, 10)}…${clean.slice(-8)}`
}
