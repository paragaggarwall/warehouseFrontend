import { api, unload } from './support/api'
import { account } from './support/env'
import { expect, test } from './support/fixtures'
import {
  cell,
  expectCell,
  fillLoadForm,
  loadThroughUi,
  openLoadDialog,
  signIn,
  unloadThroughUi,
} from './support/ui'

test('technician signs in, loads a pallet, inspects it and unloads it', async ({
  page,
  stock,
}) => {
  const technician = account('technician')
  const [destination] = await stock.freeLocations(1)
  const pallet = stock.newPallet(destination)

  await signIn(page, technician)

  await test.step('load', async () => {
    await expectCell(page, destination, 'free')
    await loadThroughUi(page, pallet)
    await expectCell(page, destination, 'occupied')
    expect(await stock.palletAt(destination)).toMatchObject({
      ...pallet,
      loaded_by: technician.username,
    })
  })

  await test.step('inspect', async () => {
    await cell(page, destination).click()
    const details = page.getByRole('dialog', { name: `Location ${destination}` })
    for (const value of [pallet.pallet_number, pallet.barcode, pallet.item_name, '12']) {
      await expect(details).toContainText(value)
    }
    await details.getByRole('button', { name: 'Close' }).click()
  })

  await test.step('unload', async () => {
    await unloadThroughUi(page, pallet)
    await expectCell(page, destination, 'free')
    expect(await stock.palletAt(destination)).toBeNull()
  })

  await test.step('sign out revokes the token', async () => {
    const token = await page.evaluate(() => localStorage.getItem('warehouse.token'))
    await page.getByRole('button', { name: 'Sign out' }).click()
    await expect(page).toHaveURL(/\/login$/)
    expect((await api('/api/auth/me/', { token: token! })).status).toBe(401)
  })
})

test('conflicting loads and repeated unloads are rejected and change nothing', async ({
  openSession,
  stock,
  tokenFor,
}) => {
  const [taken, spare, contested] = await stock.freeLocations(3)
  const existing = await stock.load(stock.newPallet(taken))
  const page = await openSession('technician')
  await page.goto('/')
  const dialog = await openLoadDialog(page)
  const submit = () => dialog.getByRole('button', { name: 'Load pallet' }).click()

  await test.step('number and barcode already in stock', async () => {
    await fillLoadForm(dialog, {
      ...stock.newPallet(spare),
      pallet_number: existing.pallet_number,
      barcode: existing.barcode,
    })
    await submit()

    await expect(dialog.getByText('A pallet with this number is already in stock.')).toBeVisible()
    await expect(dialog.getByText('A pallet with this barcode is already in stock.')).toBeVisible()
    await expect(dialog.getByLabel('Pallet number')).toHaveValue(existing.pallet_number)
    await expect(dialog.getByLabel('Destination')).toHaveValue(spare)
    expect(await stock.palletAt(spare)).toBeNull()
  })

  const theirs = await test.step('someone else fills the chosen location first', async () => {
    const mine = stock.newPallet(contested)
    await fillLoadForm(dialog, mine)
    const other = await stock.load(stock.newPallet(contested))
    await submit()

    await expect(dialog.getByText(`${contested} is already occupied.`)).toBeVisible()
    await expect(dialog.getByLabel('Pallet number')).toHaveValue(mine.pallet_number)
    await expect(dialog.getByLabel('Destination')).toHaveValue(contested)
    expect((await stock.palletAt(contested))?.id).toBe(other.id)
    return other
  })

  await test.step('the same pallet cannot be unloaded twice', async () => {
    const token = await tokenFor('technician')
    expect((await unload(token, theirs.id)).status).toBe(200)
    expect((await unload(token, theirs.id)).status).toBe(409)
  })
})

test('another session sees a load and an unload within five seconds', async ({
  openSession,
  stock,
}) => {
  const [destination] = await stock.freeLocations(1)
  const pallet = stock.newPallet(destination)
  const watcher = await openSession('auditor')
  const operator = await openSession('technician')
  await watcher.goto('/')
  await operator.goto('/')
  await expectCell(watcher, destination, 'free')
  // This marker would disappear if the watching page were reloaded.
  await watcher.evaluate(() => Object.assign(window, { notReloaded: true }))

  // The five seconds start once the server has confirmed the operator's change.
  await loadThroughUi(operator, pallet)
  await expectCell(watcher, destination, 'occupied', 5_000)

  await unloadThroughUi(operator, pallet)
  await expectCell(watcher, destination, 'free', 5_000)

  expect(await watcher.evaluate(() => 'notReloaded' in window)).toBe(true)
})
