import { formatMoney, type Item } from '../domain'
import { ItemStatus } from './ui'

export function ProductList({ items }: { items: Item[] }) {
  return (
    <div className="cards">
      {items.map((item) => (
        <article key={item.id} className={item.status}>
          <div className="between">
            <strong>
              №{item.id} · {item.quantity} {item.unit}
            </strong>
            <ItemStatus pending={item.status === 'pending'} />
          </div>
          <small>Ваш запрос</small>
          {item.clientName}
          {item.status === 'matched' ? (
            <>
              <small>Предложение поставщика {item.supplierSku && '· ' + item.supplierSku}</small>
              <strong>{item.supplierName}</strong>
              <div className="between price">
                <span>
                  {formatMoney(item.unitPriceKopecks)} за {item.unit}
                </span>
                <strong>Сумма {formatMoney(item.lineTotalKopecks)}</strong>
              </div>
              <p>{item.shippingEta ? 'Отгрузка через ' + item.shippingEta : 'Срок отгрузки уточняется'}</p>
            </>
          ) : (
            <p>Стоимость и срок отгрузки уточняются</p>
          )}
        </article>
      ))}
    </div>
  )
}
