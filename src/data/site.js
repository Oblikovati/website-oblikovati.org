// Single source of truth for external links and brand strings.
// Keeping these here avoids scattering URLs across components.

export const REPO_APP = 'https://github.com/Oblikovati/Oblikovati'
export const REPO_API = 'https://github.com/Oblikovati/Oblikovati.API'
export const REPO_RELEASES = 'https://github.com/Oblikovati/Oblikovati/releases'
export const HOMEBREW_TAP_REPO = 'https://github.com/Oblikovati/homebrew-tap'

export const DOWNLOADS_BASE = 'https://downloads.oblikovati.org'
export const PACKAGES_BASE = 'https://packages.oblikovati.org'
export const WEB_APP_URL = 'https://app.oblikovati.org'

export const ED25519_PUBKEY_HEX =
  '3af69c09577b4bcd22d3dcf86b621af808cdc46a01886714b7eb00510dee5a97'
export const LINUX_GPG_FINGERPRINT = '5E2E 4DAA 4B48 51F7 754F  FFB2 A7E5 0745 9B15 DA75'

// Base URL of the installation-base telemetry service that backs the /stats page.
// Overridable at build time (VITE_STATS_BASE) so a local instance can be targeted.
export const STATS_BASE = import.meta.env?.VITE_STATS_BASE || 'https://stats.oblikovati.org'

export const NAV_LINKS = [
  { label: 'Features', href: '/#features' },
  { label: 'Examples', href: '/#examples' },
  { label: 'Extensibility', href: '/#extensibility' },
  { label: 'Platforms', href: '/#platforms' },
  { label: 'FAQ', href: '/#faq' },
  { label: 'Download', href: '/download' },
]
