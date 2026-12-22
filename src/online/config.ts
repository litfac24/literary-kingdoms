/**
 * Online save (optional). The Supabase URL and anon key come from the build environment
 * (Netlify: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY). Without them the game has no
 * online features and runs exactly as before. The anon key is public by design; row-level
 * security in supabase/schema.sql keeps each player's data to that player.
 */
export const SUPABASE_URL: string = import.meta.env.VITE_SUPABASE_URL ?? ''
export const SUPABASE_ANON_KEY: string = import.meta.env.VITE_SUPABASE_ANON_KEY ?? ''
export const ONLINE_ENABLED = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY)

/** Where supabase-js keeps the sign-in session in this browser. */
export const AUTH_STORAGE_KEY = 'literary-kingdoms-auth'
/** Sync bookkeeping: who synced, which online version and which save hash. */
export const SYNC_META_KEY = 'literary-kingdoms-sync'

/** True when this browser may hold a session, so the online code is worth loading at start. */
export function mayHaveSession(): boolean {
  if (!ONLINE_ENABLED) return false
  try {
    if (localStorage.getItem(AUTH_STORAGE_KEY)) return true
    const hash = window.location.hash
    return hash.includes('access_token=') || hash.includes('error_description=')
  } catch {
    return false
  }
}
