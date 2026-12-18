import type { DataSource, QueryRunner } from 'typeorm'
import { PersistenceConflict, PersistenceOverloaded } from './contracts'
import { throwIfAborted } from './lifecycle'

interface MysqlSession {
  destroy(): void
  stream?: { destroy(): void }
}
export function destroyMysqlSession(client: MysqlSession): void {
  // mysql2.destroy() removes the session from its pool but currently uses stream.end().
  // Explicitly destroy the transport as well; a graceful FIN can wait on a black hole.
  try {
    client.destroy()
  } finally {
    client.stream?.destroy()
  }
}
export function translateMysqlError(error: unknown): unknown {
  const e = error as { code?: string; driverError?: { code?: string }; message?: string }
  const code = e?.driverError?.code ?? e?.code
  if (code === 'ER_DUP_ENTRY') return new PersistenceConflict(error)
  if (code === 'POOL_CONNLIMIT' || e?.message === 'No connections available.') return new PersistenceOverloaded('Pool ocupado', error)
  return error
}
// A QueryRunner owns exactly one physical mysql2 session. Cancelling it never kills
// another operation's connection. A write interrupted here can have an unknown outcome.
export async function mysqlSession<T>(source: DataSource, signal: AbortSignal, action: (runner: QueryRunner) => Promise<T>): Promise<T> {
  throwIfAborted(signal)
  const runner = source.createQueryRunner()
  let client: MysqlSession | undefined
  let releasing = false
  const release = () => {
    if (releasing) return
    releasing = true
    void runner.release().catch(() => undefined)
  }
  let rejectAbort: (reason: unknown) => void = () => undefined
  const cancel = () => {
    // Release is not cancellation: destroy the socket before settling the operation.
    try {
      if (client) destroyMysqlSession(client)
    } finally {
      rejectAbort(signal.reason)
    }
  }
  const aborted = new Promise<never>((_, reject) => {
    rejectAbort = reject
  })
  signal.addEventListener('abort', cancel, { once: true })
  const work = (async () => {
    client = (await runner.connect()) as MysqlSession
    if (signal.aborted) {
      destroyMysqlSession(client)
      throw signal.reason
    }
    try {
      return await action(runner)
    } catch (error) {
      throw signal.aborted ? signal.reason : translateMysqlError(error)
    }
  })()
  try {
    return await Promise.race([work, aborted])
  } finally {
    signal.removeEventListener('abort', cancel)
    // If acquisition is still pending, its continuation destroys the late session.
    // Observe both paths without making a stuck release block the request.
    void work.finally(release).catch(() => undefined)
    if (client) release()
  }
}
