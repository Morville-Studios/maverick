// Installed only on an ephemeral localhost origin, under a dedicated test scope.
self.addEventListener('message',event=>{
  if(event.data==='check'&&event.ports.length)event.ports[0].postMessage('ready')
})
