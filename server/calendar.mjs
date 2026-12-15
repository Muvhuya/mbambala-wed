const escapeText = s => s.replace(/\\/g,'\\\\').replace(/\r\n|\n|\r/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;')
function fold(line) {
  let out = '', size = 0
  for (const char of line) {
    const bytes = Buffer.byteLength(char)
    if (size + bytes > 75) { out += '\r\n '; size = 1 }
    out += char
    size += bytes
  }
  return out
}
const stamp = iso => iso.replace(/[-:]/g,'').replace(/\.\d{3}/,'')
const mailbox = email => 'mailto:'+email.split('@').map(encodeURIComponent).join('@')

/** @param {typeof import('../lib/content').wedding} w
 * @param {{sender:string, recipient:string, sequence:number}} [invite] */
export function calendar(w,invite) {
  const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//L and M//Wedding invitation//EN','CALSCALE:GREGORIAN']
  if (invite) lines.push('METHOD:REQUEST')
  lines.push('BEGIN:VEVENT','UID:82d5d59b-1425-47cc-a569-10d81e53db41@wedding.local',
    'DTSTAMP:'+ (invite ? stamp(new Date().toISOString()) : '20261215T000000Z'),
    'DTSTART:'+stamp(w.arrivalUTC), 'SUMMARY:'+escapeText(w.couple+'’s wedding — guest arrival'),
    'LOCATION:'+escapeText(w.location),'DESCRIPTION:'+escapeText('Guest arrival at '+w.time+' South African Standard Time. Dress code: '+w.attire+'.'))
  if (invite) lines.push('ORGANIZER:'+mailbox(invite.sender),
    'ATTENDEE;PARTSTAT=ACCEPTED;RSVP=FALSE:'+mailbox(invite.recipient), 'SEQUENCE:'+invite.sequence,'STATUS:CONFIRMED')
  return [...lines,'END:VEVENT','END:VCALENDAR'].map(fold).join('\r\n')+'\r\n'
}
