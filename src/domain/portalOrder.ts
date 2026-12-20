import { loadOrder } from './loadOrder'
import { backendConfigured, fetchRemoteOrder } from './supabaseOrder'
export type DataSource = 'static' | 'supabase' | 'fallback' | 'stale'
export async function loadPortalOrder() {
  const demoOrder = await loadOrder()
  if (!backendConfigured) return { order: demoOrder, demoOrder, source: 'static' as const }
  try {
    return { order: await fetchRemoteOrder(), demoOrder, source: 'supabase' as const }
  } catch {
    return { order: demoOrder, demoOrder, source: 'fallback' as const }
  }
}
