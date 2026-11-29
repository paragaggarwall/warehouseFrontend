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

export interface Shuttle {
  code: string
  status: string
  status_label: string
  battery_percent: number
  updated_at: string
}

export interface DayOccupancy {
  /** Calendar day in the warehouse time zone, as YYYY-MM-DD. */
  date: string
  occupied: number
  free: number
}

export interface Movement {
  type: 'load' | 'unload'
  pallet_id: number
  pallet_number: string
  item_name: string
  location: string
  at: string
  by: string
}

export interface Dashboard {
  generated_at: string
  time_zone: string
  current: { total: number; occupied: number; free: number; total_quantity: number }
  history: DayOccupancy[]
  pallets: Pallet[]
  recent_movements: Movement[]
}

/** What user administration shows (ManagedUserSerializer). */
export interface ManagedUser extends User {
  is_active: boolean
  date_joined: string
}

export type AssignableRole = Exclude<Role, 'admin'>
