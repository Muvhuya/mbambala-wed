import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
import { openDatabase, createReply, updateReply, readReply, allowRequest } from '../server/storage.mjs'

test('Migration, idempotency, credential binding, revisions, persistence and private CSV', () => {
  const path = mkdtempSync(join(tmpdir(),'wedding-store-'))
  process.env.WEDDING_DB = join(path,'test.sqlite')
  const cli = resolve('scripts/guests.mjs')
  try {
    const db = openDatabase()
    const guest = {name:'Test Guest',phone:'+27821234567',attendance:'accept',diet:'Vegetarian',message:' =1+1, "thanks"'}
    const first = createReply(db,'a','hash-a',guest)
    assert.equal(first.revision,1)
    assert.deepEqual(createReply(db,'a','hash-a',{...guest,name:'Retry'}),first)
    assert.equal(readReply(db,'a','wrong'),undefined)
    assert.equal(updateReply(db,'a','wrong',1,'op',guest),undefined)
    createReply(db,'b','hash-b',{...guest,name:'Élodie'})
    const changes = {...guest,attendance:'decline',diet:''}
    const updated = updateReply(db,'a','hash-a',1,'op',changes)
    assert.equal(updated.revision,2)
    assert.deepEqual(updateReply(db,'a','hash-a',1,'op',changes),updated)
    assert.equal(updateReply(db,'a','hash-a',1,'stale',guest),undefined)
    assert.equal(readReply(db,'a','hash-a').diet,'')
    assert.ok(allowRequest(db,'test',1,100));assert.equal(allowRequest(db,'test',1,110),false);assert.ok(allowRequest(db,'test',1,61000))
    db.close()
    const options = {cwd:path,encoding:'utf8'}
    assert.match(execFileSync(process.execPath,[cli,'summary'],options),/Total: 2 \| Attending: 1 \| Declining: 1/)
    execFileSync(process.execPath,[cli,'export','list.csv'],options)
    const csv = readFileSync(join(path,'exports/list.csv'),'utf8')
    assert.ok(csv.startsWith('\uFEFF'))
    assert.ok(csv.includes('Élodie') && csv.includes('"\' =1+1, ""thanks"""') && csv.includes('"\'+27821234567"'))
    assert.equal(statSync(join(path,'exports/list.csv')).mode & 0o777,0o600)
    assert.ok(!csv.includes('hash-a'))
  } finally { rmSync(path,{recursive:true}); delete process.env.WEDDING_DB }
})
