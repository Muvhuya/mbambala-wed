import { test, expect, request } from '@playwright/test'
import { spawn, type ChildProcess } from 'node:child_process'
import { once } from 'node:events'
import { randomBytes } from 'node:crypto'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

test('Confirmed responses survive a server restart and a failed database write',async()=>{
  const directory=await mkdtemp(join(tmpdir(),'wedding-restart-'))
  const file=join(directory,'guest.sqlite'), origin='http://127.0.0.1:4182'
  const env={...process.env,WEDDING_DB:file,WEDDING_SECRET:randomBytes(48).toString('hex'),WEDDING_MAIL_MODE:'preview',WEDDING_HTTPS:'false'}
  const client=await request.newContext({baseURL:origin,extraHTTPHeaders:{origin}})
  const post=(data:object)=>client.post('/api/rsvp',{data})
  let server:ChildProcess|undefined
  async function start() {
    server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','4182'],{env,stdio:'ignore'})
    await expect.poll(async()=>{
      if (server?.exitCode!==null) throw new Error('Isolated server could not start on port 4182')
      try {return (await client.get('/')).status()} catch {return 0}
    },{timeout:20000}).toBe(200)
  }
  async function stop() {
    if (server && server.exitCode===null && server.signalCode===null) {
      const exited=once(server,'exit'); server.kill('SIGTERM'); await exited
    }
  }
  try {
    await start()
    expect((await post({action:'begin'})).status()).toBe(200)
    const intent=randomBytes(32).toString('hex')
    const reply={attendance:'accept',name:'Restart Guest',email:'calendar@example.test',phone:'+44 7700 900123',diet:'',message:''}
    const create=await post({action:'create',intent,reply})
    expect(create.status()).toBe(200)
    const {id}=await create.json()
    await expect.poll(async()=>{
      try { return await readFile(join(directory,'mail-preview',id+'-1.eml'),'utf8') } catch { return '' }
    }).toContain('To: calendar@example.test')
    await stop(); await start()
    const read=await post({action:'read',id})
    expect((await read.json()).reply.name).toBe(reply.name)
    const db=new DatabaseSync(file)
    try {
      db.exec("CREATE TRIGGER simulated_write_failure BEFORE UPDATE ON replies BEGIN SELECT RAISE(ABORT,'Test interruption'); END;")
      const edit={action:'update',id,revision:1,operation:randomBytes(32).toString('hex'),reply:{...reply,attendance:'decline'}}
      expect((await post(edit)).status()).toBe(503)
      expect((await (await post({action:'read',id})).json()).reply.attendance).toBe('accept')
      db.exec('DROP TRIGGER simulated_write_failure')
      expect((await post(edit)).status()).toBe(200)
      expect((await post({action:'create',intent,reply})).status()).toBe(200)
      expect(db.prepare('SELECT count(*) AS total FROM replies').get()?.total).toBe(1)
    } finally { db.close() }
  } finally { await stop(); await client.dispose(); await rm(directory,{recursive:true,force:true}) }
})
