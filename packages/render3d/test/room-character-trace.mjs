/** Shared INTEGRATION12-03 / FIX12-06 camera trace. Each sample is a hard cut.
 * The caller starts with a fresh presenter and unloads it at the end of each cycle. */
export const roomCharacterTrace=[
  {distance:24,lod:'rts',focus:'a'},
  {distance:12,lod:'crowd',focus:'a'},
  {distance:6,lod:'gameplay',focus:'a'},
  {distance:2,lod:'cinematic',focus:'a'},
  {distance:2,lod:'cinematic',focus:'b'},
  {distance:6,lod:'gameplay',focus:'b'},
  {distance:12,lod:'crowd',focus:'b'},
  {distance:24,lod:'rts',focus:'b'}
]
