import type { Item } from './types'

export function calculateLine(item: Extract<Item, { status: 'matched' }>): number {
  return item.quantity * item.unitPriceKopecks
}

export function calculateTotal(items: Item[]): number {
  return items.reduce((sum, item) => (item.status === 'matched' ? sum + calculateLine(item) : sum), 0)
}
