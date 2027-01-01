export async function onRequest(context: { request: Request }) {
  const incoming = new URL(context.request.url)
  const raw = incoming.searchParams.get('url')
  if (!raw) return new Response('Missing URL', { status: 400 })
  let target: URL
  try { target = new URL(raw) } catch { return new Response('Invalid URL', { status: 400 }) }
  const host = target.hostname
  if (target.protocol !== 'https:' || !(host === 'uploads.mangadex.org' || host.endsWith('.mangadex.network') || host === 'meo.comick.pictures')) {
    return new Response('Host not allowed', { status: 403 })
  }
  try {
    const upstream = await fetch(target.toString(), { headers: { 'User-Agent': 'ForMyWifeLanguageLearning/1.0' }, cf: { cacheTtl: 3600, cacheEverything: true } })
    const headers = new Headers(upstream.headers)
    headers.set('Cache-Control', 'public, max-age=3600')
    headers.set('Access-Control-Allow-Origin', incoming.origin)
    return new Response(upstream.body, { status: upstream.status, headers })
  } catch {
    return new Response('Image source unavailable', { status: 502 })
  }
}
