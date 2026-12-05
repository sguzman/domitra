// Runtime adapter. Compiler assets are obtained from upstream separately.
let omc;
async function init(){
 if(omc)return;
 const root=new URL('./compiler/',import.meta.url);
 const candidate=await import(new URL('omc/OpenModelicaCompiler.js',root).href);
 const wasm=await fetch(new URL('omc/OpenModelicaCompiler_bg.wasm',root));
 if(!wasm.ok)throw Error('Compiler assets unavailable: '+wasm.status);
 candidate.initSync({module:await wasm.arrayBuffer()});
 candidate.omc_set_env('OPENMODELICAHOME','/usr');
 if(!candidate.omc_init())throw Error('Compiler initialization failed');
 globalThis.__omcWasmBlob=file=>{try{const req=new XMLHttpRequest();req.open('GET',new URL('wasm-blobs/'+file,root),false);req.responseType='arraybuffer';req.send();return req.status===200?new Uint8Array(req.response):null;}catch{return null;}};
 candidate.omc_enable_wasm_blobs();omc=candidate;
}
self.onmessage=async({data:{id,p}})=>{
 try{
 await init();
 const response=await fetch('./models/ThermalMass.mo');if(!response.ok)throw Error('Model source unavailable');
 let source=await response.text();
 for(const k of ['C','G','P','Ta','T0']){
  if(!Number.isFinite(p[k]))throw Error('Invalid parameter '+k);
  const re=new RegExp('(parameter Real '+k+'\\([^\\n]*?\\) = )[-\\d.]+');
  if(!re.test(source))throw Error('Missing parameter '+k);
  source=source.replace(re,(_,prefix)=>prefix+String(p[k]));
 }
 const ev=s=>String(omc.omc_eval(s));
 ev('deleteClass(ThermalMass)');ev('getErrorString()');
 if(ev('loadString('+JSON.stringify(source)+')').trim()!=='true')throw Error(ev('getErrorString()'));
 const result=ev('simulate(ThermalMass, startTime=0, stopTime=3600, numberOfIntervals=60, tolerance=1e-8)');
 if(!/resultFile\s*=\s*"[^"]+"/.test(result))throw Error(result+' '+ev('getErrorString()'));
 const samples=Array.from({length:61},(_,i)=>{const t=i*60,raw=ev('val(T, '+t+'.0)'),v=Number(raw);if(!raw.trim()||!Number.isFinite(v))throw Error('Invalid solver result');return [t,v];});
 self.postMessage({id,ok:true,samples,version:ev('getVersion()').trim()});
 }catch(e){self.postMessage({id,ok:false,error:String(e)});}
};
