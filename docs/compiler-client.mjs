// Keep a single initialized compiler for the page. Serialize requests because
// OpenModelica has shared mutable state. Parameter edits never destroy it.
let worker=null,active=null,queue=[],serial=0;
function pump(){
 if(active||!queue.length)return;
 const job=queue.shift();if(job.done){pump();return;}
 active=job;
 try{
 if(!worker){
  worker=new Worker(new URL('./compiler-worker.mjs',import.meta.url),{type:'module'});
  worker.onmessage=({data})=>{
   if(!active||data.id!==active.id)return;
   if(data.progress){if(!active.done)active.onProgress?.(data.progress);return;}
   const finished=active;active=null;clearTimeout(finished.timer);
   if(data.ok)finished.finish(null,data);else finished.finish(new Error(data.error));
   pump();
  };
  worker.onerror=e=>reset(new Error(e.message||'Compiler worker failed'));
 }
 job.timer=setTimeout(()=>reset(new Error('Compiler timed out')),job.timeout);
 worker.postMessage({id:job.id,p:job.p,model:job.model});
 }catch(e){reset(e);}
}
function reset(error){
 const job=active;active=null;worker?.terminate();worker=null;
 if(job){clearTimeout(job.timer);job.finish(error);}
 pump();
}
export function runCompiler(p,{signal,archive,onProgress,model='ThermalMass',timeout=1800000}={}){
 if(archive)return runArchive(p,{signal,archive,onProgress,model,timeout});
 return new Promise((resolve,reject)=>{
  if(signal?.aborted){reject(new Error('Cancelled'));return;}
  const job={id:++serial,p:{...p},model,onProgress,timeout,done:false};
  const abort=()=>{if(active===job){reset(new Error('Cancelled'));}else{queue=queue.filter(x=>x!==job);job.finish(new Error('Cancelled'));}};
  job.finish=(error,value)=>{if(job.done)return;job.done=true;signal?.removeEventListener('abort',abort);error?reject(error):resolve(value);};
  signal?.addEventListener('abort',abort,{once:true});queue.push(job);pump();
 });
}
// One request per worker; cancellation discards stale calculations.
function runArchive(p,{signal,archive,onProgress,model='ThermalMass',timeout=1800000}={}){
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
