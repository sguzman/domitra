// One request per worker; cancellation discards stale calculations.
export function runCompiler(p,{signal,archive,onProgress,model='ThermalMass',timeout=1800000}={}){
 return new Promise((resolve,reject)=>{
  if(signal?.aborted){reject(new Error('Cancelled'));return;}
  const worker=new Worker(new URL('./compiler-worker.mjs',import.meta.url),{type:'module'});
  let done=false;const finish=(error,value)=>{if(done)return;done=true;clearTimeout(timer);worker.terminate();signal?.removeEventListener('abort',abort);error?reject(error):resolve(value);};
  const abort=()=>finish(new Error('Cancelled'));
  const timer=setTimeout(()=>finish(new Error('Compiler timed out')),timeout);
  signal?.addEventListener('abort',abort,{once:true});
  worker.onmessage=({data})=>{if(data.id!==1)return;if(data.progress){onProgress?.(data.progress);return;}data.ok?finish(null,data):finish(new Error(data.error));};
  worker.onerror=e=>finish(new Error(e.message||'Compiler worker failed'));
  worker.postMessage({id:1,p:{...p},archive,model});
 });
}
