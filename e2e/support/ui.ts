import { expect, type Locator, type Page } from '@playwright/test'

import type { LoadPalletInput } from '../../src/api/types'
import type { Credentials } from './env'

export const cell = (page: Page, code: string) => page.getByTestId(`cell-${code}`)

export async function expectCell(
  page: Page,
  code: string,
  state: 'free' | 'occupied',
  timeout?: number,
) {
  await expect(cell(page, code)).toHaveAttribute('data-state', state, { timeout })
}

/** A success message shown by the app. */
export const notice = (page: Page, text: string) =>
  page.getByRole('status').filter({ hasText: text })

export const heading = (page: Page, name: string) =>
  page.getByRole('heading', { level: 1, name, exact: true })

export const navLinks = (page: Page) =>
  page.getByRole('navigation', { name: 'Main' }).getByRole('link')

/** Fills a password without letting Playwright print it if the action fails. */
export async function fillSecret(field: Locator, value: string) {
  try {
    await field.fill(value)
  } catch {
    throw new Error('Could not fill a password field.')
  }
}

export async function submitLogin(page: Page, { username, password }: Credentials) {
  await page.getByLabel('Username').fill(username)
  await fillSecret(page.getByLabel('Password'), password)
  await page.getByRole('button', { name: 'Sign in' }).click()
}

export async function signIn(page: Page, credentials: Credentials) {
  await page.goto('/login')
  await submitLogin(page, credentials)
  await expect(heading(page, 'Warehouse map')).toBeVisible()
}

export const openLoadDialog = async (page: Page) => {
  await page.getByRole('button', { name: 'Load pallet', exact: true }).click()
  return page.getByRole('dialog', { name: 'Load pallet' })
}

export async function fillLoadForm(dialog: Locator, pallet: LoadPalletInput) {
  await dialog.getByLabel('Pallet number').fill(pallet.pallet_number)
  await dialog.getByLabel('Barcode').fill(pallet.barcode)
  await dialog.getByLabel('Item or product name').fill(pallet.item_name)
  await dialog.getByLabel('Quantity').fill(String(pallet.quantity))
  await dialog.getByLabel('Destination').selectOption(pallet.location)
}

export async function loadThroughUi(page: Page, pallet: LoadPalletInput) {
  const dialog = await openLoadDialog(page)
  await fillLoadForm(dialog, pallet)
  await dialog.getByRole('button', { name: 'Load pallet' }).click()
  await expect(
    notice(page, `Loaded pallet ${pallet.pallet_number} into ${pallet.location}.`),
  ).toBeVisible()
  await expect(dialog).toBeHidden()
}

export async function unloadThroughUi(page: Page, pallet: LoadPalletInput) {
  await cell(page, pallet.location).click()
  await page
    .getByRole('dialog', { name: `Location ${pallet.location}` })
    .getByRole('button', { name: 'Unload' })
    .click()
  await page
    .getByRole('dialog', { name: 'Unload pallet' })
    .getByRole('button', { name: 'Unload pallet' })
    .click()
  await expect(
    notice(page, `Unloaded pallet ${pallet.pallet_number} from ${pallet.location}.`),
  ).toBeVisible()
}
