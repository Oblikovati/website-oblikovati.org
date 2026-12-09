import test from 'node:test'
import assert from 'node:assert/strict'
import {
  detectVisitorPlatform,
  parseCpuArchitecture,
  parseLinuxDistroMethod,
  parseOperatingSystem,
  parsePlatformQueryOverride,
} from '../src/download/detectPlatform.js'
import {
  buildLinuxCommands,
  buildMacosCommands,
  buildWindowsCommands,
  channelMetadata,
  findManifestArtifact,
  formatByteSize,
  shortSha256,
} from '../src/download/releaseCatalog.js'
import { handleSpaLinkClick, navigateTo, resolvePageRoute } from '../src/route.js'

const SAMPLE_MANIFEST = {
  product_version: '0.0017000.1.0-nightly.26120920',
  application_commit: '041060d26aa8bb4cbbef03c72a714c08a1327c8e',
  artifacts: [
    {
      platform: 'linux',
      arch: 'x86_64',
      install_kind: 'deb',
      url: 'https://github.com/Oblikovati/Oblikovati/releases/download/rust-v0.1/oblikovati-nightly_0.1_amd64.deb',
      size_bytes: 52_428_800,
      sha256: 'a'.repeat(64),
    },
    {
      platform: 'macos',
      arch: 'universal',
      install_kind: 'dmg',
      url: 'https://github.com/Oblikovati/Oblikovati/releases/download/rust-v0.1/oblikovati-nightly-0.1-macos-universal.dmg',
      size_bytes: 73_400_320,
      sha256: 'b'.repeat(64),
    },
    {
      platform: 'windows',
      arch: 'aarch64',
      install_kind: 'msi',
      url: 'https://github.com/Oblikovati/Oblikovati/releases/download/rust-v0.1/oblikovati-nightly-0.1-windows-arm64.msi',
      size_bytes: 61_865_984,
      sha256: 'c'.repeat(64),
    },
  ],
}

test('parseOperatingSystem detects Windows, macOS, and Linux user agents', () => {
  assert.deepEqual(
    parseOperatingSystem({ userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }),
    { os: 'windows', detected: true },
  )
  assert.deepEqual(
    parseOperatingSystem({ uaPlatform: 'macOS', userAgent: 'Mozilla/5.0 (Macintosh)' }),
    { os: 'macos', detected: true },
  )
  assert.deepEqual(
    parseOperatingSystem({ userAgent: 'Mozilla/5.0 (X11; Ubuntu; Linux x86_64)' }),
    { os: 'linux', detected: true },
  )
  assert.deepEqual(parseOperatingSystem({}), { os: 'linux', detected: false })
})

test('parseCpuArchitecture and parseLinuxDistroMethod select expected defaults and distros', () => {
  assert.equal(parseCpuArchitecture({ architecture: 'arm' }), 'aarch64')
  assert.equal(parseCpuArchitecture({ userAgent: 'Linux aarch64' }), 'aarch64')
  assert.equal(parseCpuArchitecture({ userAgent: 'Linux x86_64' }), 'x86_64')
  assert.equal(parseLinuxDistroMethod('Mozilla/5.0 (X11; Fedora; Linux x86_64)'), 'dnf')
  assert.equal(parseLinuxDistroMethod('Mozilla/5.0 (X11; Arch Linux; Linux x86_64)'), 'aur')
  assert.equal(parseLinuxDistroMethod('Mozilla/5.0 (X11; Ubuntu; Linux x86_64)'), 'apt')
})

test('detectVisitorPlatform honors query overrides over navigator signals', () => {
  const nav = {
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    platform: 'Win32',
  }
  const detected = detectVisitorPlatform(nav, '?os=linux&arch=arm64&method=dnf')
  assert.deepEqual(detected, {
    os: 'linux',
    arch: 'aarch64',
    linuxMethod: 'dnf',
    detected: true,
  })
  assert.deepEqual(parsePlatformQueryOverride('?os=invalid&arch=mips'), {
    os: null,
    arch: null,
    linuxMethod: null,
  })
})

