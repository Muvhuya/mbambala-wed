import { after, NextRequest, NextResponse } from 'next/server'
import { createHash, createHmac, randomBytes } from 'node:crypto'
import { allowRequest, createReply, database, readReply, updateReply } from '@/server/storage.mjs'
import { wedding } from '@/lib/content'
import { deliverInvite } from '@/server/invites.mjs'
import { validate } from '@/lib/reply'
export const runtime = 'nodejs'
const hash = (s:string) => createHash('sha256').update(s).digest('hex')
function sign(s:string) {
  const secret = process.env.WEDDING_SECRET
  if (!secret || secret.length < 32) throw new Error('Missing private configuration')
  return createHmac('sha256', secret).update(s).digest('hex')
}
const json = (value:unknown,status=200) => NextResponse.json(value,{status,headers:{'Cache-Control':'private, no-store'}})
const cookieOptions = () => ({ httpOnly:true, secure:process.env.WEDDING_HTTPS === 'true', sameSite:'strict' as const, path:'/api/rsvp', maxAge:60*60*24*365 })
const hex = (v:unknown): v is string => typeof v === 'string' && /^[0-9a-f]{64}$/.test(v)
class TooLarge extends Error {}
async function body(req:Request) {
  if (Number(req.headers.get('content-length')) > 12000) throw new TooLarge()
  const reader = req.body?.getReader()
  if (!reader) throw new Error()
  const chunks:Uint8Array[] = []
  let size = 0
  for (;;) {
    const {done,value} = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > 12000) { await reader.cancel(); throw new TooLarge() }
    chunks.push(value)
  }
  return JSON.parse(Buffer.concat(chunks).toString())
}
export async function POST(req:NextRequest) {
  const origin = req.headers.get('origin')
  // Next may normalise a loopback URL to localhost. Use the host the browser actually requested.
  const scheme = process.env.WEDDING_HTTPS === 'true' ? 'https' : 'http'
  const expectedOrigin = scheme + '://' + req.headers.get('host')
  if (origin !== expectedOrigin || req.headers.get('sec-fetch-site') === 'cross-site') return json({},403)
  if (req.headers.get('content-type')?.split(';')[0] !== 'application/json') return json({},415)
  let input
  try { input = await body(req) } catch (e) { return json({}, e instanceof TooLarge ? 413 : 400) }
  if (!input || typeof input !== 'object' || Array.isArray(input)) return json({},400)
  try {
    const db = database()
    if (!allowRequest(db,'all',360)) return json({},429)
    const browser = req.cookies.get('lm_browser')?.value || ''
    const [device,signature] = browser.split('.')
    const known = hex(device) && signature === sign('device:'+device)
    if (input.action === 'begin') {
      const result = json({ready:true})
      if (!known) {
        const id = randomBytes(32).toString('hex')
        result.cookies.set('lm_browser',id+'.'+sign('device:'+id),cookieOptions())
      }
      return result
    }
    if (!known) return json({},403)
    if (!allowRequest(db,hash(device),45)) return json({},429)
    if (input.website || !['create','read','update'].includes(input.action)) return json({},400)
    const create = input.action === 'create'
    if (create && !hex(input.intent)) return json({},400)
    const id = create ? hash('reply:'+input.intent).slice(0,32) : input.id
    if (typeof id !== 'string' || !/^[0-9a-f]{32}$/.test(id)) return json({},400)
    const key = 'lm_edit_'+id
    const credential = create ? sign('edit:'+input.intent) : req.cookies.get(key)?.value
    if (!hex(credential)) return json({},404)
    const digest = hash(credential)
    if (input.action === 'read') {
      const reply = readReply(db,id,digest)
      return reply ? json({id,reply}) : json({},404)
    }
    if (!input.reply || typeof input.reply !== 'object') return json({},400)
    const {value,errors} = validate(input.reply)
    if (Object.keys(errors).length) return json({errors},422)
    function scheduleInvite() {
      after(async () => {
        if (await deliverInvite(db,id,wedding) === 'deferred') console.warn('Calendar invitation pending delivery.')
      })
    }
    if (create) {
      const reply = createReply(db,id,digest,value)
      if (!reply) return json({},409)
      const result = json({id,reply})
      if (reply.email) scheduleInvite()
      result.cookies.set(key,credential,cookieOptions())
      return result
    }
    if (!Number.isSafeInteger(input.revision) || input.revision < 1 || !hex(input.operation)) return json({},400)
    const reply = updateReply(db,id,digest,input.revision,input.operation,value)
    if (reply?.email) scheduleInvite()
    return reply ? json({id,reply}) : json({},readReply(db,id,digest) ? 409 : 404)
  } catch { return json({},503) }
}
