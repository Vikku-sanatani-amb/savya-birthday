/**
 * Supabase connection — yahan sirf public info hai (URL + anon key).
 * Koi preview key / password code me nahi.
 */
export const SUPABASE_URL = 'https://aazfcttehdsclplydjzy.supabase.co'

export const ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFhemZjdHRlaGRzY2xwbHlkanp5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY3Mjg2MjIsImV4cCI6MjExMjMwNDYyMn0.AyMHK7vbWfymo7YHzEtw-BlGb8ZgjMT5c0-MSl52crg'

export const PHOTOS_ENDPOINT = `${SUPABASE_URL}/functions/v1/photos`

/** Function call ke liye zaroori public headers. */
export function baseHeaders() {
  return {
    apikey: ANON_KEY,
    Authorization: `Bearer ${ANON_KEY}`,
  }
}
