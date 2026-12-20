export type PaymentStatus = 'unpaid' | 'paid'
export type ItemStatus = 'matched' | 'pending'
export type Scenario = 'received' | 'matching' | 'partial' | 'current'

export const steps = {
  received: 0,
  matching: 1,
  partial: 2,
  current: 2,
} as const satisfies Record<Scenario, number>
