// Mirrors the API's response shapes (warehouse/serializers.py, accounts/serializers.py).

export type Role = 'admin' | 'auditor' | 'technician'

export interface User {
  id: number
  username: string
  role: Role
}

export interface LoginResponse {
  token: string
  expiry: string
  user: User
}

export interface Pallet {
  id: number
  pallet_number: string
  barcode: string
  item_name: string
  quantity: number
  location: string
  loaded_at: string
  loaded_by: string
  unloaded_at: string | null
  unloaded_by: string | null
}

export interface StorageLocation {
  code: string
  column: string
  row: number
  pallet: Pallet | null
}

export interface WarehouseMap {
  columns: string[]
  rows: number[]
  transfer_point: string
  locations: StorageLocation[]
}

export interface LoadPalletInput {
  pallet_number: string
  barcode: string
  item_name: string
  quantity: number
  location: string
}
