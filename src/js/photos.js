/**
 * Photos Supabase ke private bucket se aati hain.
 * Repo me ek bhi asli photo nahi hai — sirf signed URLs.
 *
 * Bucket public nahi hai, aur Edge Function (`photos`) server par date check karta hai:
 * birthday se pehle koi bhi direct storage URL nahi ban sakta.
 */

const SUPABASE_URL = 'https://aazfcttehdsclplydjzy.supabase.co'
const ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFhemZjdHRlaGRzY2xwbHlkanp5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY3Mjg2MjIsImV4cCI6MjExMjMwNDYyMn0.AyMHK7vbWfymo7YHzEtw-BlGb8ZgjMT5c0-MSl52crg'
const PHOTOS_ENDPOINT = `${SUPABASE_URL}/functions/v1/photos`

/** Owner ka photo-preview key: URL me `&pkey=...` se aata hai, bundle me kabhi nahi. */
function photoPreviewKey() {
  try {
    const raw = new URLSearchParams(window.location.search).get('pkey')
    return raw ? raw.trim() : ''
  } catch {
    return ''
  }
}

/**
 * @returns {Promise<{ locked?: boolean, unlockAt?: string, photos?: Record<string, string> }>}
 */
export async function fetchPhotos() {
  const headers = {
    apikey: ANON_KEY,
    Authorization: `Bearer ${ANON_KEY}`,
  }

  const pkey = photoPreviewKey()
  if (pkey) headers['x-photo-key'] = pkey

  const res = await fetch(PHOTOS_ENDPOINT, { headers, cache: 'no-store' })
  if (!res.ok) throw new Error(`photos ${res.status}`)
  return res.json()
}
