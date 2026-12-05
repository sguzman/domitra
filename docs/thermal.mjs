export const defaults = Object.freeze({C:5000,G:5,P:100,Ta:25,T0:40});
export function temperature(t,{C,G,P,Ta,T0}) {
  if (![t,C,G,P,Ta,T0].every(Number.isFinite) || t<0 || C<=0 || G<=0 || P<0) throw new RangeError("Invalid physical parameters");
  const equilibrium=Ta+P/G;
  return equilibrium+(T0-equilibrium)*Math.exp(-G*t/C);
}
export function trace(p,duration=3600,steps=120) {
  if(!Number.isFinite(duration)||duration<0||!Number.isInteger(steps)||steps<1) throw new RangeError("Invalid sampling");
  return Array.from({length:steps+1},(_,i)=>{const t=duration*i/steps;return [t,temperature(t,p)];});
}
