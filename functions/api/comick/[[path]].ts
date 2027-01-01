export async function onRequest(context: { request: Request; params: { path?: string | string[] } }) {
  const incoming = new URL(context.request.url)
  const route = context.params.path || ''
  const rawPath = Array.isArray(route) ? route.join('/') : route
  const parts = rawPath.split('/').filter(Boolean)
  const validId = (value: string | undefined) => !!value && /^[A-Za-z0-9_-]+$/.test(value)
  const allowed =
    (parts.length === 2 && parts[0] === 'v1.0' && parts[1] === 'search') ||
    (parts.length === 2 && parts[0] === 'comic' && validId(parts[1])) ||
    (parts.length === 3 && parts[0] === 'comic' && validId(parts[1]) && parts[2] === 'chapters') ||
    (parts.length === 2 && parts[0] === 'chapter' && validId(parts[1]))
  if (!allowed) return new Response('Not found', { status: 404 })
  const safePath = parts.join('/')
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
