/**
 * Savya ki photos — Supabase private bucket (`savya-photos`) se, signed URLs ke saath.
 *
 * - Bucket private hai: koi bhi bina function ke image nahi khol sakta.
 * - Date check server par: 25 Dec 2026, 00:00 IST ke baad hi signed URLs.
 * - Preview key bhi server par (secret `PREVIEW_KEY`) — site ke code me nahi.
 *   `?check=1` sirf key sahi hai ya nahi batata (gate ke liye).
 */

const BUCKET = 'savya-photos'
const UNLOCK_AT = Date.parse('2026-12-24T18:30:00.000Z') // 25 Dec 2026, 00:00 IST
const LINK_TTL_SECONDS = 60 * 60 * 6

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-preview-key',
  'Access-Control-Max-Age': '86400',
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  })

const norm = (value: string | null | undefined) => (value ?? '').trim().toLowerCase()

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'GET') return json({ error: 'method_not_allowed' }, 405)

  const previewKey = norm(Deno.env.get('PREVIEW_KEY') ?? Deno.env.get('PHOTO_PREVIEW_KEY'))
  const givenKey = norm(req.headers.get('x-preview-key'))
  const isPreview = previewKey.length > 0 && givenKey.length > 0 && givenKey === previewKey

  // Gate sirf "key sahi hai?" poochta hai — koi photo nahi.
  if (new URL(req.url).searchParams.get('check') === '1') {
    return json({ ok: isPreview })
  }

  const isUnlocked = Date.now() >= UNLOCK_AT
  if (!isUnlocked && !isPreview) {
    return json({ locked: true, unlockAt: new Date(UNLOCK_AT).toISOString() })
  }

  const { createClient } = await import('npm:@supabase/supabase-js@2')
  const admin = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    { auth: { persistSession: false } },
  )

  const { data: objects, error: listError } = await admin.storage
    .from(BUCKET)
    .list('', { limit: 200, sortBy: { column: 'name', order: 'asc' } })

  if (listError) return json({ locked: false, photos: {}, error: 'list_failed' })

  const names = (objects ?? [])
    .map((item) => item.name)
    .filter((name) => /\.(jpe?g|png|webp)$/i.test(name))

  if (names.length === 0) return json({ locked: false, photos: {} })

  const { data: signed, error: signError } = await admin.storage
    .from(BUCKET)
    .createSignedUrls(names, LINK_TTL_SECONDS)

  if (signError) return json({ locked: false, photos: {}, error: 'sign_failed' })

  const photos: Record<string, string> = {}
  for (const item of signed ?? []) {
    if (!item?.signedUrl || !item?.path) continue
    const key = item.path.split('/').pop() ?? item.path
    photos[key] = item.signedUrl
  }

  return json({ locked: false, photos, expiresIn: LINK_TTL_SECONDS })
})
