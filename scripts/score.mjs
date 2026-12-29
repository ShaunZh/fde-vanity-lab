import { readFileSync } from 'node:fs'
import { keyword } from '../src/keyword.ts'
import { evaluate } from '../src/evaluate.ts'
import input from '../data/input.json' with { type:'json' }
import reference from '../data/reference.json' with { type:'json' }

const all = { keyword:keyword(input) }
if(process.argv[2]){
  const ex=JSON.parse(readFileSync(process.argv[2], 'utf8'))
  if(!Array.isArray(ex.input) || ex.input.length!==input.length ||
    !input.every((x,i)=>ex.input[i]?.id===x.id && ex.input[i]?.text===x.text))
    throw Error('仅支持本包 HTML 训练页导出的同版输入，请核对原文和编号。')
  if(!Array.isArray(ex.human)) throw Error('缺少 human 数组。')
  all.human=ex.human
  if(ex.model!=null) all.model=ex.model
}
console.table(Object.fromEntries(Object.entries(all).map(([k,v])=>[k,evaluate(reference,v)])))
console.log('这里只比较标签。引文与证据的校验属于第 04 阶段。')
