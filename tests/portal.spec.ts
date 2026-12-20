import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'

test('scenarios, filters, search and reload', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.goto('./')
  const scenario = page.getByLabel('Демонстрационные сценарии')
  await expect(scenario).toHaveValue('partial')
  await scenario.selectOption('received')
  await expect(page.getByRole('progressbar')).toHaveAttribute('value', '0')
  await expect(page.getByText('Счёт появится, когда подготовим предложение.')).toBeVisible()
  await expect(page.getByRole('link')).toHaveCount(0)
  await scenario.selectOption('matching')
  await expect(page.getByRole('progressbar')).toHaveAttribute('value', '4')
  await expect(page.getByRole('link')).toHaveCount(0)
  await scenario.selectOption('partial')
  await page.getByRole('button', { name: /Ожидают подбора/ }).click()
  await expect(page.getByRole('button', { name: /Ожидают подбора/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(page.locator('tbody tr')).toHaveCount(1)
  await expect(page.locator('tbody tr')).toContainText('Тройник DN160/110 45°')
  await expect(page.locator('tbody tr')).not.toContainText('₽')
  await page.getByRole('searchbox').fill('несуществующий товар 987654')
  await expect(page.getByText('Нет подходящих позиций.')).toBeVisible()
  await page.getByRole('button', { name: 'Сбросить фильтры' }).click()
  await expect(page.getByRole('searchbox')).toHaveValue('')
  await expect(page.getByRole('searchbox')).toBeFocused()
  await page.getByRole('searchbox').fill('demo-008')
  await expect(page.locator('tbody tr')).toHaveCount(1)
  await expect(page.locator('tbody tr')).toContainText('Труба DN160, 3 м')
  await expect(page.getByRole('status')).toContainText('Найдено позиций')
  await page.reload()
  await expect(scenario).toHaveValue('partial')
  await expect(page.getByRole('searchbox')).toHaveValue('')
  expect(errors).toEqual([])
})

test('buyer dialog supports keyboard and restores focus', async ({ page }) => {
  await page.goto('./')
  const buyer = page.getByRole('button', { name: /Реквизиты/ })
  await buyer.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'Реквизиты покупателя' })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByText('ИНН', { exact: true })).toBeVisible()
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (value: string) => { document.body.dataset.copied = value } },
    })
  })
  await dialog.getByRole('button', { name: 'Скопировать ИНН' }).click()
  await expect(page.locator('body')).toHaveAttribute('data-copied', '0000000000')
  await page.keyboard.press('Tab')
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await expect(buyer).toBeFocused()
})

test('invoice preserves original PDF bytes', async ({ page }) => {
  await page.goto('./')
  const link = page.getByRole('link', { name: 'Скачать счёт PDF' })
  const response = await page.request.get((await link.getAttribute('href'))!)
  expect(response.ok()).toBeTruthy()
  expect(await response.body()).toEqual(await readFile('public/materials/invoice-demo.pdf'))
  const downloadPromise = page.waitForEvent('download')
  await link.click()
  const download = await downloadPromise
  expect(await download.failure()).toBeNull()
  expect(await readFile(await download.path())).toEqual(await readFile('public/materials/invoice-demo.pdf'))
})

for (const width of [360, 390, 768, 1024, 1440, 1920]) {
  test('responsive layout ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('./')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    const pending = page.locator('.pending:visible')
    await expect(pending).toContainText('Стоимость и срок отгрузки уточняются')
    await expect(pending).not.toContainText('₽')
    expect(await page.locator('td:visible').evaluateAll(cells =>
      cells.every(cell => cell.scrollWidth <= cell.clientWidth)
    )).toBe(true)
    await page.screenshot({ path: 'screenshots/' + width + '.png', fullPage: true })
  })
}
