import { writeFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
try {
  writeFileSync('.env.local', 'WEDDING_DB=data/wedding.sqlite\nWEDDING_SECRET='+randomBytes(48).toString('hex')+'\nWEDDING_HTTPS=false\n', {flag:'wx',mode:0o600})
} catch (e) { if (e.code !== 'EEXIST') throw e }
process.loadEnvFile('.env.local')
if (!process.env.WEDDING_SECRET || process.env.WEDDING_SECRET.length < 32) throw new Error('Set a private WEDDING_SECRET in .env.local')
const {openDatabase} = await import('../server/storage.mjs')
openDatabase().close()
console.log('Local configuration and database ready.')
