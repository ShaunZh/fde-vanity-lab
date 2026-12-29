import { keyword } from '../src/keyword.ts'
import input from '../data/input.json' with { type:'json' }
console.table(keyword(input))
console.log('以上仅为关键词预测。尚未与参考答案比较。')
