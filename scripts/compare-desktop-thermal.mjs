import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
// OpenModelica CSV array names contain brackets but no commas for 1-D arrays.
const [head,...rows]=readFileSync(process.argv[2],'utf8').trim().split(/\r?\n/);
const keys=head.split(',').map(s=>s.replaceAll('"','').trim());
const data=rows.map(line=>Object.fromEntries(line.split(',').map((v,i)=>[keys[i],Number(v)])));
const near=(a,b,tol)=>assert(Number.isFinite(a)&&Math.abs(a-b)<=tol,JSON.stringify({actual:a,expected:b,tol}));
const scenario=process.argv[3],idle=scenario==='DesktopThermalIdle',passive=scenario==='DesktopThermalPassive';
const capacities=[100,250,45,400,30,30,300], ambient=298.15, p=idle?0:259;
const dynamic=scenario==="DesktopThermalFan"||scenario==="DesktopThermalRestricted";
const resistance=scenario==="DesktopThermalRestricted"?120000:30000;
let maxResidual=0,peakCPU=ambient,peakRPM=0;
for(const r of data){
 const temps=capacities.map((_,i)=>r['temperature['+(i+1)+']']);
 assert(temps.concat(r.lower,r.upper).every(v=>Number.isFinite(v)&&v>=ambient-0.0001));
 const stored=temps.reduce((s,v,i)=>s+capacities[i]*(v-ambient),0)+80*(r.lower+r.upper-2*ambient);
 near(r.stored,stored,0.001);
 if(!dynamic)near(r.inputEnergy,p*Math.max(0,Math.min(600,r.time-60)),0.5);
 const rpm=400+1400*Math.max(0,Math.min(1,(Math.max(temps[0],temps[1])-313.15)/30));
 const flow=dynamic?rpm/1800*0.045/Math.sqrt(1+resistance*0.045**2/40):passive?0:0.025;
 near(r.massFlow,flow,1e-7);
 if(dynamic){near(r.fanRPM,rpm,0.001);near(r.fanHeat,8*(rpm/1800)**3,1e-5);near(r.heatIn,254*r.active+r.fanHeat,1e-5);peakRPM=Math.max(peakRPM,r.fanRPM);}
 near(r.heatOut,(flow*1005)*(r.upper-ambient)+2*(r.upper+r.lower-2*ambient),0.0001);
 const residual=Math.abs(r.inputEnergy-r.outputEnergy-r.stored);
 maxResidual=Math.max(maxResidual,residual);near(residual,0,0.5);
 if(idle)for(const t of temps.concat(r.lower,r.upper))near(t,ambient,0.0001);
 peakCPU=Math.max(peakCPU,temps[0]);
}
assert(data.length>=91);near(data.at(-1).time,900,1e-6);
if(!idle){assert(peakCPU>ambient+1);assert(data.at(-1)['temperature[1]']<peakCPU);}
console.log(JSON.stringify({scenario,samples:data.length,peakCPU_C:peakCPU-273.15,maxEnergyResidualJ:maxResidual,peakRPM}));
