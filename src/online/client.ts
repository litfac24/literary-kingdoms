import type { SupabaseClient } from '@supabase/supabase-js'
import type { GameState } from '../types'
import { AUTH_STORAGE_KEY, SUPABASE_ANON_KEY, SUPABASE_URL } from './config'
import type { RemoteSave } from './conflict'

/**
 * Thin wrapper over supabase-js. The library loads only when online save is used
 * (a session exists or the player opens sign-in), so it adds nothing to the first load.
 */
export interface OnlineUser {
  id: string
  email: string | null
}

let clientPromise: Promise<SupabaseClient> | null = null

export function getClient(): Promise<SupabaseClient> {
  if (!clientPromise) {
    clientPromise = import('@supabase/supabase-js').then(({ createClient }) =>
      createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: {
          storageKey: AUTH_STORAGE_KEY,
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          flowType: 'implicit',
        },
      }),
    )
  }
  return clientPromise
}

function redirectUrl(): string {
  return `${window.location.origin}${window.location.pathname}`
}

function toUser(user: { id: string; email?: string | null } | null | undefined): OnlineUser | null {
  return user ? { id: user.id, email: user.email ?? null } : null
}

export async function currentUser(): Promise<OnlineUser | null> {
  const client = await getClient()
  const { data } = await client.auth.getSession()
  return toUser(data.session?.user)
}

export async function onAuthChange(callback: (user: OnlineUser | null) => void): Promise<() => void> {
  const client = await getClient()
  const { data } = client.auth.onAuthStateChange((_event, session) => callback(toUser(session?.user)))
  return () => data.subscription.unsubscribe()
}

export async function sendMagicLink(email: string): Promise<void> {
  const client = await getClient()
  const { error } = await client.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectUrl(), shouldCreateUser: true } })
  if (error) throw error
}

export async function signInWithGoogle(): Promise<void> {
  const client = await getClient()
  const { error } = await client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: redirectUrl() } })
  if (error) throw error
}

export async function signOut(): Promise<void> {
  const client = await getClient()
  await client.auth.signOut({ scope: 'local' })
}

export async function fetchSave(userId: string): Promise<RemoteSave | null> {
  const client = await getClient()
  const { data, error } = await client.from('saves').select('data, data_hash, updated_at').eq('user_id', userId).maybeSingle()
  if (error) throw error
  if (!data) return null
  return { data: data.data as GameState, hash: data.data_hash as string, updatedAt: data.updated_at as string }
}

/** Writes the save online and returns the server's updated_at. */
export async function pushSave(userId: string, state: GameState, hash: string): Promise<string> {
  const client = await getClient()
  const { data, error } = await client
    .from('saves')
    .upsert({ user_id: userId, save_version: 1, data: state, data_hash: hash }, { onConflict: 'user_id' })
    .select('updated_at')
    .single()
  if (error) throw error
  return data.updated_at as string
}

export async function loadConsent(userId: string): Promise<boolean> {
  const client = await getClient()
  const { data, error } = await client.from('profiles').select('research_consent').eq('id', userId).maybeSingle()
  if (error) throw error
  if (!data) {
    const created = await client.from('profiles').upsert({ id: userId }, { onConflict: 'id', ignoreDuplicates: true })
    if (created.error) throw created.error
    return false
  }
  return Boolean(data.research_consent)
}

export async function saveConsent(userId: string, consent: boolean): Promise<void> {
  const client = await getClient()
  const { error } = await client
    .from('profiles')
    .upsert({ id: userId, research_consent: consent, research_consent_at: consent ? new Date().toISOString() : null }, { onConflict: 'id' })
  if (error) throw error
}

export async function submitSuggestion(input: { lineId: string; suggestion: string; reason: string }): Promise<void> {
  const client = await getClient()
  const { error } = await client
    .from('translation_suggestions')
    .insert({ line_id: input.lineId, suggestion: input.suggestion, reason: input.reason || null })
  if (error) throw error
}

/** Deletes the player's online save, suggestions and profile. The sign-in account itself stays until removed by the team. */
export async function deleteOnlineData(userId: string): Promise<void> {
  const client = await getClient()
  for (const [table, column] of [
    ['translation_suggestions', 'user_id'],
    ['saves', 'user_id'],
    ['profiles', 'id'],
  ] as const) {
    const { error } = await client.from(table).delete().eq(column, userId)
    if (error) throw error
  }
}
