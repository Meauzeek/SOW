(function(root){
 const LIMIT=85.05112878;
 function xy(lon,lat,z){const n=2**z;return [(((lon+180)/360*n)%n+n)%n,(1-Math.asinh(Math.tan(Math.max(-LIMIT,Math.min(LIMIT,lat))*Math.PI/180))/Math.PI)/2*n];}
 function viewportTiles(p,w,h,scale){if(scale<1100)return [];const z=Math.max(6,Math.min(8,Math.ceil(Math.log2(scale*2*Math.PI/256)))),keys=new Map(),step=32;
  for(let y=0;y<=h;y+=step)for(let x=0;x<=w;x+=step){const ll=p.invert([Math.min(w-.5,x+.5),Math.min(h-.5,y+.5)]);if(!ll||!Number.isFinite(ll[0]+ll[1])||Math.abs(ll[1])>LIMIT)continue;const back=p(ll);if(!back||Math.abs(back[0]-x-.5)>3||Math.abs(back[1]-y-.5)>3)continue;const t=xy(ll[0],ll[1],z),tx=Math.floor(t[0]),ty=Math.floor(t[1]);if(ty<0||ty>=2**z)continue;keys.set(`${z}/${tx}/${ty}`,{z,x:tx,y:ty});if(keys.size>48)return [];}
  return [...keys.values()];
 }
 function decode(rgba){if(rgba.length!==256*256*4)throw Error('Unexpected terrain tile dimensions');const a=new Float32Array(256*256);for(let i=0;i<a.length;i++){const k=i*4;a[i]=rgba[k+3]===0?NaN:rgba[k]*256+rgba[k+1]+rgba[k+2]/256-32768;}return a;}
 class TileStore{
  constructor(limit=64){this.limit=limit;this.tiles=new Map();this.revision=0;}
  set(key,values){if(values.length!==65536)throw Error('Invalid tile size');this.tiles.delete(key);this.tiles.set(key,values);while(this.tiles.size>this.limit)this.tiles.delete(this.tiles.keys().next().value);this.revision++;}
  sampler(z){const n=2**z,W=n*256,table=new Array(n*n),floor=Math.floor,finite=Number.isFinite;for(const [key,v] of this.tiles){const [tz,x,y]=key.split('/').map(Number);if(tz===z)table[y*n+x]=v;}
   const merc=new Float64Array(170106);for(let i=0;i<merc.length;i++){const lat=-85.052+i*.001;merc[i]=(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*W/2-.5;}
   return (lon,lat)=>{this.blend=1;if(Math.abs(lat)>LIMIT)return null;let gx=(lon+180)/360*W-.5;if(gx<0)gx+=W;if(gx>=W)gx-=W;const li=(lat+85.052)*1000,l=floor(li),gy=merc[l]+(merc[l+1]-merc[l])*(li-l),x=floor(gx),y=floor(gy),fx=gx-x,fy=gy-y,tx=x>>8,ty=y>>8,lx=x&255,ly=y&255,a=table[ty*n+tx];if(!a)return null;
    if(lx<8&&!table[ty*n+(tx+n-1)%n])this.blend=Math.min(this.blend,lx/8);if(lx>247&&!table[ty*n+(tx+1)%n])this.blend=Math.min(this.blend,(255-lx)/8);if(ly<8&&!table[(ty-1)*n+tx])this.blend=Math.min(this.blend,ly/8);if(ly>247&&!table[(ty+1)*n+tx])this.blend=Math.min(this.blend,(255-ly)/8);
    if(lx===255||ly===255)return this.sample(lon,lat,z);const i=ly*256+lx,A=a[i],B=a[i+1],C=a[i+256],D=a[i+257];return finite(A+B+C+D)?(A*(1-fx)+B*fx)*(1-fy)+(C*(1-fx)+D*fx)*fy:null;};
  }
  sample(lon,lat,z){if(Math.abs(lat)>LIMIT)return null;const n=2**z,t=xy(lon,lat,z),gx=t[0]*256-.5,gy=t[1]*256-.5,x=Math.floor(gx),y=Math.floor(gy),fx=gx-x,fy=gy-y;
   const tx=Math.floor(x/256),ty=Math.floor(y/256),lx=(x%256+256)%256,ly=(y%256+256)%256;if(lx<255&&ly<255){const a=this.tiles.get(`${z}/${(tx%n+n)%n}/${ty}`);if(!a)return null;const i=ly*256+lx,A=a[i],B=a[i+1],C=a[i+256],D=a[i+257];return Number.isFinite(A+B+C+D)?(A*(1-fx)+B*fx)*(1-fy)+(C*(1-fx)+D*fx)*fy:null;}
   const get=(px,py)=>{const tx=((Math.floor(px/256)%n)+n)%n,ty=Math.floor(py/256),a=this.tiles.get(`${z}/${tx}/${ty}`);return a?.[((py%256+256)%256)*256+(px%256+256)%256];};
   const a=get(x,y),b=get(x+1,y),c=get(x,y+1),d=get(x+1,y+1);if(!Number.isFinite(a+b+c+d))return null;return (a*(1-fx)+b*fx)*(1-fy)+(c*(1-fx)+d*fx)*fy;
  }
 }
 const api={xy,viewportTiles,decode,TileStore,LIMIT};if(typeof module!=='undefined')module.exports=api;root.AtlasDetailTiles=api;
})(typeof self!=='undefined'?self:globalThis);
