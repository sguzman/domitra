import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const [head,...rows]=readFileSync(process.argv[2],'utf8').trim().split(/\r?\n/);
const keys=head.split(',').map(s=>s.replaceAll('"','').trim());
const data=rows.map(line=>Object.fromEntries(line.split(',').map((v,i)=>[keys[i],Number(v)])));
const near=(a,b,tol=1e-5)=>assert(Number.isFinite(a)&&Math.abs(a-b)<=tol,JSON.stringify({actual:a,expected:b,tol}));
const scenario=process.argv[3],low=scenario==='DesktopCoupledLowPower',throttle=scenario==='DesktopCoupledThrottle';
const cpuCap=low?45:120,gpuCap=low?25:55,ts=throttle?303.15:343.15,te=throttle?323.15:368.15;
const cache=scenario==="DesktopCoupledCache",io=scenario==="DesktopCoupledIO";
const pcie=16*(io?4:16)*128/130*.85/8,storage=io?40.96:1000;
let peakCPU=0,peakAC=0,minThermal=1,peakGops=0;
for(const r of data){
 const t=r['temperature[1]'],g=r['temperature[2]'];
 const ct=Math.max(0,Math.min(1,(te-t)/(te-ts))),gt=Math.max(0,Math.min(1,(363.15-g)/20));
 const cf=Math.min(1,ct,(cpuCap-25)/145),gf=Math.min(1,gt,(gpuCap-15)/335);
 near(r.cpuEffectiveGHz,4.5*cf);near(r.gpuEffectiveGHz,1.5*gf);
 near(r.cpuGops,r.active*Math.min(2000,864*cf,cache?8000:345.6));near(r.gpuGops,r.active*Math.min(30000,19500*gf,14040,io?pcie/.02:30000));
 near(r.cpuDramGBs,cache?0:r.cpuGops/8);near(r.gpuHostGBs,io?r.gpuGops*.02:0);near(r.pcieCeilingGBs,pcie);near(r.storageMBs,r.active*storage);near(r.storageW,2+2*r.active*storage/1000);near(r.storageTransferredMB,storage*Math.max(0,Math.min(600,r.time-60)),.5);near(r.ramW,8+8*Math.min(1,r.cpuDramGBs/43.2));
 near(r.cpuPackageW,25+145*r.cpuGops/864);near(r.gpuBoardW,15+335*r.gpuGops/19500);
 assert(r.cpuPackageW<=cpuCap+1e-6&&r.gpuBoardW<=gpuCap+1e-6);
 near(r.dcW,r.cpuPackageW+r.gpuBoardW+r.ramW+r.storageW+20+r.vrmLossW+r.fanHeat);
 near(r.acW,r.dcW/.88);near(r.psuLossW,r.acW-r.dcW);near(r.heatIn,r.acW);
 near(r.inputEnergy-r.outputEnergy,r.stored,.5);
 peakCPU=Math.max(peakCPU,t);peakAC=Math.max(peakAC,r.acW);minThermal=Math.min(minThermal,ct);peakGops=Math.max(peakGops,r.cpuGops);
}
assert(data.length>=91);near(data.at(-1).time,900);
assert(data.at(-1).cpuCompleted>0&&data.at(-1).gpuCompleted>0);
if(throttle)assert(minThermal<.4,'thermal feedback must constrain CPU throughput');
console.log(JSON.stringify({scenario,samples:data.length,peakCPU_C:peakCPU-273.15,peakAC,peakGops,minThermal,cpuCompleted:data.at(-1).cpuCompleted}));
