import test from 'node:test';import assert from 'node:assert/strict';
import {runCompiler} from '../docs/compiler-client.mjs';
test('serializes requests and reuses initialized worker across models and parameter changes',async()=>{
 const instances=[];globalThis.Worker=class{constructor(){instances.push(this);this.messages=[];}postMessage(m){this.messages.push(m);}terminate(){this.terminated=true;}};
 try{
 const p={cpuLimit:120};const first=runCompiler(p,{model:'DesktopCoupled'});p.cpuLimit=45;
 const second=runCompiler(p,{model:'DesktopCoupled'});const third=runCompiler({P:200});
 assert.equal(instances.length,1);const w=instances[0];assert.equal(w.messages.length,1);assert.equal(w.messages[0].p.cpuLimit,120);
 for(const promise of [first,second,third]){const m=w.messages.at(-1);w.onmessage({data:{id:m.id,ok:true,model:m.model}});await promise;}
 assert.equal(w.messages[1].p.cpuLimit,45);assert.equal(w.messages[2].model,'ThermalMass');assert.equal(instances.length,1);assert(!w.terminated);
 }finally{delete globalThis.Worker;}
});
