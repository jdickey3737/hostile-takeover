import { treasuryReport } from '../core/report.mts'
import { createHash } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { apply, openRound, preview } from '../core/round.mts'
import type { Opening, Command, Round } from '../core/round.mts'

// Local single-round journal. An accepted row is both the input and its receipt.
// Rebuild on every command so two local handles cannot accept competing revisions.
export function digest(value: unknown) {
  const data = JSON.stringify(value, (_, item) =>
    item && typeof item === 'object' && !Array.isArray(item)
      ? Object.fromEntries(Object.keys(item).sort().map(k => [k,item[k]]))
      : item)
  return createHash('sha256').update(data).digest('hex')
}
const format = 'foundation-1'

export function session(path: string, opening: Opening) {
  const initial = openRound(opening,digest)
  const db = new DatabaseSync(path)
  function write<T>(fn: () => T) {
    db.exec('BEGIN IMMEDIATE')
    try {
      const result = fn()
      db.exec('COMMIT')
      return result
    } catch (err) {
      db.exec('ROLLBACK')
      throw err
    }
  }
  function replay(): Round {
    let state = initial
    for (const row of db.prepare('SELECT * FROM journal ORDER BY sequence').iterate()) {
      const command = JSON.parse(String(row.command)) as Command
      state = apply(state, command, digest)
      const receipt = JSON.parse(String(row.receipt))
      if (digest({request:row.request, command, state, receipt}) !== row.checksum)
        throw new Error('Replay diverged at command ' + row.sequence)
    }
    return state
  }
  try {
    db.exec('PRAGMA synchronous=FULL')
    write(() => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS scenario (
          id INTEGER PRIMARY KEY CHECK(id=1), format TEXT NOT NULL, snapshot TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS journal (
          sequence INTEGER PRIMARY KEY, request TEXT UNIQUE NOT NULL, command TEXT NOT NULL,
          checksum TEXT NOT NULL, receipt TEXT NOT NULL
        );
      `)
      db.prepare('INSERT OR IGNORE INTO scenario VALUES (1,?,?)').run(format,JSON.stringify(initial.opening))
      const saved = db.prepare('SELECT * FROM scenario WHERE id=1').get()
      if (!saved || saved.format !== format || digest(JSON.parse(String(saved.snapshot))) !== initial.openingHash)
        throw new Error('Incompatible scenario or rules')
      replay()
    })
  } catch (err) {
    db.close()
    throw err
  }
  return {
    close: () => db.close(),
    inspect: () => structuredClone(replay()),
    report: (seat: string) => treasuryReport(replay(), seat),
    preview: (seat: string, orders: string[]) => preview(replay(),seat,orders,digest),
    submit(request: string, command: Command) {
      if (!request.trim()) throw new Error('Missing request ID')
      return write(() => {
        const state = replay()
        const prior = db.prepare('SELECT command, receipt FROM journal WHERE request=?').get(request)
        if (prior) {
          if (digest(command) !== digest(JSON.parse(String(prior.command)))) throw new Error('Request ID reused')
          return { receipt: JSON.parse(String(prior.receipt)), phase: state.phase }
        }
        const next = apply(state,command,digest)
        const receipt = {
          request, turn: initial.opening.turn, kind: command.kind, accepted: next.phase,
          ...('seat' in command ? {plan: next.plans.find(p => p.seat === command.seat)} : {}),
          stateHash: digest(next)
        }
        db.prepare('INSERT INTO journal(request,command,checksum,receipt) VALUES (?,?,?,?)')
          .run(request,JSON.stringify(command),digest({request,command,state:next,receipt}),JSON.stringify(receipt))
        return { receipt, phase: next.phase }
      })
    }
  }
}
