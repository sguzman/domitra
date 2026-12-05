import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {defaults,temperature,trace} from '../docs/thermal.mjs';
test('initial condition and equilibrium',()=>{assert.equal(temperature(0,defaults),40);assert.ok(Math.abs(temperature(1e6,defaults)-45)<1e-10);});
test('zero input cools; one time constant reduces deviation by e',()=>{const p={...defaults,P:0};assert.ok(Math.abs(temperature(p.C/p.G,p)-(25+15/Math.E))<1e-10);assert.ok(temperature(3600,p)<40);});
test('constant equilibrium and invalid inputs',()=>{assert.equal(temperature(120,{...defaults,T0:45}),45);assert.throws(()=>temperature(1,{...defaults,C:0}),RangeError);assert.throws(()=>temperature(-1,defaults),RangeError);});
test('trace includes both endpoints and is monotonic',()=>{const a=trace(defaults);assert.equal(a.length,121);assert.equal(a[0][0],0);assert.equal(a.at(-1)[0],3600);assert.ok(a.every((s,i)=>i===0||s[1]>=a[i-1][1]));});
test('catalog sources exist and demo is explicitly synthetic',()=>{const entries=JSON.parse(readFileSync(new URL('../docs/catalog.json',import.meta.url)));assert.equal(entries.length,1);for(const e of entries){assert.equal(e.status,'synthetic');assert.ok(existsSync(new URL('../'+e.source,import.meta.url)));}});
