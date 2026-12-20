import { useState } from 'react'
import { ChevronDown, SlidersHorizontal, RefreshCw } from 'lucide-react'
import { getScenario, type Order, type Scenario } from './domain'
import type { DataSource } from './domain/portalOrder'
import { Buyer } from './components/Buyer'
import { Tracker } from './components/Tracker'
import { Invoice } from './components/Invoice'
import { Products } from './components/Products'

const labels = {
  received: 'Заявка получена',
  matching: 'Идёт подбор товаров',
  partial: 'Частичное предложение',
  current: 'Текущая заявка из базы',
}

export function App({ order, demoOrder, source, refresh }: { order: Order; demoOrder: Order; source: DataSource; refresh: () => void }) {
  const [scenario, setScenario] = useState<Scenario>(source === 'static' ? 'partial' : 'current')
  const view = getScenario(scenario === 'current' ? order : demoOrder, scenario)
  const currentLabel = ['Заявка получена', 'Подбор начат', 'Частичное предложение', 'Предложение готово'][view.step]
  const sourceLabel = {static: 'Учебные данные', supabase: 'Данные из Supabase', fallback: 'База недоступна · учебная копия', stale: 'Нет связи · последние данные'}[source]
  const summary = {
    received: 'Получили список товаров. Скоро начнём подбор.',
    matching:
      'Подобрано ' +
      view.matched +
      ' из ' +
      view.items.length +
      ' позиций. Уточняем цены и сроки отгрузки.',
    current: view.matched + ' из ' + view.items.length + ' позиций подобраны. ' + (view.matched === view.items.length ? 'Подбор завершён.' : 'Сумму и сроки уточняем.'),
    partial:
      'Подобрано ' +
      view.matched +
      ' из ' +
      view.items.length +
      ' позиций. Продолжаем подбор оставшегося товара.',
  }
  return (
    <>
      <header>
        <div className="wrap bar">
          <div className="brand">
            <img src={import.meta.env.BASE_URL + 'mark.svg'} alt="" />
            Снабис
          </div>
          <span className="subtitle">Кабинет покупателя</span>
          <Buyer payer={order.payer} />
        </div>
      </header>
      <main className="wrap">
        <div className="heading">
          <div aria-live="polite">
            <div className="title">
              <h1>Заявка №{order.number}</h1>
              <span className="badge">{scenario === 'current' ? currentLabel : labels[scenario]}</span>
            </div>
            <p>{summary[scenario]}</p>
            {source !== 'static' && <div className="source-row" aria-live="polite">
              <span>{sourceLabel}{scenario !== 'current' ? ' · демонстрационный сценарий' : ''}</span>
              <button onClick={refresh} aria-label="Обновить данные заявки"><RefreshCw size={14} /> Обновить</button>
            </div>}
          </div>
          <label className="switch">
            <SlidersHorizontal size={16} />
            Демонстрационные сценарии
            <ChevronDown size={16} />
            <select
              aria-label="Демонстрационные сценарии"
              value={scenario}
              onChange={(event) => setScenario(event.target.value as Scenario)}
            >
              {Object.entries(labels).filter(([id]) => source !== 'static' || id !== 'current').map(([id, label]) => (
                <option value={id} key={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="overview">
          <Tracker view={view} scenario={scenario} />
          <Invoice view={view} />
        </div>
        <Products key={scenario} view={view} />
      </main>
    </>
  )
}
