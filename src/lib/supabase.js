import { createClient } from '@supabase/supabase-js'

let client

// Initialized on demand so the existing site works before Cloud is configured.
export function getSupabaseClient() {
  if (client) return client

  const url = import.meta.env.VITE_SUPABASE_URL?.trim()
  const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

  if (!url || !publishableKey) {
    throw new Error('Configura VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY en .env.local.')
  }

  const parsedUrl = new URL(url)
  if (parsedUrl.protocol !== 'https:' || !parsedUrl.hostname.endsWith('.supabase.co')) {
    throw new Error('VITE_SUPABASE_URL debe ser una URL HTTPS de Supabase Cloud (*.supabase.co).')
  }

  if (!publishableKey.startsWith('sb_publishable_')) {
    throw new Error('Usa una clave pública publishable (sb_publishable_), nunca una clave privada.')
  }

  client = createClient(url, publishableKey)
  return client
}
