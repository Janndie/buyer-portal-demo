import { formatMoney, type Item } from '../domain'
import { ItemStatus } from './ui'

export function ProductTable({ items }: { items: Item[] }) {
  return (
    <table aria-label="Сопоставление товаров">
      <thead>
        <tr>
          {[
            '№',
            'Ваш запрос',
            'Предложение поставщика',
            'Кол-во',
            'Цена за ед.',
            'Сумма',
            'Отгрузка',
            'Статус',
          ].map((name) => (
            <th scope="col" key={name}>
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr key={item.id} className={item.status}>
            <td>{item.id}</td>
            <td>{item.clientName}</td>
            <td>
              {item.supplierName || 'Подбираем товар'}
              {item.supplierSku && <small>{item.supplierSku}</small>}
            </td>
            <td>
              {item.quantity} {item.unit}
            </td>
            {item.status === 'matched' ? (
              <>
                <td>{formatMoney(item.unitPriceKopecks)}</td>
                <td>
                  <strong>{formatMoney(item.lineTotalKopecks)}</strong>
                </td>
                <td>{item.shippingEta ?? 'Уточняется'}</td>
              </>
            ) : (
              <td colSpan={3}>Стоимость и срок отгрузки уточняются</td>
            )}
            <td>
              <ItemStatus pending={item.status === 'pending'} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
