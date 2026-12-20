import { calculateLine, calculateTotal } from './pricing'
import { steps, type Scenario } from './statuses'
import type { Item, Order } from './types'

const limits: Record<Scenario, number> = {
  received: 0,
  matching: 4,
  partial: Infinity,
  current: Infinity,
}

export function getScenario(order: Order, scenario: Scenario) {
  let matched = 0
  const items = order.items.map((item): Item => {
    if (item.status === 'matched' && matched < limits[scenario]) {
      matched++
      return { ...item, lineTotalKopecks: calculateLine(item) }
    }
    return {
      ...item,
      status: 'pending',
      supplierName: null,
      supplierSku: null,
      unitPriceKopecks: null,
      lineTotalKopecks: null,
      shippingEta: null,
    }
  })
  return {
    items,
    matched,
    totalKopecks: calculateTotal(items),
    step: scenario === 'current' ? (matched === 0 ? 0 : matched === items.length ? 3 : 2) : steps[scenario],
    invoice: (scenario === 'partial' || scenario === 'current') ? order.invoice : null,
    paymentStatus: order.paymentStatus,
  }
}
