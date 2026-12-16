// Screen-space inverse projection mesh: checked at each cell centre; exact inversion at limbs/seams.
(function(root){
 function inverseMesh(p,w,h){const step=4,cols=Math.ceil(w/step)+1,rows=Math.ceil(h/step)+1,lon=new Float64Array(cols*rows),lat=new Float64Array(cols*rows),safe=new Uint8Array(cols*rows);lon.fill(NaN);lat.fill(NaN);
 const exact=(x,y)=>{const q=p.invert([x+.5,y+.5]);if(!q||!Number.isFinite(q[0]+q[1])||Math.abs(q[1])>90)return null;const b=p(q);return b&&Math.abs(b[0]-x-.5)<.05&&Math.abs(b[1]-y-.5)<.05?q:null;};
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const q=exact(x*step,y*step),i=y*cols+x;if(q){lon[i]=q[0];lat[i]=q[1];}}
 for(let y=0;y<rows-1;y++)for(let x=0;x<cols-1;x++){const i=y*cols+x,ids=[i,i+1,i+cols,i+cols+1],ls=ids.map(j=>lon[j]),ts=ids.map(j=>lat[j]);if(!Number.isFinite(ls.reduce((a,b)=>a+b,0)+ts.reduce((a,b)=>a+b,0))||Math.max(...ls)-Math.min(...ls)>5||Math.max(...ts)-Math.min(...ts)>5)continue;const q=[ls.reduce((a,b)=>a+b,0)/4,ts.reduce((a,b)=>a+b,0)/4],b=p(q);if(b&&Math.hypot(b[0]-(x*step+2.5),b[1]-(y*step+2.5))<.12)safe[i]=1;}
 return (x,y)=>{const cx=Math.floor(x/step),cy=Math.floor(y/step),i=cy*cols+cx;if(!safe[i])return exact(x,y);const fx=(x%step)/step,fy=(y%step)/step,j=i+cols;return [(lon[i]*(1-fx)+lon[i+1]*fx)*(1-fy)+(lon[j]*(1-fx)+lon[j+1]*fx)*fy,(lat[i]*(1-fx)+lat[i+1]*fx)*(1-fy)+(lat[j]*(1-fx)+lat[j+1]*fx)*fy];};
 }
 if(typeof module!=='undefined')module.exports={inverseMesh};root.AtlasInverseMesh=inverseMesh;
})(typeof self!=='undefined'?self:globalThis);
