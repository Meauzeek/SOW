const scripts=new Map();
export function loadScript(url){if(!scripts.has(url))scripts.set(url,new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=url;s.onload=resolve;s.onerror=()=>{scripts.delete(url);s.remove();reject(Error('组件载入失败，请重试'));};document.head.append(s);}));return scripts.get(url);}
export async function compressedResponse(url,fetcher=fetch,options={}){
 if(typeof DecompressionStream!=='undefined'&&/^data\/(territories\.geojson|cities-part-\d+\.json|coast-[\w_]+\.geojson|elevation-(surface|bed)\.f32|lakes\.geojson|ice\.geojson)$/.test(url)){
  try{const r=await fetcher(url+'.gz',options);if(r.ok&&r.body){const bytes=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();return new Response(bytes);}}catch(e){if(options.signal?.aborted)throw e;}
 }
 return fetcher(url,options);
}
