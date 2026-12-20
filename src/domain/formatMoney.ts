const rubles = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB' })
const wholeRubles = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
})

export function formatMoney(kopecks: number): string {
  return (kopecks % 100 === 0 ? wholeRubles : rubles).format(kopecks / 100)
}
