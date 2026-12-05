import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const g=JSON.parse(readFileSync(new URL('../docs/data/desktop-geometry.json',import.meta.url),'utf8'));
test('geometry has explicit SI coordinates and provenance',()=>{
 assert.equal(g.units,'m');assert.equal(g.status,'illustrative-unmeasured');
 assert(g.case.size.length===3&&g.case.size.every(v=>Number.isFinite(v)&&v>0));
 const ids=new Set();
 for(const c of g.components){
  assert(!ids.has(c.id));ids.add(c.id);assert.equal(c.provenance,'assumed');
  for(const key of ['origin','size','rotationDegrees'])assert(c[key].length===3&&c[key].every(Number.isFinite));
  assert(c.rotationDegrees.every(v=>v===0),'rotated bounds not yet supported');
  assert(c.origin.every((v,i)=>v>=0&&c.size[i]>0&&v+c.size[i]<=g.case.size[i]+1e-9),c.id);
  assert(['upper','lower'].includes(c.zone));
 }
 for(const id of ['cpu','gpu','ram','ssd1','ssd2','board','psu','cooler','intake','exhaust'])assert(ids.has(id));
});
test('airflow topology connects ambient and internal zones',()=>{
 const zones=new Set(['ambient','lower','upper']);
 assert.equal(g.airflow.length,3);
 for(const edge of g.airflow){
  assert(zones.has(edge.from)&&zones.has(edge.to)&&edge.from!==edge.to);
  assert.equal(Math.hypot(...edge.direction),1);
  if(edge.fan)assert(g.components.some(c=>c.id===edge.fan));
 }
 assert.deepEqual(g.airflow.map(e=>[e.from,e.to]),[['ambient','lower'],['lower','upper'],['upper','ambient']]);
});
