import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { addNote } from './note-lib.mjs'
const file=fileURLToPath(new URL('../docs/学习问答.md',import.meta.url))
try{
 const obj=JSON.parse(readFileSync(process.argv[2]||0,'utf8').replace(/^\uFEFF/,''))
 console.log({...addNote(file,obj),file:'docs/学习问答.md'})
}catch(e){console.error(e.message);process.exitCode=1}
