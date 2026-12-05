import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const [head,...rows]=readFileSync(process.argv[2],'utf8').trim().split(/\r?\n/);
const keys=head.split(',').map(s=>s.replaceAll('"','').trim());
const data=rows.map(line=>Object.fromEntries(line.split(',').map((v,i)=>[keys[i],Number(v)])));
const near=(a,b,tol=1e-5)=>{assert(Number.isFinite(a)&&Math.abs(a-b)<=tol,JSON.stringify({actual:a,expected:b,tol}));};
const idle=25/0.9+15+8+2+20+5;
const load=120/0.9+55+12+4+20+5;
for(const r of data){
  const t=r.time;
  assert(Number.isFinite(t));
  const active=r.active;
  assert(active===0||active===1);
  if(t<59.999||t>660.001)near(active,0);
  if(t>60.001&&t<659.999)near(active,1);
  near(r.cpuPackage,active?120:25);
  near(r.gpuBoard,active?55:15);
  near(r.dcPower,active?load:idle);
  near(r.acPower,r.dcPower/0.88);
  near(r.psuLoss,r.acPower-r.dcPower);
  near(r.energyAC,r.energyDC+r.energyPSULoss,0.02);
  near(r.energyWh,r.energyAC/3600);
  const elapsedLoad=Math.max(0,Math.min(600,t-60));
  near(r.energyAC,(idle*(t-elapsedLoad)+load*elapsedLoad)/0.88,0.2);
  assert(r.cpuUnservedPower>=-1e-8&&r.gpuUnservedPower>=-1e-8);
}
near(data.at(-1).time,900);
assert(data.length>=91);
console.log(JSON.stringify({samples:data.length,idleWallW:idle/0.88,loadedWallW:load/0.88,finalWh:data.at(-1).energyWh,conservation:"passed"}));
