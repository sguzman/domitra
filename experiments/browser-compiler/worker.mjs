import * as omc from './omc/OpenModelicaCompiler.js';
import {checkCompiler} from './check.mjs';
try{
 const wasm=await fetch('./omc/OpenModelicaCompiler_bg.wasm');
 if(!wasm.ok)throw Error('WASM download '+wasm.status);
 omc.initSync({module:await wasm.arrayBuffer()});
 omc.omc_set_env('OPENMODELICAHOME','/usr');
 if(!omc.omc_init())throw Error('omc_init failed');
 globalThis.__omcWasmBlob=file=>{try{
  const req=new XMLHttpRequest();req.open('GET',new URL('./wasm-blobs/'+file,import.meta.url),false);req.responseType='arraybuffer';req.send();return req.status===200?new Uint8Array(req.response):null;
 }catch{return null;}};
 omc.omc_enable_wasm_blobs();
 const model=await fetch('./ThermalMass.mo');if(!model.ok)throw Error('Model download '+model.status);
 postMessage({ok:true,isolated:self.crossOriginIsolated,...checkCompiler(omc,await model.text())});
}catch(e){postMessage({ok:false,error:String(e),stack:e.stack});}
