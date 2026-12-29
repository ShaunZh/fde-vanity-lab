import test from 'node:test'
import assert from 'node:assert/strict'
import { evaluate } from '../src/evaluate.ts'
import type { Row } from '../src/keyword.ts'
import { keyword } from '../src/keyword.ts'
import input from '../data/input.json' with { type:'json' }
import reference from '../data/reference.json' with { type:'json' }
const ref: Row[] = [{id:1,label:'保留'},{id:2,label:'排除'},{id:3,label:'待核'}]
test('乱序相同答案应全对，且一条待核',()=>{
 assert.deepEqual(evaluate(ref,[...ref].reverse()),{total:3,correct:3,lost:0,extra:0,review:1})
})
test('误排、误留与待核分别统计',()=>{
 assert.deepEqual(evaluate(ref,[{id:2,label:'待核'},{id:3,label:'保留'},{id:1,label:'排除'}]),{total:3,correct:0,lost:1,extra:1,review:1})
})
test('全待核的误排为零，仍有工作量',()=>{
 assert.deepEqual(evaluate(ref,ref.map(({id})=>({id,label:'待核'}))),{total:3,correct:1,lost:0,extra:0,review:3})
})
test('异常数据必须明确报错',()=>{
 assert.deepEqual(evaluate(ref,ref),{total:3,correct:3,lost:0,extra:0,review:1})
 for(const v of [[],ref.slice(1),[ref[0],ref[0],ref[2]],[ref[0],ref[1],{id:4,label:'保留'}],
  [...ref,{id:5,label:'排除'}],[ref[0],ref[1],{id:3,label:'购买'}],[ref[0],ref[1],{id:'3',label:'排除'}]]){
   assert.throws(()=>evaluate(ref,v as Row[]))
   assert.throws(()=>evaluate(v as Row[],ref))
 }
 assert.throws(()=>evaluate([],[]))
})
test('十二条关键词结果与训练页一致',()=>{
 assert.deepEqual(evaluate(reference as Row[],keyword(input)),{total:12,correct:3,lost:2,extra:5,review:0})
})
