import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { parseRemoteOrder } from './remoteOrder'
import { getScenario, type Order } from './index'

const original: Order = JSON.parse(readFileSync('public/materials/order.json','utf8'))

it('validates the original Supabase RPC snapshot', () => {
  expect(parseRemoteOrder(original)).toEqual(original)
  expect(parseRemoteOrder({ ...original, invoice: null }).invoice).toBeNull()
})
it('rejects invalid totals, non-fictional payer, unsafe invoice URL and duplicate rows', () => {
  expect(() => parseRemoteOrder({ ...original, totalKopecks: 0 })).toThrow()
  expect(() => parseRemoteOrder({ ...original, payer: { ...original.payer, isFictional: false } })).toThrow()
  expect(() => parseRemoteOrder({ ...original, invoice: { ...original.invoice, url: 'https://other.invalid/file' } })).toThrow()
  expect(() => parseRemoteOrder({ ...original, items: [...original.items, original.items[0]] })).toThrow()
})
it('current stage reflects database data and hides an unavailable invoice', () => {
  expect(getScenario(original, 'current').step).toBe(2)
  const pending = getScenario(original, 'received').items
  expect(getScenario({ ...original, items: pending, invoice: null }, 'current')).toMatchObject({ step: 0, matched: 0, invoice: null })
  const completed = original.items.map(item => item.status === 'pending'
    ? { ...item, status: 'matched' as const, supplierName: 'Тестовое предложение', unitPriceKopecks: 100, lineTotalKopecks: 400 } : item)
  expect(getScenario({ ...original, items: completed, invoice: null }, 'current')).toMatchObject({ step: 3, matched: 10, invoice: null })
})
