// Client OS, CPU architecture, and Linux distribution detection for /download.

const VALID_OS = new Set(['linux', 'macos', 'windows'])
const VALID_ARCH = new Set(['x86_64', 'aarch64'])
const VALID_LINUX_METHODS = new Set(['apt', 'dnf', 'aur', 'direct'])

/**
 * Parse explicit URL query overrides (`?os=linux|macos|windows&arch=x86_64|aarch64&method=apt|dnf|aur|direct`).
 * Example: `parsePlatformQueryOverride('?os=macos&arch=aarch64')`.
 */
export function parsePlatformQueryOverride(searchString = '') {
  const params = new URLSearchParams(searchString || '')
  const rawOs = (params.get('os') || '').toLowerCase()
  const rawArch = normalizeArchToken(params.get('arch') || '')
  const rawMethod = (params.get('method') || '').toLowerCase()
  return {
    os: VALID_OS.has(rawOs) ? rawOs : null,
    arch: VALID_ARCH.has(rawArch) ? rawArch : null,
    linuxMethod: VALID_LINUX_METHODS.has(rawMethod) ? rawMethod : null,
  }
}

function normalizeArchToken(token) {
  const lower = String(token || '').toLowerCase()
  if (lower === 'arm64' || lower === 'aarch64' || lower === 'arm') return 'aarch64'
  if (lower === 'x64' || lower === 'amd64' || lower === 'x86_64') return 'x86_64'
  return ''
}

/**
 * Infer desktop operating system from User-Agent Client Hints or legacy navigator strings.
 * Example: `parseOperatingSystem({ userAgent: 'Mozilla/5.0 (X11; Ubuntu; Linux x86_64)' })`.
 */
export function parseOperatingSystem({ uaPlatform = '', platform = '', userAgent = '' } = {}) {
  const combined = `${uaPlatform} ${platform} ${userAgent}`.toLowerCase()
  if (combined.includes('win')) return { os: 'windows', detected: true }
  if (combined.includes('mac') || combined.includes('darwin')) {
    return { os: 'macos', detected: true }
  }
  if (combined.includes('linux') || combined.includes('x11') || combined.includes('ubuntu')) {
    return { os: 'linux', detected: true }
  }
  return { os: 'linux', detected: false }
}

/**
 * Infer 64-bit CPU architecture (`x86_64` or `aarch64`) from Client Hints or User-Agent tokens.
 * Example: `parseCpuArchitecture({ architecture: 'arm', userAgent: '' })`.
 */
export function parseCpuArchitecture({ architecture = '', platform = '', userAgent = '' } = {}) {
  const hint = normalizeArchToken(architecture)
  if (hint) return hint
  const combined = `${platform} ${userAgent}`.toLowerCase()
  if (/\b(aarch64|arm64|armv8)\b/.test(combined)) return 'aarch64'
  return 'x86_64'
}

/**
 * Infer the recommended Linux package manager tab from distro tokens in the User-Agent.
 * Example: `parseLinuxDistroMethod('Mozilla/5.0 (X11; Fedora; Linux x86_64)')` -> `'dnf'`.
 */
export function parseLinuxDistroMethod(userAgent = '') {
  const lower = String(userAgent || '').toLowerCase()
  if (/\b(fedora|rhel|redhat|centos|rocky|alma|opensuse|suse)\b/.test(lower)) return 'dnf'
  if (/\b(arch|manjaro|endeavouros|cachyos|garuda)\b/.test(lower)) return 'aur'
  return 'apt'
}

/**
 * Combine browser navigator signals and URL query overrides into one detected platform profile.
 * Example: `detectVisitorPlatform(window.navigator, window.location.search)`.
 */
export function detectVisitorPlatform(nav = {}, searchString = '', highEntropyArch = '') {
  const overrides = parsePlatformQueryOverride(searchString)
  const uaPlatform = nav?.userAgentData?.platform || ''
  const userAgent = nav?.userAgent || ''
  const platform = nav?.platform || ''
  const baseOs = parseOperatingSystem({ uaPlatform, platform, userAgent })
  const arch = overrides.arch || parseCpuArchitecture({
    architecture: highEntropyArch,
    platform,
    userAgent,
  })
  return {
    os: overrides.os || baseOs.os,
    arch,
    linuxMethod: overrides.linuxMethod || parseLinuxDistroMethod(userAgent),
    detected: Boolean(overrides.os || baseOs.detected),
  }
}
