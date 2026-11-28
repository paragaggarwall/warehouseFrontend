import { Description, Field, Input, Label, Select } from '@headlessui/react'
import { useState, type FormEvent } from 'react'

import { readApiError, type ApiError } from '../../api/errors'
import type { StorageLocation } from '../../api/types'
import { useAppDispatch } from '../../app/hooks'
import { Alert } from '../../components/Alert'
import { Button } from '../../components/Button'
import { inputClass, labelClass } from '../../components/fieldStyles'
import { Modal } from '../../components/Modal'
import { succeeded } from '../../components/noticesSlice'
import { useLoadPalletMutation } from './mapApi'
import { validateLoad, type LoadErrors, type LoadForm } from './validateLoad'

interface Props {
  initialLocation: string
  locations: StorageLocation[]
  onClose: () => void
}

const TEXT_FIELDS = [
  { name: 'pallet_number', label: 'Pallet number', inputMode: 'text' },
  { name: 'barcode', label: 'Barcode', inputMode: 'text' },
  { name: 'item_name', label: 'Item or product name', inputMode: 'text' },
  { name: 'quantity', label: 'Quantity', inputMode: 'numeric' },
] as const

const errorClass = 'mt-1 text-sm text-full'

export function LoadDialog({ initialLocation, locations, onClose }: Props) {
  const dispatch = useAppDispatch()
  const [loadPallet, { isLoading }] = useLoadPalletMutation()
  const [form, setForm] = useState<LoadForm>({
    pallet_number: '',
    barcode: '',
    item_name: '',
    quantity: '',
    location: initialLocation,
  })
  const [errors, setErrors] = useState<LoadErrors>({})
  const [failure, setFailure] = useState<ApiError | null>(null)

  function change(name: keyof LoadForm, value: string) {
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setFailure(null)
    const problems = validateLoad(form)
    setErrors(problems)
    if (Object.keys(problems).length) return

    const result = await loadPallet({ ...form, quantity: Number(form.quantity) })
    if (result.error) {
      // The dialog stays open with everything the user typed.
      const apiError = readApiError(result.error)
      setErrors(apiError.fields)
      setFailure(apiError)
      return
    }
    const pallet = result.data
    dispatch(succeeded(`Loaded pallet ${pallet.pallet_number} into ${pallet.location}.`))
    onClose()
  }

  // The map keeps polling, so the choices can change while the dialog is open.
  // The chosen location stays listed even if someone else has just filled it.
  const choices = locations.filter(
    (location) => !location.pallet || location.code === form.location,
  )
  const taken = locations.some((location) => location.code === form.location && location.pallet)
  const locationError =
    errors.location ??
    (taken && !isLoading ? `${form.location} is now occupied. Choose another location.` : undefined)

  return (
    // Closing is ignored while saving, so the result is never missed.
    <Modal title="Load pallet" onClose={isLoading ? () => {} : onClose}>
      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        {failure && (
          <Alert tone="error">
            {failure.outcomeUnknown
              ? `${failure.message} The pallet may or may not have been loaded. Check the map before trying again.`
              : `Pallet not loaded. ${failure.message}`}
          </Alert>
        )}

        {TEXT_FIELDS.map(({ name, label, inputMode }) => (
          <Field key={name}>
            <Label className={labelClass}>{label}</Label>
            <Input
              name={name}
              className={inputClass}
              value={form[name]}
              onChange={(event) => change(name, event.target.value)}
              inputMode={inputMode}
              invalid={Boolean(errors[name])}
              autoComplete="off"
              autoCapitalize={name === 'item_name' ? 'sentences' : 'none'}
              spellCheck={name === 'item_name'}
              data-autofocus={name === 'pallet_number' ? true : undefined}
            />
            {errors[name] && <Description className={errorClass}>{errors[name]}</Description>}
          </Field>
        ))}

        <Field>
          <Label className={labelClass}>Destination</Label>
          <Select
            name="location"
            className={inputClass}
            value={form.location}
            onChange={(event) => change('location', event.target.value)}
            invalid={Boolean(locationError)}
          >
            <option value="">Choose a free location</option>
            {choices.map((location) => (
              <option key={location.code} value={location.code}>
                {location.pallet ? `${location.code} (occupied)` : location.code}
              </option>
            ))}
          </Select>
          {locationError && <Description className={errorClass}>{locationError}</Description>}
        </Field>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Loading pallet…' : 'Load pallet'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
