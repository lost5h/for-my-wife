export async function onRequest(context: { request: Request; params: { path?: string | string[] } }) {
  const incoming = new URL(context.request.url)
  const route = context.params.path || ''
  const path = Array.isArray(route) ? route.join('/') : route
  if (!path || path.split('/').some(part => part === '..')) {
    return new Response('Not found', { status: 404 })
  }
  const target = new URL('https://api.mangadex.org/' + path)
  target.search = incoming.search
  try {
    const upstream = await fetch(target.toString(), {
      headers: { 'Accept': 'application/json', 'User-Agent': 'ForMyWifeLanguageLearning/1.0 (MangaDex API integration)' },
      cf: { cacheTtl: 120, cacheEverything: true }
    })
    const headers = new Headers(upstream.headers)
    headers.set('Access-Control-Allow-Origin', incoming.origin)
    headers.set('Cache-Control', 'public, max-age=60')
    return new Response(upstream.body, { status: upstream.status, headers })
  } catch {
    return new Response(JSON.stringify({ error: 'MangaDex is temporarily unavailable' }), {
      status: 502, headers: { 'Content-Type': 'application/json' }
    })
  }
}
