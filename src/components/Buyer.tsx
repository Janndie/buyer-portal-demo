import { useRef, useState } from 'react'
import { Building2, ChevronDown, Copy, X } from 'lucide-react'
import type { Order } from '../domain'

export function Buyer({ payer }: { payer: Order['payer'] }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [notice, setNotice] = useState('')
  const fields = [
    ['Организация', payer.name],
    ['ИНН', payer.inn],
    ['КПП', payer.kpp],
    ['Адрес', payer.address],
    ['Электронная почта', payer.email],
  ]
  async function copy(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setNotice('Скопировано — ' + label)
    } catch {
      setNotice('Выделите значение и скопируйте вручную.')
    }
  }
  return (
    <>
      <button
        className="buyer"
        aria-label={'Реквизиты — ' + payer.name}
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <Building2 size={19} />
        <span>{payer.name}</span>
        <b>Реквизиты</b>
        <ChevronDown size={16} />
      </button>
      <dialog ref={dialog} aria-labelledby="buyer-title" onClose={() => setNotice('')}>
        <div className="between">
          <h2 id="buyer-title">Реквизиты покупателя</h2>
          <button aria-label="Закрыть" onClick={() => dialog.current?.close()}>
            <X size={20} />
          </button>
        </div>
        <dl>
          {fields.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                {value}
                <button aria-label={'Скопировать ' + label} onClick={() => copy(label, value)}>
                  <Copy size={17} />
                </button>
              </dd>
            </div>
          ))}
        </dl>
        <small role="status">{notice || payer.note}</small>
      </dialog>
    </>
  )
}
