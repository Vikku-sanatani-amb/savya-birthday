/**
 * Savya ki photos — Supabase private bucket (`savya-photos`) se, signed URLs ke saath.
 * Bucket private hai: koi bhi bina function ke image nahi khol sakta.
 * Ye function server par date check karta hai (25 Dec 2026, 00:00 IST),
 * tab hi signed URLs deta hai. Repo me photos nahi hain.
 */

const BUCKET = 'savya-photos'
const UNLOCK_AT = Date.parse('2026-12-24T18:30:00.000Z') // 25 Dec 2026, 00:00 IST
const LINK_TTL_SECONDS = 60 * 60 * 6

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-photo-key',
  'Access-Control-Max-Age': '86400',
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'GET') return json({ error: 'method_not_allowed' }, 405)

  const now = Date.now()
  const previewKey = (Deno.env.get('PHOTO_PREVIEW_KEY') ?? '').trim()
  const givenKey = (req.headers.get('x-photo-key') ?? '').trim()

  const isUnlocked = now >= UNLOCK_AT
  const isPreview = previewKey.length > 0 && givenKey.length > 0 && givenKey === previewKey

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
