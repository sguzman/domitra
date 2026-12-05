import {defaults,temperature} from './thermal.mjs';
export function checkCompiler(omc,source){
 const evalOMC=command=>String(omc.omc_eval(command));
 const fail=message=>{throw new Error(message+'\n'+evalOMC('getErrorString()'));};
 const version=evalOMC('getVersion()');
 const cases=[];
 for(const P of [100,200]){
  const modified=source.replace('= 100 "Heat input"','= '+P+' "Heat input"');
  if(P!==100&&modified===source)throw Error('Parameter substitution failed');
  if(evalOMC('loadString('+JSON.stringify(modified)+')').trim()!=='true')fail('loadString failed');
  const result=evalOMC('simulate(ThermalMass, startTime=0, stopTime=3600, numberOfIntervals=60, tolerance=1e-8)');
  if(!/resultFile\s*=\s*"[^"]+"/.test(result))fail('simulate failed: '+result);
  const samples=[];
  for(const time of [0,1800,3600]){
   const raw=evalOMC('val(T, '+time+'.0)'),actual=Number(raw);
   const expected=temperature(time,{...defaults,P});
   if(!raw.trim()||!Number.isFinite(actual)||Math.abs(actual-expected)>=0.001)fail('Mismatch P='+P+' t='+time+' actual='+raw+' expected='+expected);
   samples.push({time,actual,expected,error:Math.abs(actual-expected)});
  }
  cases.push({P,samples});
  if(P===100&&evalOMC('deleteClass(ThermalMass)').trim()!=='true')fail('deleteClass failed');
 }
 return {version,cases};
}
