import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import type { Order } from '../src/domain'

const original: Order = JSON.parse(await readFile('public/materials/order.json','utf8'))
const endpoint = '**/rest/v1/rpc/get_demo_order'
const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'POST, OPTIONS' }

test('shows actual Supabase data and refreshes without losing the demo scenarios', async ({ page }) => {
  let snapshot = original
  await page.route(endpoint, async route => {
    await route.fulfill({ status: 200, json: snapshot, headers: cors })
  })
  await page.goto('./')
  await expect(page.getByText('Данные из Supabase', { exact: true })).toBeVisible()
  await expect(page.getByLabel('Демонстрационные сценарии')).toHaveValue('current')
  snapshot = { ...original, paymentStatus: 'paid' }
  await page.getByRole('button', { name: 'Обновить данные заявки' }).click()
  await expect(page.getByText('Оплачено', { exact: true })).toBeVisible()
  await page.getByLabel('Демонстрационные сценарии').selectOption('received')
  await expect(page.getByRole('progressbar')).toHaveAttribute('value','0')
  await expect(page.getByRole('link')).toHaveCount(0)
  await page.getByLabel('Демонстрационные сценарии').selectOption('current')
  await expect(page.getByRole('progressbar')).toHaveAttribute('value','9')
  await expect(page.getByText('Оплачено', { exact: true })).toBeVisible()
})
test('keeps the original order accessible when Supabase fails', async ({ page }) => {
  await page.route(endpoint, route => route.fulfill({ status: 503, json: { message: 'Unavailable' }, headers: cors }))
  await page.goto('./')
  await expect(page.getByText('База недоступна · учебная копия')).toBeVisible()
  await expect(page.getByRole('progressbar')).toHaveAttribute('value','9')
  await expect(page.getByRole('link',{name:'Скачать счёт PDF'})).toBeVisible()
})
