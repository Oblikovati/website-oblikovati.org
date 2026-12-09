import { useEffect, useState } from 'react'

/**
 * Fetch the signed channel `update-manifest.json` from same-origin `/releases/<channel>/`
 * (proxied by nginx in production and by Vite in local dev/preview).
 */
export function useReleaseFeed(channel) {
  const [feed, setFeed] = useState({ channel, manifest: null, state: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    setFeed({ channel, manifest: null, state: 'loading' })
    fetchSameOriginManifest(channel, controller.signal)
      .then((manifest) => setFeed({ channel, manifest, state: manifest ? 'ready' : 'pending' }))
      .catch((err) => {
        if (err?.name !== 'AbortError') {
          setFeed({ channel, manifest: null, state: 'pending' })
        }
      })
    return () => controller.abort()
  }, [channel])

  return feed.channel === channel ? feed : { channel, manifest: null, state: 'loading' }
}

async function fetchSameOriginManifest(channel, signal) {
  const res = await fetch(`/releases/${channel}/update-manifest.json`, {
    headers: { Accept: 'application/json' },
    signal,
  })
  if (!res.ok) return null
  const contentType = res.headers.get('content-type') || ''
  if (!contentType.includes('json')) return null
  const parsed = await res.json()
  return Array.isArray(parsed?.artifacts) ? parsed : null
}
