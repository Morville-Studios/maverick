type SearchEntry = { id: number; score: number; priority: number; order: number }
export class SearchQueue {
  private heap: SearchEntry[] = []
  private before(a: SearchEntry, b: SearchEntry) { return a.priority < b.priority || a.priority === b.priority && a.order < b.order }
  push(entry: SearchEntry) {
    const heap=this.heap; let i=heap.length; heap.push(entry)
    while(i>0) { const parent=(i-1)>>1; if(!this.before(entry,heap[parent])) break; heap[i]=heap[parent]; i=parent }
    heap[i]=entry
  }
  pop(): SearchEntry | undefined {
    const heap=this.heap, first=heap[0], last=heap.pop()
    if(!last || !heap.length) return first
    let i=0
    while(i*2+1<heap.length) {
      let child=i*2+1
      if(child+1<heap.length && this.before(heap[child+1],heap[child])) child++
      if(!this.before(heap[child],last)) break
      heap[i]=heap[child]; i=child
    }
    heap[i]=last; return first
  }
}
