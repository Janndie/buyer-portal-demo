import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter/index.css'

import './styles.css'
import { App } from './App'
import { loadPortalOrder, type DataSource } from './domain/portalOrder'
import { backendConfigured, fetchRemoteOrder, subscribeToOrder } from './domain/supabaseOrder'
import type { Order } from './domain'

const root = createRoot(document.getElementById('root')!)
let unsubscribe: (() => void) | undefined
function start() {
  unsubscribe?.()
  root.render(<main role="status">Загружаем заявку…</main>)
  loadPortalOrder()
    .then(initial => {
      let order: Order = initial.order
      let source: DataSource = initial.source
      let refreshing = false
      const render = () => root.render(<App order={order} demoOrder={initial.demoOrder} source={source} refresh={() => void refresh()} />)
      async function refresh() {
        if (refreshing) return
        refreshing = true
        try {
          order = await fetchRemoteOrder()
          source = 'supabase'
        } catch {
          source = source === 'supabase' || source === 'stale' ? 'stale' : 'fallback'
        } finally {
          refreshing = false
          render()
        }
      }
      render()
      if (backendConfigured) unsubscribe = subscribeToOrder(() => void refresh())
    })
    .catch(() =>
      root.render(
        <main role="alert">
          Не удалось загрузить заявку.{' '}
          <button className="primary" onClick={start}>
            Повторить
          </button>
        </main>,
      ),
    )
}
start()
