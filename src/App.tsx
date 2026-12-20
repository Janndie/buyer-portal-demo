import { useState } from 'react'
import { ChevronDown, SlidersHorizontal } from 'lucide-react'
import { getScenario, type Order, type Scenario } from './domain'
import { Buyer } from './components/Buyer'
import { Tracker } from './components/Tracker'
import { Invoice } from './components/Invoice'
import { Products } from './components/Products'

const labels = {
  received: 'Заявка получена',
  matching: 'Идёт подбор товаров',
  partial: 'Частичное предложение',
}

export function App({ order }: { order: Order }) {
  const [scenario, setScenario] = useState<Scenario>('partial')
  const view = getScenario(order, scenario)
  const summary = {
    received: 'Получили список товаров. Скоро начнём подбор.',
    matching:
      'Подобрано ' +
      view.matched +
      ' из ' +
      view.items.length +
      ' позиций. Уточняем цены и сроки отгрузки.',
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
              <span className="badge">{labels[scenario]}</span>
            </div>
            <p>{summary[scenario]}</p>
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
              {Object.entries(labels).map(([id, label]) => (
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
