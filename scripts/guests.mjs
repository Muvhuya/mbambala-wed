import { openDatabase } from '../server/storage.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'
const cmd = process.argv[2] || 'summary'
const db = openDatabase()
try {
  if (cmd === 'migrate') console.log('Database is up to date.')
  else if (cmd === 'summary') {
    const row = db.prepare("SELECT count(*) AS total, count(CASE WHEN attendance='accept' THEN 1 END) AS attending, count(CASE WHEN attendance='decline' THEN 1 END) AS declining FROM replies").get()
    console.log('Total: '+row.total+' | Attending: '+row.attending+' | Declining: '+row.declining)
  } else if (cmd === 'export') {
    const dir = 'exports'
    const name = process.argv[3] || 'guests-'+new Date().toISOString().replace(/[:.]/g,'-')+'.csv'
    if (basename(name) !== name || !name.endsWith('.csv')) throw new Error('Use a .csv filename inside exports/')
    mkdirSync(dir,{recursive:true,mode:0o700})
    const cols = ['name','phone','email','attendance','diet','message','updated_at']
    const rows = db.prepare('SELECT '+cols.join(',')+' FROM replies ORDER BY name COLLATE NOCASE').all()
    function cell(input) {
      const s = String(input)
      const safe = /^[\s\uFEFF]*[=+@\-＝＋－＠]|^[\t\r\n]/u.test(s) ? "'"+s : s
      return '"'+safe.replaceAll('"','""')+'"'
    }
    const csv = [cols,...rows.map(row => cols.map(c => row[c]))].map(row=>row.map(cell).join(',')).join('\r\n')
    writeFileSync(join(dir,name),'\uFEFF'+csv+'\r\n',{mode:0o600,flag:'wx'})
    console.log('Exported '+rows.length+' replies to '+join(dir,name))
  } else throw new Error('Use summary, migrate or export [filename.csv]')
} finally { db.close() }
