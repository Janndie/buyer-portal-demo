import type { Order } from './types'

export async function loadOrder(): Promise<Order> {
  const response = await fetch(`${import.meta.env.BASE_URL}materials/order.json`)
  if (!response.ok) throw new Error(`Не удалось загрузить заказ (${response.status})`)
  const order: Order = await response.json()
  if (!Array.isArray(order?.items) || !order.payer || !order.invoice) {
    throw new Error('Неполные данные заказа')
  }
  return order
}
