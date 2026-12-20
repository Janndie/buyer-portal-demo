import { Download, FileText } from 'lucide-react'
import { formatMoney } from '../domain'
import type { View } from './ui'

export function Invoice({ view }: { view: View }) {
  const { invoice, paymentStatus, matched, totalKopecks } = view
  return (
    <section className="panel invoice">
      <div className="between">
        <h2>
          <FileText size={20} />
          Счёт {invoice && '№' + invoice.number}
        </h2>
        {invoice && (
          <span className={'payment ' + paymentStatus}>
            {paymentStatus === 'paid' ? 'Оплачено' : 'Не оплачено'}
          </span>
        )}
      </div>
      <div>
        <div className="amount">{matched ? formatMoney(totalKopecks) : 'Уточняется'}</div>
        <p>{invoice ? 'В счёте ' + matched + ' подобранных позиций' : 'Предварительная стоимость'}</p>
      </div>
      {invoice ? (
        <div>
          <a
            className="primary"
            download={invoice.filename}
            href={import.meta.env.BASE_URL + invoice.url.replace(/^\//, '')}
          >
            <Download size={18} />
            Скачать счёт PDF
          </a>
          <small>{invoice.note}</small>
        </div>
      ) : (
        <p>Счёт появится, когда подготовим предложение.</p>
      )}
    </section>
  )
}
