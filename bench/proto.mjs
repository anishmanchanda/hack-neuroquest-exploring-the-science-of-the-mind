import {speed,blockTemp} from '../src/fibre.js';
const ref={5.7:23,7.3:33,8.7:42.8,10:50.5,11.5:58.5,12.8:64.9,14:71.3,15:78,16:84.3};
console.log(Object.keys(ref).map(d=>d+': '+speed({fibre:+d,temp:36}).toFixed(1)+'/'+ref[d]).join('  '));
for(const m of [1,.1,.03,.02]) for(const kv1 of [0,.05,.3]) console.log('myelin',m,'kv1',kv1,'bare:', [0,1,3,5,8,12,20,40].map(b=>b+'→'+blockTemp({myelin:m,bare:b,kv1},15,60,.05).toFixed(1)).join('  '));
