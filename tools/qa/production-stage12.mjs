// The ordinary Play entry for the disposable scenario. No testing interface.
import {Game, Scene} from '/browser.js'
import {stageGame} from '/stage12.mjs'

class Stage extends stageGame(Game,Scene){
  onUpdate(){
    super.onUpdate()
    document.querySelector('output').value=JSON.stringify({
      stage:this.Scenes.Current.Id,coins:this.state.coins,x:this.state.x
    })
  }
}

document.querySelector('button').onclick=()=>{
  const game=new Stage({name:'Test stage',viewport:{width:320,height:180,fps:60}})
  game.mount(document.querySelector('canvas'),{shell:false})
}
