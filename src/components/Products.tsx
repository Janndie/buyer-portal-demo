import { useRef, useState } from 'react'
import { Search } from 'lucide-react'
import { filterItems, formatMoney, type Item } from '../domain'
import { ProductTable } from './ProductTable'
import { ProductList } from './ProductList'
import type { View } from './ui'

export function Products({ view }: { view: View }) {
  const { items, matched, totalKopecks } = view
  const [filter, setFilter] = useState<'all' | Item['status']>('all')
  const [query, setQuery] = useState('')
  const search = useRef<HTMLInputElement>(null)
  const visible = filterItems(items, filter, query)
  const filters = [
    ['all', 'Все позиции', items.length],
    ['matched', 'Подобраны', matched],
    ['pending', 'Ожидают подбора', items.length - matched],
  ] as const
  return (
    <section className="panel products" aria-labelledby="products">
      <div className="tools">
        <h2 id="products">Товары в заявке</h2>
        <label className="search">
          <Search size={17} />
          <input
            ref={search}
            type="search"
            aria-label="Поиск по названию или артикулу"
            placeholder="Поиск по названию или артикулу"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <div className="filters" role="group" aria-label="Статус подбора">
          {filters.map(([id, label, count]) => (
            <button key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>
              {label} <span>{count}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="sr-only" role="status">
        Найдено позиций — {visible.length}
      </div>
      {visible.length ? (
        <>
          <ProductTable items={visible} />
          <ProductList items={visible} />
        </>
      ) : (
        <div className="empty">
          Нет подходящих позиций.
          <button
            onClick={() => {
              setFilter('all')
              setQuery('')
              search.current?.focus()
            }}
          >
            Сбросить фильтры
          </button>
        </div>
      )}
      <div className="total">
        <div>
          <h2>Предварительная стоимость</h2>
          <p>
            {matched
              ? 'В стоимость включены ' +
                matched +
                (matched === 4 ? ' подобранные позиции.' : ' подобранных позиций.') +
                ' Итоговая сумма может измениться после завершения подбора.'
              : 'Стоимость появится после подбора товаров.'}
          </p>
        </div>
        <strong>{matched ? formatMoney(totalKopecks) : 'Уточняется'}</strong>
      </div>
    </section>
  )
}
