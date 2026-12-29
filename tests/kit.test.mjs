import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync,readFileSync,writeFileSync,rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { keyword } from '../src/keyword.ts'
import { addNote } from '../scripts/note-lib.mjs'
import input from '../data/input.json' with { type:'json' }
import reference from '../data/reference.json' with { type:'json' }
const read=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8')
test('练习环境与说明',()=>{
 const [a,b]=process.versions.node.split('.').map(Number)
 assert(a>24||a===24&&b>=12,'练习使用 Node 24.12 或以上')
 assert(read('AGENTS.md').includes('帮我记录到文档'))
 const guide=read('FDE_浴室柜客户初筛实战手册.md')
 const progress=[...read('docs/学习进度.md').matchAll(/^- \[.\] (\d\d\.\d+) /gm)].map(m=>m[1])
 assert(progress.length>30)
 assert.deepEqual([...guide.matchAll(/^### (\d\d\.\d+) /gm)].map(m=>m[1]),progress)
 assert(read('docs/学习问答.md').startsWith('# 学习问答'))
})
test('12 条输入与答案隔离，并与浏览器练习对齐',()=>{
 const h=read('lab/FDE-01_客户初筛实训.html')
 const rows=JSON.parse('['+h.split('const cases=[')[1].split('].map((')[0]+']')
 assert.equal(rows.length,12)
 assert.deepEqual(input,rows.map(([text],i)=>({id:i+1,text})))
 assert.deepEqual(reference,rows.map(([,,n,reason],i)=>({id:i+1,label:['保留','待核','排除'][n],reason})))
 assert.deepEqual(keyword(input).filter(r=>r.label==='保留').map(r=>r.id),[1,2,6,8,10,11,12])
})
test('本地网页与模拟目录可读',()=>{
 for(const n of ['index','about','range'])assert(read('data/site/'+n+'.html').includes('<main>'))
 assert.equal(JSON.parse(read('data/catalog.json')).length,3)
})
test('在临时目录验证问答追加、查重、关联和错误保护',()=>{
 const tmp=mkdtempSync(join(tmpdir(),'fde-check-'))
 try{
  const file=join(tmp,'note.md')
  writeFileSync(file,'# 学习问答\n保留原文\n')
  const obj={step:'03.2',question:'测试问题？',tags:'测试',answer:'解释',example:'示例',verify:'待验证',recall:'复习题'}
  assert.equal(addNote(file,obj).id,'Q001')
  assert.equal(addNote(file,{...obj,question:'测试问题'}).created,false)
  assert.equal(addNote(file,{...obj,question:'补充一例',related:'Q001'}).id,'Q002')
  const after=readFileSync(file,'utf8')
  assert(after.includes('保留原文')&&after.includes('关联 Q001'))
  assert.throws(()=>addNote(file,{...obj,answer:''}))
  assert.throws(()=>addNote(file,{...obj,step:'99.9'}))
  assert.equal(readFileSync(file,'utf8'),after)
 }finally{rmSync(tmp,{recursive:true,force:true})}
})
