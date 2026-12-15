import { DatabaseSync } from 'node:sqlite'
import { mkdirSync, readFileSync, chmodSync } from 'node:fs'
import { resolve, dirname } from 'node:path'

export function openDatabase() {
  const file = resolve(/* turbopackIgnore: true */ process.env.WEDDING_DB || 'data/wedding.sqlite')
  mkdirSync(dirname(file), { recursive: true, mode: 0o700 })
  const db = new DatabaseSync(file)
  try {
    chmodSync(file, 0o600)
    db.exec('PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; BEGIN IMMEDIATE')
    const {user_version} = db.prepare('PRAGMA user_version').get()
    if (user_version === 0) db.exec(readFileSync(resolve('migrations/001-replies.sql'),'utf8'))
    if (user_version < 2) db.exec(readFileSync(resolve('migrations/002-calendar-invites.sql'),'utf8'))
    else if (user_version !== 2) throw new Error('Unknown database migration version')
    db.exec('COMMIT')
    return db
  } catch (error) { db.close(); throw error }
}
let connection
export function database() { return connection ??= openDatabase() }
export function allowRequest(db, bucket, max, now = Date.now()) {
  db.prepare('DELETE FROM request_limits WHERE expires <= ?').run(now)
  const row = db.prepare('INSERT INTO request_limits VALUES (?, ?, 1) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits').get(bucket, now + 60000)
  return row.hits <= max
}
const fields = 'attendance, name, phone, email, diet, message, revision'
export function createReply(db, id, hash, values) {
  const { attendance, name, phone, email = '', diet, message } = values
  db.prepare('INSERT INTO replies(id,credential_hash,attendance,name,phone,email,diet,message) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING')
    .run(id,hash,attendance,name,phone,email,diet,message)
  return readReply(db,id,hash)
}
export function readReply(db,id,hash) {
  return db.prepare('SELECT '+fields+' FROM replies WHERE id=? AND credential_hash=?').get(id,hash)
}
export function updateReply(db,id,hash,revision,operation,values) {
  const { attendance, name, phone, email = '', diet, message } = values
  db.prepare('UPDATE replies SET attendance=?,name=?,phone=?,email=?,diet=?,message=?,revision=revision+1,last_operation=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND credential_hash=? AND revision=? AND last_operation<>?')
    .run(attendance,name,phone,email,diet,message,operation,id,hash,revision,operation)
  return db.prepare('SELECT '+fields+' FROM replies WHERE id=? AND credential_hash=? AND last_operation=?').get(id,hash,operation)
}
