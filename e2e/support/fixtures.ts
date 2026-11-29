import { randomBytes } from 'node:crypto'

import { test as base, type BrowserContext, type Page } from '@playwright/test'

import type { LoadPalletInput, Pallet, Role } from '../../src/api/types'
import { api, getMap, logIn, unload } from './api'
import { account } from './env'

export const uniqueId = () => randomBytes(4).toString('hex').toUpperCase()

/** Pallets belonging to one test. Whatever it loads is unloaded afterwards. */
export interface Stock {
  /** Storage locations that are free right now. */
  freeLocations(count: number): Promise<string[]>
  /** Details for a new pallet with a number and barcode no other test uses. */
  newPallet(location: string): LoadPalletInput
  /** Loads a pallet through the API, as the technician. */
  load(pallet: LoadPalletInput): Promise<Pallet>
  palletAt(location: string): Promise<Pallet | null>
}

interface TestFixtures {
  stock: Stock
  /** A separate browser session: signed in as the role, or signed out without one. */
  openSession: (role?: Role) => Promise<Page>
}

interface WorkerFixtures {
  /** An API token for a demo account, logged in once and reused. */
  tokenFor: (role: Role) => Promise<string>
}

export const test = base.extend<TestFixtures, WorkerFixtures>({
  tokenFor: [
    // Playwright requires the object pattern even when no fixture is used.
    async ({}, use) => {
      const tokens = new Map<Role, string>()
      await use(async (role) => {
        const token = tokens.get(role) ?? (await logIn(account(role)))
        tokens.set(role, token)
        return token
      })
      for (const token of tokens.values()) {
        await api('/api/auth/logout/', { token, method: 'POST' })
      }
    },
    { scope: 'worker' },
  ],

  openSession: async ({ browser, baseURL, tokenFor }, use) => {
    const contexts: BrowserContext[] = []
    await use(async (role) => {
      // Placing the token in localStorage skips the login form, which has its own test.
      const origins = role
        ? [
            {
              origin: new URL(baseURL!).origin,
              localStorage: [{ name: 'warehouse.token', value: await tokenFor(role) }],
            },
          ]
        : []
      const context = await browser.newContext({
        baseURL,
        storageState: { cookies: [], origins },
      })
      contexts.push(context)
      return context.newPage()
    })
    await Promise.all(contexts.map((context) => context.close()))
  },

  stock: async ({ tokenFor }, use) => {
    const token = await tokenFor('technician')
    const prefix = `E2E-${uniqueId()}`
    let count = 0
    const locations = async () => (await getMap(token)).locations

    await use({
      async freeLocations(wanted) {
        const free = (await locations()).filter((location) => !location.pallet)
        if (free.length < wanted) {
          throw new Error(`This test needs ${wanted} free locations; ${free.length} are free.`)
        }
        return free.slice(0, wanted).map((location) => location.code)
      },
      newPallet(location) {
        count += 1
        return {
          pallet_number: `${prefix}-${count}`,
          barcode: `${prefix}-BC-${count}`,
          item_name: 'Test widgets',
          quantity: 12,
          location,
        }
      },
      async load(pallet) {
        const { status, body } = await api<Pallet>('/api/pallets/', {
          token,
          method: 'POST',
          body: pallet,
        })
        if (status !== 201) throw new Error(`Loading test data returned HTTP ${status}`)
        return body
      },
      async palletAt(code) {
        return (await locations()).find((location) => location.code === code)?.pallet ?? null
      },
    })

    // Runs even when the test failed, so one failure does not fill up the warehouse.
    for (const { pallet } of await locations()) {
      if (pallet?.pallet_number.startsWith(prefix)) await unload(token, pallet.id)
    }
  },
})

export { expect } from '@playwright/test'
