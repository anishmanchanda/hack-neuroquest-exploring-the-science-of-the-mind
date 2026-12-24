import {run,speed} from '../src/fibre.js';
const T=[10,15,20,25,30,33,35,36,37,38,39,40,41,42,44,47,50,55];
console.log('temps',T.join(' '));
for(const kv1 of [0,.005,.02]) for(const m of [.2,.1,.05,.03,.02,.015,.01,.005]) console.log('kv1',kv1,'myelin',m,T.map(t=>{const r=run({myelin:m,kv1,temp:t});return r.passed?(r.arrive[11]-r.arrive[10]).toFixed(2):'--'}).join(' '));
