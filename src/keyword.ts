// 对照方案故意简单。改进版另写，便于比较。
export type Label = '保留' | '待核' | '排除'
export type Row = { id: number; label: Label }
export function keyword(input: {id:number; text:string}[]): Row[] {
  return input.map(({id,text}) => ({
    id, label: /\bvanit(?:y|ies)\b/i.test(text) ? '保留' : '排除'
  }))
}
