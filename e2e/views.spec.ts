import type { Shuttle } from '../src/api/types'
import { api, getDashboard, getMap } from './support/api'
import { account, ROLES } from './support/env'
import { expect, test } from './support/fixtures'
import {
  cell,
  expectCell,
  loadThroughUi,
  openLoadDialog,
  signIn,
  unloadThroughUi,
} from './support/ui'

test('every role sees the shuttle values stored by the API', async ({
  openSession,
  tokenFor,
}) => {
  for (const role of ROLES) {
    await test.step(role, async () => {
      const token = await tokenFor(role)
      const { status, body } = await api<Shuttle>('/api/shuttle/', { token })
      expect(status).toBe(200)

      const page = await openSession(role)
      await page.goto('/shuttle')
      await expect(page.getByText(body.code, { exact: true })).toBeVisible()
      await expect(page.getByText(body.status_label, { exact: true })).toBeVisible()
      await expect(page.getByText(`${body.battery_percent}%`, { exact: true })).toBeVisible()
      await expect(page.getByRole('meter')).toHaveAttribute(
        'aria-valuenow',
        String(body.battery_percent),
      )
    })
  }
})

/** The seven calendar days ending on the given YYYY-MM-DD date. */
function weekEnding(lastDay: string) {
  const end = Date.parse(`${lastDay}T00:00:00Z`)
  return [6, 5, 4, 3, 2, 1, 0].map((daysAgo) =>
    new Date(end - daysAgo * 86_400_000).toISOString().slice(0, 10),
  )
}

test('dashboard matches the map, covers seven days and updates live', async ({
  openSession,
  stock,
  tokenFor,
}) => {
  const token = await tokenFor('auditor')
  const [destination] = await stock.freeLocations(1)
  const before = await getDashboard(token)
  const { locations } = await getMap(token)
  const occupied = locations.filter((location) => location.pallet).length

  const page = await openSession('auditor')
  await page.goto('/dashboard')
  const stat = (name: string) => page.getByTestId(`stat-${name}`).locator('dd').first()
  const dayCells = (date: string) =>
    page.getByRole('table', { name: 'Occupancy by day' }).locator(`tr[data-date="${date}"] td`)

  await test.step('current counts agree with the map', async () => {
    expect(before.current).toMatchObject({ total: 24, occupied, free: 24 - occupied })
    await expect(stat('occupied')).toHaveText(String(occupied))
    await expect(stat('free')).toHaveText(String(24 - occupied))
  })

  await test.step('history is the last seven warehouse days', async () => {
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(
      new Date(before.generated_at),
    )
    expect(before.history.map((day) => day.date)).toEqual(weekEnding(today))
    expect(before.history.at(-1)).toMatchObject({ occupied, free: 24 - occupied })

    await page.getByText('View values as a table').click()
    for (const day of before.history) {
      expect(day.occupied + day.free).toBe(24)
      await expect(dayCells(day.date)).toHaveText([String(day.occupied), String(day.free)])
    }
  })

  await test.step('a new pallet changes today only', async () => {
    const pallet = await stock.load(stock.newPallet(destination))

    await expect(stat('occupied')).toHaveText(String(occupied + 1), { timeout: 5_000 })
    await expect(stat('free')).toHaveText(String(23 - occupied))
    await expect(page.getByRole('table', { name: 'Pallets in stock' })).toContainText(
      pallet.pallet_number,
    )
    const today = before.history.at(-1)!
    await expect(dayCells(today.date)).toHaveText([String(occupied + 1), String(23 - occupied)])
    for (const day of before.history.slice(0, -1)) {
      await expect(dayCells(day.date)).toHaveText([String(day.occupied), String(day.free)])
    }
  })
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true })

  test('technician can sign in, read the map, load and unload', async ({ page, stock }) => {
    const [destination] = await stock.freeLocations(1)
    const pallet = stock.newPallet(destination)
    const fitsWidth = () =>
      page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)

    await signIn(page, account('technician'))
    await expect(cell(page, destination)).toBeVisible()

    await test.step('the whole grid fits the screen', async () => {
      const cells = page.locator('[data-testid^="cell-"]')
      await expect(cells).toHaveCount(25)
      for (const item of await cells.all()) {
        const box = (await item.boundingBox())!
        expect(box.x).toBeGreaterThanOrEqual(0)
        expect(box.x + box.width).toBeLessThanOrEqual(375)
      }
      expect(await fitsWidth()).toBe(true)
    })

    await test.step('the load dialog is usable', async () => {
      const dialog = await openLoadDialog(page)
      await expect(dialog.getByRole('button', { name: 'Load pallet' })).toBeInViewport()
      expect(await fitsWidth()).toBe(true)
      await dialog.getByRole('button', { name: 'Cancel' }).click()
    })

    await loadThroughUi(page, pallet)
    await expectCell(page, destination, 'occupied')
    await unloadThroughUi(page, pallet)
    await expectCell(page, destination, 'free')
  })
})
