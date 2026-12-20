import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter/index.css'

import './styles.css'
import { App } from './App'
import { loadOrder } from './domain'

const root = createRoot(document.getElementById('root')!)
function start() {
  root.render(<main role="status">Загружаем заявку…</main>)
  loadOrder()
    .then((order) => root.render(<App order={order} />))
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
