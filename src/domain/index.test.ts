import { readFileSync } from 'node:fs'
import { afterEach, expect, it, vi } from 'vitest'
import { filterItems, formatMoney, getScenario, loadOrder, type Order } from './index'

const order: Order = JSON.parse(readFileSync('public/materials/order.json', 'utf8'))

afterEach(() => {
  vi.unstubAllGlobals()
})

it('загружает заказ относительно пути приложения', async () => {
  const fetchOrder = vi.fn().mockResolvedValue(Response.json(order))
  vi.stubGlobal('fetch', fetchOrder)
  await expect(loadOrder()).resolves.toEqual(order)
  expect(fetchOrder).toHaveBeenCalledWith(`${import.meta.env.BASE_URL}materials/order.json`)
  fetchOrder.mockResolvedValue(new Response(null, { status: 404 }))
  await expect(loadOrder()).rejects.toThrow('404')
})

it('сверяет каждое поле исходного заказа с CSV', () => {
  const [header, ...rows] = readFileSync('tests/positions.csv', 'utf8').trim().split(/\r?\n/)
  const columns = header.split(',') as (keyof Order['items'][number])[]
  const actual = order.items.map((item) =>
    columns
      .map((key) => {
        const value = String(item[key] ?? '')
        return value.includes(',') ? `"${value}"` : value
      })
      .join(','),
  )
  expect(actual).toEqual(rows)
})

it('проверяет суммы строк и итог в целых копейках', () => {
  const view = getScenario(order, 'partial')
  expect(view.items).toHaveLength(10)
  expect(view.items).toEqual(order.items)
  expect(view.matched).toBe(order.processedCount)
  expect(view.totalKopecks).toBe(order.totalKopecks)
  for (const item of order.items) {
    if (item.status === 'matched') {
      expect(Number.isSafeInteger(item.unitPriceKopecks)).toBe(true)
      expect(item.lineTotalKopecks).toBe(item.unitPriceKopecks * item.quantity)
    }
  }
})

it.each([
  ['received', 0, 0, 0],
  ['matching', 1, 4, 5473400],
  ['partial', 2, 9, 13178600],
] as const)(
  'сценарий %s сохраняет независимый статус оплаты',
  (scenario, step, matched, totalKopecks) => {
    const view = getScenario(order, scenario)
    expect(view).toMatchObject({ step, matched, totalKopecks, paymentStatus: 'unpaid' })
    expect(view.invoice).toEqual(scenario === 'partial' ? order.invoice : null)
    expect(getScenario({ ...order, paymentStatus: 'paid' }, scenario)).toEqual({
      ...view,
      paymentStatus: 'paid',
    })
    const waiting = filterItems(view.items, 'pending', '')
    expect(waiting).toHaveLength(10 - matched)
    for (const item of waiting) {
      expect(item).toMatchObject({
        supplierName: null,
        supplierSku: null,
        shippingEta: null,
        unitPriceKopecks: null,
        lineTotalKopecks: null,
      })
    }
  },
)

it('исключает ожидающие позиции и пересчитывает сумму по цене и количеству', () => {
  const pending = order.items.filter((item) => item.status === 'pending')
  expect(getScenario({ ...order, items: pending }, 'partial').totalKopecks).toBe(0)
  const first = { ...order.items[0], quantity: 3 }
  expect(getScenario({ ...order, items: [first] }, 'partial').totalKopecks).toBe(611400)
})

it('совмещает статус с поиском по запросу, предложению и артикулу', () => {
  expect(filterItems(order.items, 'all', '  ТРОЙНИК ')).toHaveLength(2)
  expect(filterItems(order.items, 'matched', 'тройник')).toEqual([order.items[4]])
  expect(filterItems(order.items, 'pending', 'тройник')).toEqual([order.items[9]])
  expect(filterItems(order.items, 'all', 'sinikon')).toEqual([order.items[0]])
  expect(filterItems(order.items, 'all', 'demo-009')).toEqual([order.items[8]])
  expect(filterItems(getScenario(order, 'matching').items, 'all', 'demo-009')).toEqual([])
})

it('показывает копейки только для дробных сумм', () => {
  expect(formatMoney(13178600)).toBe('131\u00a0786\u00a0₽')
  expect(formatMoney(105)).toBe('1,05\u00a0₽')
})

it('учитывает подобранную позицию без артикула', () => {
  const item = { ...order.items[0], supplierSku: null }
  const view = getScenario({ ...order, items: [item] }, 'partial')
  expect(view.matched).toBe(1)
  expect(view.totalKopecks).toBe(1630400)
  expect(filterItems(view.items, 'matched', 'sinikon')).toEqual([item])
})
