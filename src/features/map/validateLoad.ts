import type { LoadPalletInput } from '../../api/types'

export type LoadForm = Record<keyof LoadPalletInput, string>
export type LoadErrors = Partial<Record<keyof LoadPalletInput, string>>

// Quick feedback only. The API applies the same rules and has the final say
// (LoadPalletSerializer in warehouse/serializers.py).
export function validateLoad(form: LoadForm): LoadErrors {
  const errors: LoadErrors = {}
  const quantity = form.quantity.trim()

  if (!/^[A-Za-z0-9_-]{1,32}$/.test(form.pallet_number.trim())) {
    errors.pallet_number = "Enter 1-32 letters, digits, '-' or '_'."
  }
  if (!/^\S{4,64}$/.test(form.barcode.trim())) {
    errors.barcode = 'Enter 4-64 characters without spaces.'
  }
  const itemName = form.item_name.trim()
  if (!itemName || itemName.length > 120) {
    errors.item_name = 'Enter a name of up to 120 characters.'
  }
  if (!/^\d+$/.test(quantity) || Number(quantity) < 1 || Number(quantity) > 100_000) {
    errors.quantity = 'Enter a whole number from 1 to 100,000.'
  }
  if (!form.location) {
    errors.location = 'Choose a destination.'
  }
  return errors
}
