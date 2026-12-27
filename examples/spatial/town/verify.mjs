import {readFileSync} from 'node:fs'
import {reviewTown} from './acceptance.js'

if(!process.argv[2])throw Error('Pass the downloaded town-timings.json file')
const review=reviewTown(JSON.parse(readFileSync(process.argv[2],'utf8')),process.argv.includes('--adaptive')?'adaptive':'original')
console.log(JSON.stringify(review,null,2))
if(review.issues.length)process.exitCode=1
