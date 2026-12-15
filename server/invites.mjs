import nodemailer from 'nodemailer'
import { mkdir, writeFile, rename } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { calendar } from './calendar.mjs'
import { validEmail } from '../lib/email.mjs'

function mailSettings() {
  const mode = process.env.WEDDING_MAIL_MODE || 'preview'
  if (mode === 'preview') return {
    preview:true, sender:'invitation@wedding.invalid',
    transport:nodemailer.createTransport({streamTransport:true,buffer:true,newline:'windows'})
  }
  const sender = process.env.WEDDING_MAIL_FROM
  const host = process.env.WEDDING_SMTP_HOST
  const port = Number(process.env.WEDDING_SMTP_PORT || 587)
  if (mode !== 'smtp' || !validEmail(sender) || !host || !Number.isInteger(port) || port < 1 || port > 65535)
    throw new Error('Calendar mail configuration is incomplete')
  const local = ['127.0.0.1','::1','localhost'].includes(host)
  return {preview:false, sender, transport:nodemailer.createTransport({
    host, port, secure:port===465, requireTLS:!local && port!==465,
    auth:process.env.WEDDING_SMTP_USER ? {user:process.env.WEDDING_SMTP_USER,pass:process.env.WEDDING_SMTP_PASSWORD} : undefined,
    connectionTimeout:10000,greetingTimeout:10000,socketTimeout:20000
  })}
}

export async function deliverInvite(db,id,wedding) {
  const now = Date.now(), lease = now+120000
  const job = db.prepare('UPDATE calendar_outbox SET lease_until=? WHERE reply_id=? AND lease_until<=? RETURNING revision').get(lease,id,now)
  if (!job) return 'skipped'
  try {
    const reply = db.prepare("SELECT email FROM replies JOIN calendar_outbox ON reply_id=id WHERE id=? AND calendar_outbox.revision=? AND attendance='accept'").get(id,job.revision)
    if (!reply) return 'skipped'
    const {preview,sender,transport} = mailSettings()
    const info = await transport.sendMail({
      from:{name:wedding.couple,address:sender}, to:{name:'',address:reply.email},
      messageId:'<wedding-'+id+'-'+job.revision+'@'+sender.split('@')[1]+'>',
      subject:wedding.couple+' · Your wedding calendar invitation',
      text:[wedding.rsvp.acceptThanks,'',wedding.fullDate,'Guest arrival: '+wedding.time+' (South African Standard Time)',
        wedding.location,'Dress code: '+wedding.attire,'','You can add the attached invitation to your calendar.',
        'With love,',wedding.couple].join('\n'),
      icalEvent:{method:'REQUEST',filename:'wedding-arrival.ics',content:calendar(wedding,{sender,recipient:reply.email,sequence:job.revision})}
    })
    if (preview) {
      const file = db.prepare('PRAGMA database_list').all().find(item=>item.name==='main').file
      const directory = join(/* turbopackIgnore: true */ dirname(file),'mail-preview')
      await mkdir(directory,{recursive:true,mode:0o700})
      const path = join(directory,id+'-'+job.revision+'.eml')
      const temporary = path+'.'+lease+'.tmp'
      await writeFile(temporary,info.message,{mode:0o600})
      await rename(temporary,path)
    }
    db.prepare('DELETE FROM calendar_outbox WHERE reply_id=? AND revision=? AND lease_until=?').run(id,job.revision,lease)
    return preview ? 'previewed' : 'sent'
  } catch {
    db.prepare('UPDATE calendar_outbox SET lease_until=? WHERE reply_id=? AND revision=? AND lease_until=?').run(Date.now()+60000,id,job.revision,lease)
    return 'deferred'
  }
}
