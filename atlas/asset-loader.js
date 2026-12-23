const scripts=new Map();
export function loadScript(url){if(!scripts.has(url))scripts.set(url,new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=url;s.onload=resolve;s.onerror=()=>{scripts.delete(url);s.remove();reject(Error('组件载入失败，请重试'));};document.head.append(s);}));return scripts.get(url);}
export async function compressedResponse(url,fetcher=fetch,options={}){
 const {onProgress,...init}=options;
 async function request(path){
  const r=await fetcher(path,init);
  if(!onProgress||!r.ok||!r.body)return r;
  onProgress();
  const body=r.body.pipeThrough(new TransformStream({transform(chunk,controller){onProgress();controller.enqueue(chunk);}}));
  return new Response(body,{status:r.status,headers:r.headers});
 }
 if(typeof DecompressionStream!=='undefined'&&/^data\/(territories\.geojson|cities-part-\d+\.json|coast-[\w_]+\.geojson|elevation-(surface|bed)\.f32|lakes\.geojson|ice\.geojson)$/.test(url)){
  try{const r=await request(url+'.gz');if(r.ok&&r.body){const bytes=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();return new Response(bytes);}}catch(e){if(options.signal?.aborted)throw e;}
 }
 return request(url);
}
