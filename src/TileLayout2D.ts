import type { GridCoord } from './Pathfinding';
export type GridLayout2D='flat-hex'|'pointy-hex'|'staggered'|'half-offset';
export interface TileStagger2D {
  /** Stagger columns (x) or rows (y). Hex orientation fixes this axis. */
  staggerAxis?:'x'|'y';
  staggerIndex?:'odd'|'even';
  /** Length of the parallel edges, in pixels. Defaults to half of the axial extent. */
  hexSideLength?:number;
}
/** Odd columns shift down in flat hex. Other defaults shift odd rows right. */
export class TileLayout2D {
  readonly staggerAxis:'x'|'y';
  readonly staggerIndex:'odd'|'even';
  private readonly stride:number;
  private readonly side:number;
  constructor(readonly layout:GridLayout2D,readonly width:number,readonly height:number,options:TileStagger2D={}){
    if(!(width>0&&height>0&&Number.isFinite(width+height)))throw RangeError('Invalid tile dimensions');
    const defaultAxis=layout==='flat-hex'?'x':'y';
    this.staggerAxis=options.staggerAxis??defaultAxis;
    this.staggerIndex=options.staggerIndex??'odd';
    if(!['x','y'].includes(this.staggerAxis)||!['even','odd'].includes(this.staggerIndex)||
      (layout!=='staggered'&&this.staggerAxis!==defaultAxis))throw RangeError('Invalid tile stagger');
    const size=this.staggerAxis==='x'?width:height;
    const hex=layout==='flat-hex'||layout==='pointy-hex';
    this.side=hex?(options.hexSideLength??size/2):layout==='staggered'?0:size;
    if(!Number.isFinite(this.side)||this.side<0||this.side>size||(!hex&&options.hexSideLength!==undefined))
      throw RangeError('Invalid hex side length');
    this.stride=(size+this.side)/2;
  }
  private shifted(index:number){
    return (index&1)===(this.staggerIndex==='odd'?1:0);
  }
  centre(x:number,y:number){
    if(this.staggerAxis==='x')return {x:x*this.stride,y:(y+(this.shifted(x) ? .5 : 0))*this.height};
    return {x:(x+(this.shifted(y) ? .5 : 0))*this.width,y:y*this.stride};
  }
  cell(x:number,y:number):GridCoord{
    const flat=this.staggerAxis==='x';
    const row=Math.round(y/(flat?this.height:this.stride)),col=Math.round(x/(flat?this.stride:this.width));
    // Leave room for both neighbors. Beyond this range adding one can stall.
    if(!Number.isSafeInteger(row)||!Number.isSafeInteger(col)||
      Math.abs(row)>=Number.MAX_SAFE_INTEGER||Math.abs(col)>=Number.MAX_SAFE_INTEGER)
      throw RangeError('Invalid tile coordinate');
    const size=flat?this.width:this.height;
    // Test the actual sloping edges. Nearest center fails with custom hex side lengths.
    // Row-major traversal gives shared boundaries a deterministic owner.
    for(let r=-1;r<=1;r++)for(let c=-1;c<=1;c++){
      const i=row+r,j=col+c;
      const p=this.centre(j,i),dx=Math.abs(x-p.x),dy=Math.abs(y-p.y);
      const across=flat?dy/this.height:dx/this.width;
      if(across<=.5&&(flat?dx:dy)+across*(size-this.side)<=size/2)return {x:j,y:i};
    }
    return {x:col,y:row};
  }
  neighbors(x:number,y:number){
    const flat=this.staggerAxis==='x',extra=this.shifted(flat?x:y)?1:-1;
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
