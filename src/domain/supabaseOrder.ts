import { createClient } from '@supabase/supabase-js'
import { parseRemoteOrder } from './remoteOrder'
import type { Order } from './types'
const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
export const backendConfigured = Boolean(url || key)
function initialize() {
  if (!url || !key || !key.startsWith('sb_publishable_')) return null
  try {
    return createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    })
  } catch {
    return null
  }
}
const client = initialize()
export async function fetchRemoteOrder(): Promise<Order> {
  if (!client) throw new Error('Supabase не настроен')
  const { data, error } = await client.rpc('get_demo_order', { p_number: '853933' })
    .abortSignal(AbortSignal.timeout(7000))
  if (error) throw new Error(error.message)
  return parseRemoteOrder(data)
}
export function subscribeToOrder(onChange: () => void): () => void {
  if (!client) return () => {}
  let timer: ReturnType<typeof setTimeout> | undefined
  const queue = () => {
    clearTimeout(timer)
    timer = setTimeout(onChange, 200)
  }
  const channel = client.channel('buyer-portal-demo')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'portal_demo_orders' }, queue)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'portal_demo_items' }, queue)
    .subscribe(status => { if (status === 'SUBSCRIBED') queue() })
  return () => { clearTimeout(timer); void client.removeChannel(channel) }
}
