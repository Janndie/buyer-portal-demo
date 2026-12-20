import type { PaymentStatus } from './statuses'

interface RequestedItem {
  id: number
  clientName: string
  quantity: number
  unit: string
}

interface Offer {
  supplierName: string
  supplierSku?: string | null
  unitPriceKopecks: number
  lineTotalKopecks: number
  shippingEta: string | null
}

export type Item = RequestedItem &
  (({ status: 'matched' } & Offer) | ({ status: 'pending' } & { [K in keyof Offer]: null }))

export interface Order {
  number: string
  paymentStatus: PaymentStatus
  processedCount: number
  totalCount: number
  currency: 'RUB'
  totalKopecks: number
  payer: {
    name: string
    inn: string
    kpp: string
    address: string
    email: string
    isFictional: boolean
    note: string
  }
  invoice: {
    number: string
    filename: string
    url: string
    isTraining: boolean
    note: string
  } | null
  items: Item[]
  processingNote: string
}
