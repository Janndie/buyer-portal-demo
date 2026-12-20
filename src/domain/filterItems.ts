import type { ItemStatus } from './statuses'
import type { Item } from './types'

export function filterItems(items: Item[], filter: 'all' | ItemStatus, query: string): Item[] {
  const term = query.trim().toLowerCase()
  return items.filter(
    (item) =>
      (filter === 'all' || filter === item.status) &&
      [item.clientName, item.supplierName, item.supplierSku].some((value) =>
        value?.toLowerCase().includes(term),
      ),
  )
}
