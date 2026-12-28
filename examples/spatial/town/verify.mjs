import {readFileSync} from 'node:fs'
import {reviewTown,reviewInput} from './acceptance.js'

if(!process.argv[2])throw Error('Pass the downloaded town-timings.json file')
const report=JSON.parse(readFileSync(process.argv[2],'utf8'))
const flags=process.argv.slice(3)
if(flags.length>1||flags.some(f=>!['--hands','--controllers','--fallback','--presets','--adaptive'].includes(f)))
  throw Error('Choose one review mode')
const [flag]=flags
function verify(){
  if(flag==='--presets'){
    const {presets,physicalReview}=reviewTown(report)
    return {presets,physicalReview,issues:Object.keys(presets).filter(id=>!presets[id].drawEvidence)}
  }
  if(flag&&flag!=='--adaptive'){
    const input=reviewInput(report.sessions,flag.slice(2))
    return {...input,issues:input.inputEvidence?[]:['No qualifying input session']}
  }
  return reviewTown(report,flag?'adaptive':'original')
}
const review=verify()
console.log(JSON.stringify(review,null,2))
if(review.issues.length)process.exitCode=1
