import {once} from 'node:events'
import {execFileSync} from 'node:child_process'

// Query only processes belonging to our isolated browser. These snapshots
// include browser overhead. Dedicated GPU bytes are not JavaScript heap.
export async function sampleProcesses(port){
  const signal=AbortSignal.timeout(10000)
  const {webSocketDebuggerUrl}=await (await fetch('http://127.0.0.1:'+port+'/json/version',{signal})).json()
  const socket=new WebSocket(webSocketDebuggerUrl)
  let processes
  try{
    await once(socket,'open',{signal})
    socket.send(JSON.stringify({method:'SystemInfo.getProcessInfo',id:1}))
    const [response]=await once(socket,'message',{signal})
    processes=JSON.parse(response.data).result.processInfo
  }finally{socket.close()}
  const result={cpuSeconds:processes.reduce((n,p)=>n+p.cpuTime,0)}
  if(process.platform!=='win32')return result
  const ids=processes.map(p=>p.id).filter(id=>Number.isSafeInteger(id)&&id>0)
  const gpu=processes.find(p=>p.type.toLowerCase()==='gpu')?.id
  if(!ids.includes(gpu))return result
  const counters=`
  $owned = Get-Process -Id ${ids.join(',')} -ErrorAction SilentlyContinue
  $gpu = Get-CimInstance Win32_PerfFormattedData_GPUPerformanceCounters_GPUProcessMemory -Filter "Name LIKE 'pid_${gpu}_%'" | Where-Object { $_.Name.StartsWith('pid_${gpu}_') }
  @{
    workingSet=($owned | Measure-Object WorkingSet64 -Sum).Sum
    peakSum=($owned | Measure-Object PeakWorkingSet64 -Sum).Sum
    dedicated=($gpu | Measure-Object DedicatedUsage -Sum).Sum
    shared=($gpu | Measure-Object SharedUsage -Sum).Sum
  } | ConvertTo-Json -Compress`
  const bytes=execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',counters],
    {windowsHide:true,timeout:20000,encoding:'utf8'})
  return {...result,...JSON.parse(bytes)}
}