test('channelMetadata and command builders separate nightly and stable channels', () => {
  assert.equal(channelMetadata('nightly').packageName, 'oblikovati-nightly')
  assert.equal(channelMetadata('stable').packageName, 'oblikovati')
  const linuxNightly = buildLinuxCommands('nightly')
  assert.match(linuxNightly.apt, /oblikovati-nightly\.sources/)
  assert.match(linuxNightly.dnf, /oblikovati-nightly\.repo/)
  assert.match(linuxNightly.aur, /oblikovati-nightly-bin/)
  const linuxStable = buildLinuxCommands('stable')
  assert.match(linuxStable.apt, /oblikovati-stable\.sources/)
  assert.match(linuxStable.apt, /apt-get install -y oblikovati$/)
  assert.match(buildMacosCommands('nightly').brewInstall, /brew install --cask oblikovati-nightly/)
  assert.match(buildWindowsCommands('stable').perUserMsi, /oblikovati-<version>-windows-amd64\.msi/)
})

test('findManifestArtifact, formatByteSize, and shortSha256 format release metadata', () => {
  const macDmg = findManifestArtifact(SAMPLE_MANIFEST, 'macos', 'aarch64', 'dmg')
  assert.ok(macDmg)
  assert.equal(formatByteSize(macDmg.size_bytes), '70.0 MB')
  assert.equal(formatByteSize(5_242_880), '5.00 MB')
  assert.equal(formatByteSize(0), '')
  assert.equal(shortSha256('a'.repeat(64)), 'aaaaaaaaaa…aaaaaaaa')
  assert.equal(findManifestArtifact(SAMPLE_MANIFEST, 'linux', 'aarch64', 'deb'), null)
})

test('resolvePageRoute supports clean pathnames and hash routes', () => {
  assert.equal(resolvePageRoute('/download', ''), 'download')
  assert.equal(resolvePageRoute('/download/', ''), 'download')
  assert.equal(resolvePageRoute('/', '#/download'), 'download')
  assert.equal(resolvePageRoute('/stats', ''), 'stats')
  assert.equal(resolvePageRoute('/', '#/stats'), 'stats')
  assert.equal(resolvePageRoute('/', '#features'), 'home')
})

class FakeBrowserWindow {
  constructor(pathname = '/download') {
    this.location = { pathname }
    this.pushed = []
    this.dispatched = 0
    this.scrolled = []
    this.history = {
      pushState: (_state, _title, href) => {
        this.pushed.push(href)
      },
    }
  }

  dispatchEvent() {
    this.dispatched += 1
  }

  scrollTo(opts) {
    this.scrolled.push(opts)
  }

  requestAnimationFrame(cb) {
    cb()
  }
}

test('navigateTo and handleSpaLinkClick route SPA transitions through FakeBrowserWindow', () => {
  const prevWindow = globalThis.window
  const prevPopState = globalThis.PopStateEvent
  const prevDoc = globalThis.document
  const fakeWin = new FakeBrowserWindow('/download')
  globalThis.window = fakeWin
  globalThis.PopStateEvent = class FakePopStateEvent {}
  globalThis.document = { getElementById: () => ({ scrollIntoView() {} }) }
  try {
    let prevented = 0
    const clickEvent = {
      button: 0,
      metaKey: false,
      ctrlKey: false,
      shiftKey: false,
      altKey: false,
      preventDefault() {
        prevented += 1
      },
    }
    handleSpaLinkClick(clickEvent, '/download?os=macos')
    handleSpaLinkClick(clickEvent, '/#features')
    handleSpaLinkClick({ ...clickEvent, ctrlKey: true }, '/download')
    navigateTo('/stats')
    assert.equal(prevented, 2)
    assert.deepEqual(fakeWin.pushed, ['/download?os=macos', '/#features', '/stats'])
    assert.equal(fakeWin.dispatched, 3)
  } finally {
    globalThis.window = prevWindow
    globalThis.PopStateEvent = prevPopState
    globalThis.document = prevDoc
  }
})
