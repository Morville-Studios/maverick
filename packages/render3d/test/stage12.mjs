// Ordinary rules shared by the local replay fixture and its production build.
export const stages=Array.from({length:99},(_,i)=>'stage-'+(i+1))

export function bind(input){
  for(const action of ['spawn','remove','open','right'])
    input.bindAction(action,action==='right'?[action,'ArrowRight']:[action])
  input.bindComposite('combo',{all:['open','right'],holdTicks:2})
  input.bindComposite('move',{axis:{stick:2,gamepadIndex:1}})
}
export function gameStep(state,input){
  if(input.isActionJustPressed('spawn'))state.target=true
  if(input.isActionJustPressed('remove'))state.target=false
  if(input.isActionJustPressed('open')&&state.key&&state.quest&&!state.target)state.gate=true
  if(input.isActionPressed('right'))state.x++
}
export function stageGame(Game,Scene){
  return class Stage extends Game{
    state={seed:992,stage:stages[0],coins:5,key:false,quest:false,target:false,gate:false,x:0}
    onReady(){
      bind(this.Input)
      this.Scenes.add(new Scene(this.Logger,{id:this.state.stage}))
      this.Scenes.add(new Scene(this.Logger,{id:'exit'}))
      this.Scenes.switchTo(this.state.stage,this)
    }
    onDisengaged(){}
    onUpdate(){gameStep(this.state,this.Input)}
    onDraw(){
      this.Viewport.clear()
      this.Viewport.drawCircle(16+this.state.x,20,10,'#00d4ff')
    }
  }
}
