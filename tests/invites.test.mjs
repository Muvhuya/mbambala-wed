import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'node:net'
import { once } from 'node:events'
import { DatabaseSync } from 'node:sqlite'
import ICAL from 'ical.js'
import { openDatabase, createReply, updateReply } from '../server/storage.mjs'
import { deliverInvite } from '../server/invites.mjs'
import { validEmail } from '../lib/email.mjs'

test('A migrated reply can opt into one private invite, change address and withdraw', async()=>{
  const directory=mkdtempSync(join(tmpdir(),'wedding-invite-'))
  process.env.WEDDING_DB=join(directory,'test.sqlite')
  process.env.WEDDING_MAIL_MODE='preview'
  const legacy=new DatabaseSync(process.env.WEDDING_DB)
  legacy.exec(readFileSync('migrations/001-replies.sql','utf8'))
  const guest={attendance:'accept',name:'Test',phone:'082 123 4567',diet:'',message:''}
  legacy.prepare('INSERT INTO replies(id,credential_hash,attendance,name,phone,diet,message) VALUES(?,?,?,?,?,?,?)')
    .run('guest','hash',guest.attendance,guest.name,guest.phone,'','')
  legacy.close()
  const db=openDatabase()
  const data={couple:'A & B',time:'10:30',location:'Tweefontein K, South Africa',fullDate:'Saturday, 1 May 2027',arrivalUTC:'2027-05-01T08:30:00.000Z',attire:'Traditional attire',rsvp:{acceptThanks:'Thank you.'}}
  try {
    assert.equal(db.prepare('SELECT email FROM replies').get().email,'')
    const opted={...guest,email:'guest+one@example.test'}
    updateReply(db,'guest','hash',1,'a',opted)
    const attempt=()=>deliverInvite(db,'guest',data)
    assert.deepEqual((await Promise.all([attempt(),attempt()])).sort(),['previewed','skipped'])
    const folder=join(directory,'mail-preview')
    const file=readFileSync(join(folder,readdirSync(folder)[0]),'utf8')
    assert.match(file,/To: guest\+one@example.test/)
    const attachment=file.match(/Content-Type: application\/ics[^]*?\r\n\r\n([a-z0-9+/=\r\n]+)\r\n--/i)
    assert.ok(attachment)
    const parsed=new ICAL.Component(ICAL.parse(Buffer.from(attachment[1],'base64').toString()))
    assert.equal(parsed.getFirstPropertyValue('method'),'REQUEST')
    const event=parsed.getFirstSubcomponent('vevent')
    assert.equal(event.getFirstPropertyValue('dtstart').toJSDate().toISOString(),data.arrivalUTC)
    assert.equal(decodeURIComponent(event.getFirstPropertyValue('attendee')),'mailto:'+opted.email)
    updateReply(db,'guest','hash',2,'b',{...opted,message:'Thank you'})
    assert.equal(await attempt(),'skipped')
    updateReply(db,'guest','hash',3,'c',{...opted,email:'replacement@example.test'})
    updateReply(db,'guest','hash',4,'d',{...guest,attendance:'decline',email:''})
    assert.equal(await attempt(),'skipped')
    assert.equal(readdirSync(folder).length,1)

    // Accept the SMTP envelope on loopback and capture its MIME body in memory.
    const messages=[]
    const server=createServer(socket=>{
      socket.setEncoding('utf8')
      socket.write('220 localhost ready\r\n')
      let buffer='',body=null
      socket.on('data',chunk=>{
        buffer+=chunk
        let end
        while ((end=buffer.indexOf('\r\n'))>=0) {
          const line=buffer.slice(0,end); buffer=buffer.slice(end+2)
          if (body!==null && line!=='.') {body.push(line);continue}
          if (body!==null) {messages.push(body.join('\r\n'));body=null}
          if (line==='DATA') {body=[];socket.write('354 go ahead\r\n')}
          else if (line==='QUIT') socket.end('221 bye\r\n')
          else socket.write('250 OK\r\n')
        }
      })
    })
    server.listen(0,'127.0.0.1'); await once(server,'listening')
    try {
      process.env.WEDDING_MAIL_MODE='smtp'
      Object.assign(process.env,{WEDDING_MAIL_FROM:'host@example.test',WEDDING_SMTP_HOST:'127.0.0.1',WEDDING_SMTP_PORT:String(server.address().port),WEDDING_SMTP_USER:''})
      createReply(db,'second','hash2',opted)
      process.env.WEDDING_MAIL_FROM=''
      assert.equal(await deliverInvite(db,'second',data),'deferred')
      assert.equal(db.prepare('SELECT count(*) AS n FROM calendar_outbox').get().n,1)
      process.env.WEDDING_MAIL_FROM='host@example.test'
      db.prepare('UPDATE calendar_outbox SET lease_until=0 WHERE reply_id=?').run('second')
      assert.equal(await deliverInvite(db,'second',data),'sent')
      assert.equal(messages.length,1)
      assert.match(messages[0],/text\/calendar;[^\r\n]*method=REQUEST/i)
    } finally { await new Promise(resolve=>server.close(resolve)) }
    assert.ok(!validEmail('one@example.test, two@example.test'))
    assert.ok(!validEmail('one@example.test\r\nBcc: two@example.test'))
  } finally { db.close(); rmSync(directory,{recursive:true,force:true}) }
})
