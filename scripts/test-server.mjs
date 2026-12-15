import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomBytes } from 'node:crypto'
import { spawn } from 'node:child_process'
const directory = mkdtempSync(join(tmpdir(),'wedding-browser-'))
const child = spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','4181'],{
  stdio:'inherit',env:{...process.env,WEDDING_DB:join(directory,'test.sqlite'),WEDDING_SECRET:randomBytes(48).toString('hex'),WEDDING_MAIL_MODE:'preview',WEDDING_HTTPS:'false',NEXT_TELEMETRY_DISABLED:'1'}
})
for (const signal of ['SIGTERM','SIGINT']) process.on(signal,()=>child.kill('SIGTERM'))
child.on('exit',code=>{rmSync(directory,{recursive:true,force:true});process.exit(code ?? 0)})
