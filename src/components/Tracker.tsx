import { Check, Info } from 'lucide-react'
import type { Scenario } from '../domain'
import type { View } from './ui'

const stages = ['Заявка получена', 'Подбор начат', 'Частичное предложение', 'Предложение готово']
const guidance = {
  received: 'Проверьте список и количество товаров. Подбор начнётся автоматически.',
  matching: 'Дождитесь предложения. Пока от вас ничего не требуется.',
  current: 'Проверьте предложение и счёт, если он доступен. Дополнительных действий пока не требуется.',
  partial: 'Можете сверить товары со своей заявкой. Подбор продолжится без вашего участия.',
}

export function Tracker({ view, scenario }: { view: View; scenario: Scenario }) {
  const { step, matched, items } = view
  const rest = items.length - matched
  return (
    <section className="panel tracker">
      <div className="between">
        <h2>Ход обработки</h2>
        <span>
          Этап {step + 1} из {stages.length}
        </span>
      </div>
      <ol>
        {stages.map((label, i) => (
          <li
            key={label}
            className={i < step ? 'done' : i === step ? 'current' : ''}
            aria-current={i === step ? 'step' : undefined}
          >
            <span>{i < step ? <Check size={17} strokeWidth={3} /> : i + 1}</span>
            {label}
          </li>
        ))}
      </ol>
      <div className="tracker-bottom">
        <div className="progress">
          <div className="between">
            <strong>Подобрано</strong>
            <strong>
              {matched} из {items.length}
            </strong>
          </div>
          <progress aria-label="Подобрано" value={matched} max={items.length} />
          <small>{rest === 0 ? 'Все позиции подобраны' : (rest === 1 ? '1 позиция ожидает' : rest + ' позиций ожидают') + ' подбора'}</small>
        </div>
        <div className="advice">
          <Info size={18} />
          <div>
            <strong>Что дальше?</strong>
            <p>{guidance[scenario]}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
