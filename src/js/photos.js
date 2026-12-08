/**
 * Photos Supabase ke private bucket se aati hain.
 * Repo me ek bhi asli photo nahi hai — sirf signed URLs.
 *
 * Bucket public nahi hai, aur Edge Function (`photos`) server par date check karta hai:
 * birthday se pehle koi bhi direct storage URL nahi ban sakta.
 */

import { PHOTOS_ENDPOINT, baseHeaders } from './api.js'
import { getPreviewKey } from './gate.js'

/**
 * @returns {Promise<{ locked?: boolean, unlockAt?: string, photos?: Record<string, string> }>}
 */
export async function fetchPhotos() {
  const headers = baseHeaders()

  const key = getPreviewKey()
  if (key) headers['x-preview-key'] = key.trim()

  const res = await fetch(PHOTOS_ENDPOINT, { headers, cache: 'no-store' })
  if (!res.ok) throw new Error(`photos ${res.status}`)
  return res.json()
}
