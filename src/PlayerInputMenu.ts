import { controlProfile, type ControlProfile } from './ControlProfile';

/** A player can change only the action slots and calibration settings listed by the game. */
export interface PlayerInputMenu {
  read(): ControlProfile;
  /** Apply the new profile and persist it under the game's own save key. */
  apply(profile:ControlProfile): void;
  actions?: readonly {
    action:string;
    label:string;
    keys?:readonly string[];
    buttons?:readonly {index:number; label:string}[];
    gamepadIndex?:number;
  }[];
  calibration?: {deadzone?:boolean; sensitivity?:boolean; invertAxes?:readonly number[]};
}

export function mountPlayerInput(parent:HTMLElement, menu:PlayerInputMenu){
  const doc=parent.ownerDocument, group=doc.createElement('section');
  parent.appendChild(group);
  return ()=>{
    group.replaceChildren();
    const current=controlProfile(menu.read());
    function choices<T>(name:string, values:readonly T[], labels:string[], initial:T,
      update:(p:ControlProfile,value:T)=>void){
      if(!values.length)return;
      const label=doc.createElement('label'), select=doc.createElement('select');
      label.textContent=name;
      select.setAttribute('aria-label',name);
      const all=Array.from(values);
      if(!all.includes(initial)){all.unshift(initial);labels.unshift('Current');}
      for (const text of labels){
        const option=doc.createElement('option');
        option.textContent=text;
        select.appendChild(option);
      }
      select.selectedIndex=all.indexOf(initial);
      select.onchange=()=>{
        const profile=controlProfile(menu.read());
        update(profile,all[select.selectedIndex]);
        menu.apply(controlProfile(profile));
      };
      label.appendChild(select);
      group.appendChild(label);
    }
    for(const row of menu.actions??[]){
      const bindings=current.actions[row.action];
      if(!bindings)continue;
      const key=bindings.findIndex(b=>typeof b==='string');
      const pad=bindings.findIndex(b=>typeof b!=='string'&&'gamepadButton' in b&&
        (b.gamepadIndex??0)===(row.gamepadIndex??0));
      const oldKey=bindings[key], oldButton=bindings[pad];
      if(row.keys&&typeof oldKey==='string'){
        choices(row.label+' keyboard',row.keys,Array.from(row.keys),oldKey,(p,value)=>{
          p.actions[row.action]=p.actions[row.action].map((b,i)=>i===key?value:b);
        });
      }
      if(row.buttons&&oldButton&&typeof oldButton!=='string'&&'gamepadButton' in oldButton){
        choices(row.label+' controller',row.buttons.map(b=>b.index),row.buttons.map(b=>b.label),
          oldButton.gamepadButton,(p,value)=>{
            p.actions[row.action]=p.actions[row.action].map((b,i)=>i===pad?{...oldButton,gamepadButton:value}:b);
          });
      }
    }
    const calibration=menu.calibration;
    if(calibration?.deadzone)choices('Stick dead zone',[0,.05,.1,.15,.2,.25,.3,.4],
      ['0%','5%','10%','15%','20%','25%','30%','40%'],current.deadzone,(p,v)=>{p.deadzone=v;});
    if(calibration?.sensitivity)choices('Stick sensitivity',[.5,.75,1,1.25,1.5,2],
      ['50%','75%','100%','125%','150%','200%'],current.sensitivity,(p,v)=>{p.sensitivity=v;});
    for(const axis of calibration?.invertAxes??[]){
      choices('Invert axis '+axis,[false,true],['Off','On'],current.invertedAxes!.includes(axis),(p,v)=>{
        const axes=new Set(p.invertedAxes);
        if(v)axes.add(axis);else axes.delete(axis);
        p.invertedAxes=Array.from(axes);
      });
    }
  };
}
