// Runtime adapter. Compiler assets are obtained from upstream separately.
import {compilerArchive} from './compiler-archive.mjs';
import {desktopSource,desktopColumns} from './desktop-model.mjs';
let omc;
async function init(archive,progress){
 if(omc)return;
 const root=new URL('./compiler/',import.meta.url);
 const assets=archive?await compilerArchive(archive):null;
 let candidate,wasm;
 if(assets){
  const moduleURL=URL.createObjectURL(new Blob([assets.get('omc/OpenModelicaCompiler.js')],{type:'text/javascript'}));
  try{candidate=await import(moduleURL);}finally{URL.revokeObjectURL(moduleURL);}
  wasm=assets.get('omc/OpenModelicaCompiler_bg.wasm');
 }else{
  progress('download',0,0);
  candidate=await import(new URL('omc/OpenModelicaCompiler.js',root).href);
  const response=await fetch(new URL('omc/OpenModelicaCompiler_bg.wasm',root));
  if(!response.ok)throw Error('Compiler assets unavailable: '+response.status);
  const total=Number(response.headers.get('content-length'))||0;
  if(response.body){
   const reader=response.body.getReader(),chunks=[];let loaded=0,last=0;
   while(true){const {done,value}=await reader.read();if(done)break;chunks.push(value);loaded+=value.byteLength;if(performance.now()-last>150){progress('download',loaded,total);last=performance.now();}}
   progress('download',loaded,total);wasm=new Uint8Array(loaded);let offset=0;for(const chunk of chunks){wasm.set(chunk,offset);offset+=chunk.byteLength;}
  }else wasm=await response.arrayBuffer();
 }
 progress('initialize');
 candidate.initSync({module:wasm});
 candidate.omc_set_env('OPENMODELICAHOME','/usr');
 if(!candidate.omc_init())throw Error('Compiler initialization failed');
 globalThis.__omcWasmBlob=file=>{if(assets)return assets.get('wasm-blobs/'+file)||null;try{const req=new XMLHttpRequest();req.open('GET',new URL('wasm-blobs/'+file,root),false);req.responseType='arraybuffer';req.send();return req.status===200?new Uint8Array(req.response):null;}catch{return null;}};
 candidate.omc_enable_wasm_blobs();omc=candidate;
}
self.onmessage=async({data:{id,p,archive,model='ThermalMass'}})=>{
 try{
 const progress=(stage,loaded=0,total=0)=>self.postMessage({id,progress:{stage,loaded,total}});
 await init(archive,progress);
 progress('model');
 if(!['ThermalMass','DesktopCoupled'].includes(model))throw Error('Unsupported model');
 const response=await fetch('./models/'+model+'.mo');if(!response.ok)throw Error('Model source unavailable');
 let source=await response.text();
 if(model==='DesktopCoupled')source=desktopSource(source,p);
 else for(const k of ['C','G','P','Ta','T0']){
  if(!Number.isFinite(p[k]))throw Error('Invalid parameter '+k);
  const re=new RegExp('(parameter Real '+k+'\\([^\\n]*?\\) = )[-\\d.]+');
  if(!re.test(source))throw Error('Missing parameter '+k);
  source=source.replace(re,(_,prefix)=>prefix+String(p[k]));
 }
 const ev=s=>String(omc.omc_eval(s));
 ev('deleteClass('+model+')');ev('getErrorString()');
 if(ev('loadString('+JSON.stringify(source)+')').trim()!=='true')throw Error(ev('getErrorString()'));
 progress('simulate');
 const desktop=model==='DesktopCoupled';
 const result=ev('simulate('+model+', startTime=0, stopTime='+(desktop?900:3600)+', numberOfIntervals='+(desktop?90:60)+', tolerance=1e-8)');
 if(!/resultFile\s*=\s*"[^"]+"/.test(result))throw Error(result+' '+ev('getErrorString()'));
 progress('results');
 const columns=desktop?desktopColumns:['T'];
 const samples=Array.from({length:desktop?91:61},(_,i)=>{const t=i*(desktop?10:60);return [t,...columns.map(k=>{const raw=ev('val('+k+', '+t+'.0)'),v=Number(raw);if(!raw.trim()||!Number.isFinite(v))throw Error('Invalid solver result '+k+' at '+t);return v;})];});
 self.postMessage({id,ok:true,samples,columns,model,version:ev('getVersion()').trim()});
 }catch(e){self.postMessage({id,ok:false,error:String(e)});}
};
