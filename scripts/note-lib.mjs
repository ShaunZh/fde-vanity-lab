import { appendFileSync, readFileSync, openSync, closeSync, unlinkSync } from 'node:fs'

function day(){
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date())
  const o=Object.fromEntries(parts.map(p=>[p.type,p.value]))
  return o.year+'-'+o.month+'-'+o.day
}
const canonical=s=>s.normalize('NFKC').toLowerCase().replace(/[\s\p{P}]/gu,'')
function block(v){ return v.split('\n').map(line=>'> '+line).join('\n') }
export function addNote(file, obj){
  const lock=file+'.lock'
  const fd=openSync(lock,'wx')
  try{
    const raw=readFileSync(file,'utf8')
    if(!raw.startsWith('# 学习问答')) throw Error('请检查学习问答文件的标题，原文件未改动。')
    const s={}
    for(const field of ['step','question','answer','example','verify','recall','tags']){
      if(typeof obj?.[field]!=='string'||!obj[field].trim())throw Error('必填文本字段缺失 '+field)
      s[field]=obj[field].trim()
    }
    if(!/^\d{2}\.\d+$/.test(s.step) || !readFileSync(new URL('../docs/学习进度.md',import.meta.url),'utf8').includes('] '+s.step+' '))throw Error('step 须为进度表中的小步编号，如 03.2')
    if(/[\r\n]/.test(s.question+s.tags) || !canonical(s.question))throw Error('标题和标签各写一行，问题不能为空。')
    const entries=[...raw.matchAll(/^## (Q\d{3,}) · (.+)$/gm)]
    const dupe=entries.find(m=>canonical(m[2])===canonical(s.question))
    const parent=obj.related?.trim()
    if(parent&&!entries.some(m=>m[1]===parent))throw Error('关联编号不存在。')
    if(dupe&&!parent)return {created:false,id:dupe[1],message:'已有相同问题，请先读原条目。'}
    if(dupe&&parent!==dupe[1])throw Error('问题标题已经存在。请为具体补充另写标题并设置 related。')
    if(dupe&&parent===dupe[1])throw Error('请用能说明新增内容的标题，如“引文校验补充案例”，并保留 related。')
    const id='Q'+String(Math.max(0,...entries.map(m=>Number(m[1].slice(1))))+1).padStart(3,'0')
    const lines=['','## '+id+' · '+s.question,'',day()+' ｜ '+s.step+' ｜ '+s.tags+(parent?' ｜ 关联 '+parent:''),'']
    for(const [k,label] of [['answer','解答与原理'],['example','项目中的例子'],['verify','如何验证与当前结果'],['recall','下次复习']]){
      lines.push('**'+label+'**','',block(s[k]),'')
    }
    appendFileSync(file,lines.join('\n')+'\n','utf8')
    if(!readFileSync(file,'utf8').includes('## '+id+' · '+s.question))throw Error('请检查写入结果。')
    return {created:true,id,step:s.step,message:'已写入并回读。'}
  }finally{closeSync(fd);unlinkSync(lock)}
}
