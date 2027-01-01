export async function onRequest(context: { request: Request; params: { path?: string | string[] } }) {
  const incoming = new URL(context.request.url)
  const route = context.params.path || ''
  const path = Array.isArray(route) ? route.join('/') : route
  const safePath = path.replace(/^\\/+|\\/+$/g, '')
  const allowed =
    /^v1\\.0\\/search$/.test(safePath) ||
    /^comic\\/[A-Za-z0-9_-]+$/.test(safePath) ||
    /^comic\\/[A-Za-z0-9_-]+\\/chapters$/.test(safePath) ||
    /^chapter\\/[A-Za-z0-9_-]+$/.test(safePath)
  if (!allowed) return new Response('Not found', { status: 404 })
  const target = new URL('https://api.comick.dev/' + safePath)
  for (const [key, value] of incoming.searchParams) target.searchParams.append(key, value)
  try {
    const upstream = await fetch(target.toString(), {
      headers: { 'Accept': 'application/json', 'User-Agent': 'ForMyWifeLanguageLearning/1.0 (Comick catalog integration)' },
      cf: { cacheTtl: safePath.startsWith('chapter/') ? 1800 : 180, cacheEverything: true }
    })
    const headers = new Headers(upstream.headers)
    headers.set('Access-Control-Allow-Origin', incoming.origin)
    headers.set('Cache-Control', upstream.ok ? (safePath.startsWith('chapter/') ? 'public, max-age=1800' : 'public, max-age=180') : 'no-store')
    return new Response(upstream.body, { status: upstream.status, headers })
  } catch {
    return new Response(JSON.stringify({ error: 'Comick is temporarily unavailable' }), {
      status: 502, headers: { 'Content-Type': 'application/json' }
    })
  }
}
