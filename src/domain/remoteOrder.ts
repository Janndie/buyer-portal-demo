import type { Order } from './types'
import { calculateTotal } from './pricing'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
function integer(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}
function requiredStrings(record: Record<string, unknown>, keys: string[]) {
  return keys.every(key => typeof record[key] === 'string' && record[key].length > 0)
}
export function parseRemoteOrder(value: unknown): Order {
  if (
    !isRecord(value) || value.number !== '853933' || value.currency !== 'RUB' ||
    !['paid','unpaid'].includes(String(value.paymentStatus)) ||
    !isRecord(value.payer) || value.payer.isFictional !== true ||
    !requiredStrings(value.payer, ['name','inn','kpp','address','email','note']) ||
    typeof value.processingNote !== 'string' || !Array.isArray(value.items) ||
    !integer(value.totalCount) || !integer(value.processedCount) || !integer(value.totalKopecks)
  ) throw new Error('Некорректная структура заявки')
  if (value.invoice !== null && (!isRecord(value.invoice) ||
    value.invoice.isTraining !== true || value.invoice.number !== 'DEMO-853933' ||
    value.invoice.filename !== 'invoice-demo.pdf' || value.invoice.url !== '/materials/invoice-demo.pdf' ||
    typeof value.invoice.note !== 'string')) throw new Error('Некорректный счёт')
  const ids = new Set<number>()
  for (const item of value.items) {
    if (!isRecord(item) || !integer(item.id) || item.id === 0 || ids.has(item.id) ||
      !integer(item.quantity) || item.quantity === 0 || !requiredStrings(item,['clientName','unit']))
      throw new Error('Некорректная товарная позиция')
    ids.add(item.id)
    if (item.status === 'matched') {
      if (!requiredStrings(item,['supplierName']) || !integer(item.unitPriceKopecks) ||
        !integer(item.lineTotalKopecks) || item.lineTotalKopecks !== item.quantity * item.unitPriceKopecks ||
        (item.supplierSku !== null && typeof item.supplierSku !== 'string') ||
        (item.shippingEta !== null && typeof item.shippingEta !== 'string'))
        throw new Error('Некорректное предложение')
    } else if (item.status !== 'pending' ||
      ['supplierName','supplierSku','unitPriceKopecks','lineTotalKopecks','shippingEta'].some(k=>item[k]!==null))
      throw new Error('Некорректная ожидающая позиция')
  }
  const order = value as unknown as Order
  if (order.items.length !== order.totalCount || order.items.filter(item=>item.status==='matched').length !== order.processedCount ||
    calculateTotal(order.items) !== order.totalKopecks) throw new Error('Неверные итоговые данные заявки')
  return order
}
