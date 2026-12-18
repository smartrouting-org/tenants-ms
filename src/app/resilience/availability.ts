import { PersistenceDeadline } from './contracts'
// Only actual transport/server failures affect the shared server circuit.
const codes = new Set([
  'ECONNREFUSED',
  'ECONNRESET',
  'ETIMEDOUT',
  'EHOSTUNREACH',
  'ENETUNREACH',
  'ENOTFOUND',
  'EPIPE',
  'PROTOCOL_CONNECTION_LOST',
  'ER_SERVER_SHUTDOWN',
  'ER_CON_COUNT_ERROR',
])
export function isServerFailure(error: unknown): boolean {
  if (error instanceof PersistenceDeadline || !error || typeof error !== 'object') return false
  const e = error as { code?: string; driverError?: { code?: string } }
  return codes.has(e.driverError?.code ?? e.code ?? '')
}
export function isAvailabilityFailure(error: unknown): boolean {
  return error instanceof PersistenceDeadline || isServerFailure(error)
}
