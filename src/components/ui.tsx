import type { getScenario } from '../domain'
import { Clock3, CircleCheck } from 'lucide-react'

export type View = ReturnType<typeof getScenario>

export function ItemStatus({ pending }: { pending: boolean }) {
  return pending ? (
    <span className="status waiting">
      <Clock3 size={16} />
      Ожидает подбора
    </span>
  ) : (
    <span className="status">
      <CircleCheck size={16} />
      Подобрано
    </span>
  )
}
