import type { ManagedUser, User } from '../src/api/types'
import { api, unload } from './support/api'
import { expect, test, uniqueId } from './support/fixtures'
import {
  cell,
  expectCell,
  fillSecret,
  heading,
  navLinks,
  notice,
  signIn,
  submitLogin,
} from './support/ui'

test('auditor is read-only, in the screens and in the API', async ({
  openSession,
  stock,
  tokenFor,
}) => {
  const [occupied, free] = await stock.freeLocations(2)
  const pallet = await stock.load(stock.newPallet(occupied))
  const page = await openSession('auditor')
  await page.goto('/')
  await expectCell(page, occupied, 'occupied')

  await test.step('no stock actions are offered', async () => {
    await expect(page.getByRole('button', { name: 'Load pallet' })).toHaveCount(0)

    await cell(page, occupied).click()
    const details = page.getByRole('dialog')
    await expect(details).toContainText(pallet.pallet_number)
    await expect(details.getByRole('button', { name: 'Unload' })).toHaveCount(0)
    await details.getByRole('button', { name: 'Close' }).click()

    await cell(page, free).click()
    await expect(details).toContainText('This location is free.')
    await expect(details.getByRole('button', { name: 'Load pallet here' })).toHaveCount(0)
    await details.getByRole('button', { name: 'Close' }).click()
  })

  await test.step('user administration is closed', async () => {
    await expect(navLinks(page)).toHaveText(['Map', 'Shuttle', 'Dashboard'])
    await page.goto('/users')
    await expect(heading(page, 'No access')).toBeVisible()
  })

  await test.step('the API refuses the same actions', async () => {
    const token = await tokenFor('auditor')
    const load = await api('/api/pallets/', {
      token,
      method: 'POST',
      body: stock.newPallet(free),
    })
    expect(load.status).toBe(403)
    expect((await unload(token, pallet.id)).status).toBe(403)
    expect((await api('/api/users/', { token })).status).toBe(403)
    expect((await stock.palletAt(occupied))?.id).toBe(pallet.id)
    expect(await stock.palletAt(free)).toBeNull()
  })

  await test.step('technician has no dashboard, and a visitor has nothing', async () => {
    const technician = await openSession('technician')
    await technician.goto('/dashboard')
    await expect(heading(technician, 'No access')).toBeVisible()
    const token = await tokenFor('technician')
    expect((await api('/api/dashboard/', { token })).status).toBe(403)
    expect((await api('/api/map/')).status).toBe(401)
  })
})

test('admin creates a user, changes role and password, then removes access', async ({
  openSession,
  tokenFor,
}) => {
  const username = `e2e-${uniqueId()}`
  const firstPassword = `first-${uniqueId()}${uniqueId()}`
  const secondPassword = `second-${uniqueId()}${uniqueId()}`
  const adminToken = await tokenFor('admin')
  const admin = await openSession('admin')
  const user = await openSession()
  const row = admin
    .getByRole('table', { name: 'Users' })
    .getByRole('row')
    .filter({ hasText: username })
  const dialog = admin.getByRole('dialog')
  const storedToken = () => user.evaluate(() => localStorage.getItem('warehouse.token'))
  const me = (token: string | null) => api<User>('/api/auth/me/', { token: token! })

  try {
    await test.step('create a technician', async () => {
      await admin.goto('/users')
      await admin.getByRole('button', { name: 'Create user', exact: true }).click()
      await dialog.getByLabel('Username').fill(username)
      await fillSecret(dialog.getByLabel('New password'), firstPassword)
      await dialog.getByLabel('Role').selectOption('technician')
      await dialog.getByRole('button', { name: 'Create user' }).click()
      await expect(notice(admin, `Created user ${username}.`)).toBeVisible()
      await expect(row).toContainText('Technician')
    })

    await test.step('the new user signs in', async () => {
      await signIn(user, { username, password: firstPassword })
      await expect(navLinks(user)).toHaveText(['Map', 'Shuttle'])
    })
    const firstToken = await storedToken()

    await test.step('change the role to auditor', async () => {
      await row.getByRole('button', { name: `Change role for ${username}` }).click()
      await dialog.getByLabel('Role').selectOption('auditor')
      await dialog.getByRole('button', { name: 'Change role' }).click()
      await expect(notice(admin, `${username} is now Auditor.`)).toBeVisible()
      expect((await me(firstToken)).body.role).toBe('auditor')
      await user.reload()
      await expect(navLinks(user)).toHaveText(['Map', 'Shuttle', 'Dashboard'])
    })

    await test.step('a new password ends the open session', async () => {
      await row.getByRole('button', { name: `Set password for ${username}` }).click()
      await fillSecret(dialog.getByLabel('New password'), secondPassword)
      await dialog.getByRole('button', { name: 'Set password' }).click()
      await expect(notice(admin, `Password set for ${username}.`)).toBeVisible()

      await expect(user).toHaveURL(/\/login$/)
      await expect(user.getByRole('alert')).toContainText('Your session ended.')
      expect((await me(firstToken)).status).toBe(401)

      await submitLogin(user, { username, password: firstPassword })
      await expect(user.getByRole('alert')).toContainText('Invalid username or password.')
      await submitLogin(user, { username, password: secondPassword })
      await expect(heading(user, 'Warehouse map')).toBeVisible()
    })
    const secondToken = await storedToken()

    await test.step('removing access signs the user out for good', async () => {
      await row.getByRole('button', { name: `Remove access for ${username}` }).click()
      await dialog.getByRole('button', { name: 'Remove access' }).click()
      await expect(notice(admin, `Removed access for ${username}.`)).toBeVisible()
      await expect(row).toContainText('Removed')
      await expect(row.getByRole('button')).toHaveCount(0)

      await expect(user).toHaveURL(/\/login$/)
      expect((await me(secondToken)).status).toBe(401)
      await submitLogin(user, { username, password: secondPassword })
      await expect(user.getByRole('alert')).toContainText('Invalid username or password.')
    })
  } finally {
    // If a step failed, do not leave a working test account behind.
    const users = (await api<ManagedUser[]>('/api/users/', { token: adminToken })).body
    const leftover = users.find((item) => item.username === username && item.is_active)
    if (leftover) {
      await api(`/api/users/${leftover.id}/deactivate/`, { token: adminToken, method: 'POST' })
    }
  }
})
