import { openDatabase } from '../server/storage.mjs'
import { deliverInvite } from '../server/invites.mjs'
import { wedding } from '../lib/content.ts'
const db=openDatabase()
try {
  const jobs=db.prepare('SELECT reply_id FROM calendar_outbox WHERE lease_until<=?').all(Date.now())
  const totals={previewed:0,sent:0,deferred:0,skipped:0}
  for (const {reply_id} of jobs) totals[await deliverInvite(db,reply_id,wedding)]++
  console.log('Previewed: '+totals.previewed+' | Sent: '+totals.sent+' | Pending: '+db.prepare('SELECT count(*) AS n FROM calendar_outbox').get().n)
  if (totals.deferred) process.exitCode=1
} finally { db.close() }
