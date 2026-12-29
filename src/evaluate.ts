import type { Row } from './keyword.ts'

export type Metrics = { total:number; correct:number; lost:number; extra:number; review:number }

// 03.2 练习。按 id 对齐，拒绝不合法的数据，返回五个数。
// 异常规则、字段含义和测试方法见手册 03。这里保留你的第一份核心实现。
export function evaluate(reference: Row[], predictions: Row[]): Metrics {
  throw new Error('03.2 待实现：请先自己手算，再实现 evaluate')
}
