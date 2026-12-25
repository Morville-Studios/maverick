import type { GridCoord } from './Pathfinding';
export type GridLayout2D='flat-hex'|'pointy-hex'|'staggered'|'half-offset';
/** Odd columns shift down in flat hex. Other layouts shift odd rows right. Cell (0,0) is centred at zero. */
export class TileLayout2D {
  constructor(readonly layout:GridLayout2D,readonly width:number,readonly height:number){
    if(!(width>0&&height>0&&Number.isFinite(width+height)))throw RangeError('Invalid tile dimensions');
  }
  centre(x:number,y:number){
    if(this.layout==='flat-hex')return {x:x*this.width*.75,y:(y+(x&1)/2)*this.height};
    const stride=this.layout==='pointy-hex'?.75:this.layout==='staggered'?.5:1;
    return {x:(x+(y&1)/2)*this.width,y:y*stride*this.height};
  }
  cell(x:number,y:number):GridCoord{
    const flat=this.layout==='flat-hex',hex=flat||this.layout==='pointy-hex';
    const row=Math.round(y/this.centre(0,1).y),col=Math.round(x/this.centre(1,0).x);
    let result={x:col,y:row},score=Infinity;
    for(let i=row-1;i<=row+1;i++)for(let j=col-1;j<=col+1;j++){
      const p=this.centre(j,i),dx=Math.abs(x-p.x)/this.width,dy=Math.abs(y-p.y)/this.height;
      const cost=hex?(flat?4:3)*dx*dx+(flat?3:4)*dy*dy:
        this.layout==='staggered'?dx+dy:Math.max(dx,dy);
      if(cost<score){score=cost;result={x:j,y:i};}
    }
    return result;
  }
  neighbors(x:number,y:number){
    const flat=this.layout==='flat-hex',extra=((flat?x:y)&1)*2-1;
    const cells:GridCoord[]=[];
    for(const d of [-1,1]){
      if(this.layout!=='staggered')cells.push(flat?{x,y:y+d}:{x:x+d,y});
      for(const shift of [0,extra])cells.push(flat?{x:x+d,y:y+shift}:{x:x+shift,y:y+d});
    }
    return cells;
  }
}
export interface TerrainRule2D {
  tiles:readonly [number,...number[]];
  walkable:boolean;
  blocksLight:boolean;
}
export interface TerrainCell2D extends GridCoord {
  mask:number;tile:number;walkable:boolean;blocksLight:boolean;
}
const adjacent=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]];
const key=(x:number,y:number)=>x+','+y;
/** Sparse terrain. Bit zero is north, followed clockwise by the seven other neighbors. */
export class TerrainTiles2D {
  private cells=new Map<string,TerrainCell2D>();
  constructor(private readonly rules:readonly TerrainRule2D[],readonly seed=0){
    if(rules.length!==256||Array.from(rules).some(r=>!r?.tiles.length))throw RangeError('Expected 256 tile rules');
  }
  get(x:number,y:number):Readonly<TerrainCell2D>|undefined{return this.cells.get(key(x,y));}
  isWalkable=(x:number,y:number)=>this.get(x,y)?.walkable??true;
  blockers(width:number,height:number){
    return Array.from(this.cells.values()).filter(c=>c.blocksLight).map(({x,y})=>
      [[0,0],[1,0],[1,1],[0,1]].map(([i,j])=>({x:(x+i)*width,y:(y+j)*height})));
  }
  set(x:number,y:number,filled=true){
    if(!Number.isSafeInteger(x)||!Number.isSafeInteger(y))throw RangeError('Invalid tile coordinate');
    const changed:GridCoord[]=[];
    if(this.cells.has(key(x,y))===filled)return changed;
    if(filled)this.cells.set(key(x,y),{x,y,mask:0,tile:0,walkable:true,blocksLight:false});
    else {this.cells.delete(key(x,y));changed.push({x,y});}
    for(const [dx,dy] of [[0,0],...adjacent]){
      const i=x+dx,j=y+dy;
      if(!this.get(i,j))continue;
      const mask=adjacent.reduce((m,[u,v],k)=>this.get(i+u,j+v)?m|(1<<k):m,0);
      const {tiles,walkable,blocksLight}=this.rules[mask];
      let h=this.seed^Math.imul(i,73856093)^Math.imul(j,19349663);
      h=Math.imul(h^(h>>>16),0x45d9f3b);
      this.cells.set(key(i,j),{x:i,y:j,mask,tile:tiles[((h^(h>>>16))>>>0)%tiles.length],walkable,blocksLight});
      changed.push({x:i,y:j});
    }
    return changed;
  }
}
