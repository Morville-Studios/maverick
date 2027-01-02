/** Use in the plugins array of a Vite or Rollup browser build. */
export function strictThreePlugin(): {
  name:string
  enforce:'pre'
  config(): {optimizeDeps:{exclude:string[]}}
  transform(code:string,id:string): {code:string,map:null}|undefined
  generateBundle():void
}
