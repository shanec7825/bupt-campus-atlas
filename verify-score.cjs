/* Deterministic DOM / Web Audio contract tests, not a browser or audio emulator. */
const fs = require('node:fs'), assert = require('node:assert/strict'), vm = require('node:vm');
const script = fs.readFileSync('dist/campus-score.js','utf8');
const markup = fs.readFileSync('dist/index.html','utf8');
const flush = () => new Promise(resolve => setImmediate(resolve));
const key = 'bupt-atlas:score:volume:v1';
assert.match(markup, /<script defer src="campus-score\.js\?/);
assert.match(markup, /id="scoreToggle" aria-pressed="false"/);
assert.match(markup, /id="scorePanel" hidden/);
assert.match(markup, /id="scoreVolume" type="range" min="0" max="100"/);
assert.doesNotMatch(script, /https?:\/\/|XMLHttpRequest|setInterval/);
assert.doesNotMatch(markup, /<audio|<source [^>]*\.mp3|href="[^"]*\.mp3"/);
for (const track of ['day','dusk']) {
 const path = 'dist/music/arcade-'+track+'.mp3';
 assert(fs.statSync(path).size < 1150000);
}
function rig({blocked=false,day=true,supported=true,store={},hold=false,failed=false,padding=0,offline=true}={}) {
 const events=[], fetches=[], contexts=[], timers=new Map(), pending=[];
 let id=0, observer;
 class Node {
  constructor(tagName='BUTTON'){Object.assign(this,{attrs:{},listeners:{},tagName});}
  setAttribute(k,v){this.attrs[k]=v;}
  removeAttribute(k){delete this.attrs[k];}
  addEventListener(name,fn){(this.listeners[name]??=[]).push(fn);}
  dispatch(name,e={}) {for(const fn of this.listeners[name]||[])fn({target:this,...e});}
  focus(){document.activeElement=this;}
  blur(){document.activeElement=null;}
 }
 const el=Object.fromEntries([...markup.matchAll(/id="((?:score\w+|campusScore|lighting))"/g)]
    .map(([,id])=>[id,new Node(id==='scoreVolume'?'INPUT':'BUTTON')]));
 el.scorePanel.hidden=true;
 el.campusScore.contains = x=>Object.values(el).includes(x);
 const window=new Node('WINDOW'),document=new Node('DOCUMENT');
 document.hidden=false;
 document.body={classList:{contains:k=>k==='day'&&day}};
 document.getElementById=id=>el[id];
 class MutationObserver {
  constructor(cb){observer=cb;}
  observe(o,options){assert.equal(o,document.body);assert.equal(options.attributeFilter[0],'class');}
 }
 class Gain {
  constructor() {
   const history = this.history=[];
   this.gain = {
    value:1,
    setTargetAtTime(v,t,tau){history.push(['target',v,t,tau]);this.value=v;},
    setValueAtTime(v,t){history.push(['set',v,t]);this.value=v;},
    cancelScheduledValues(t){history.push(['cancel',t]);},
   };
  }
  connect(n){this.output=n;}
 }
 function decodeAudioData(array) {
  const frames = 108.5 * 24000 + padding;
  assert.equal(array.byteLength,24);
  return Promise.resolve({sampleRate:24000,length:frames,duration:frames/24000,numberOfChannels:2});
 }
 class AudioContext {
  constructor() {
   Object.assign(this,{state:'suspended',currentTime:1.2,destination:{},sources:[],gains:[],decodeAudioData});
   contexts.push(this);
  }
  createGain(){const gain=new Gain();this.gains.push(gain);return gain;}
  createBufferSource(){
   const source={connect(n){this.output=n;},start(when,offset){assert.equal(this.scheduled,undefined);this.scheduled=[when,offset];}};
   this.sources.push(source);return source;
  }
  resume(){events.push('resume');this.state='running';return Promise.resolve();}
  suspend(){events.push('suspend');this.state='suspended';return Promise.resolve();}
 }
 if(supported)window.AudioContext=AudioContext;
 if(offline)window.OfflineAudioContext=class {
  constructor(ch,n,hz){assert.equal(hz,24000);this.decodeAudioData=decodeAudioData;}
 };
 const cfg={failed,hold};
 const fetch=(url,o)=>{
  assert.equal(o.mode,'same-origin');assert.equal(o.credentials,'same-origin');
  events.push('fetch');fetches.push(url);
  const result = {ok:!cfg.failed,status:cfg.failed?404:200,arrayBuffer:async()=>new ArrayBuffer(24)};
  if(!cfg.hold)return Promise.resolve(result);
  return new Promise(resolve=>pending.push(()=>resolve(result)));
 };
 const localStorage = {
  getItem(k) {if(blocked)throw new Error('Storage blocked');return store[k]??null;},
  setItem(k,v){if(blocked)throw new Error('Storage blocked');store[k]=v;},
 };
 vm.runInNewContext(script,{document,window,localStorage,MutationObserver,fetch,AbortController,
  setTimeout(fn,ms){timers.set(++id,{fn,ms});return id;},clearTimeout(i){timers.delete(i);}});
 return {el,document,window,contexts,events,fetches,store,cfg,
  click:()=>el.scoreToggle.dispatch('click'),
  flushTimers(upper=181){for(const [k,t] of timers)if(t.ms<=upper){timers.delete(k);t.fn();}},
  resolve(){while(pending.length)pending.shift()();},
  dawn(v){day=v;observer();},
  hidden(v){document.hidden=v;document.dispatch('visibilitychange');},
 };
}
async function tests() {
 const r=rig({store:{'another-setting':'safe'}});
 const {scoreToggle:b,scoreOptions:o,scoreLevel:level,scorePanel:p,scoreVolume:s,scoreScene:q}=r.el;
 assert.equal(level.textContent,'46%');assert.equal(q.textContent,'白昼 · 木弦');
 assert.equal(r.contexts.length,0);assert.equal(r.fetches.length,0);
 o.dispatch('click');assert.equal(p.hidden,false);assert.equal(o.attrs['aria-expanded'],'true');
 s.value='39';s.dispatch('input');assert.equal(level.textContent,'39%');assert.equal(r.store[key],'39');
 s.focus();r.document.dispatch('keydown',{key:'Escape'});assert(p.hidden);assert.equal(r.document.activeElement,o);
 o.dispatch('click');r.document.dispatch('pointerdown',{target:s});assert(!p.hidden);
 r.document.dispatch('pointerdown',{target:{}});assert(p.hidden);
 s.focus();s.dispatch('pointerup');assert.equal(r.document.activeElement,null);
 let stopped=false;b.dispatch('mousedown',{button:0,preventDefault(){stopped=true;}});assert(stopped);
 assert.equal(r.contexts.length,0);
 r.click();assert.equal(b.attrs['aria-busy'],'true');assert.equal(r.events[0],'resume');
 await flush();
 assert.deepEqual(r.fetches,['music/arcade-day.mp3','music/arcade-dusk.mp3']);
 assert.equal(b.attrs['aria-pressed'],'true');assert.equal(b.attrs['aria-busy'],'false');
 const ctx=r.contexts[0], [master,intro,day,dusk]=ctx.gains, [first,second]=ctx.sources;
 assert.equal(ctx.sources.length,2);assert.equal(master.gain.value,.39);
 assert.deepEqual(first.scheduled,second.scheduled);
 assert.equal(intro.history[0][2],first.scheduled[0]);
 for (const source of ctx.sources) {
  assert.equal(source.loop,true);assert.equal(source.loopStart,.25);assert.equal(source.loopEnd,108.25);
  assert.equal(source.scheduled[1],.25);
 }
 assert.equal(day.gain.value,1);assert.equal(dusk.gain.value,0);
 r.dawn(false);assert.equal(q.textContent,'黄昏 · 琴铃');
 assert.deepEqual(day.history.at(-1),['target',0,1.2,.47]);
 assert.deepEqual(dusk.history.at(-1),['target',1,1.2,.47]);
 for(let i=0;i<60;i++)r.dawn(i%2===1);
 assert.equal(day.gain.value,1);assert.equal(dusk.gain.value,0);
 assert.equal(ctx.sources.length,2);assert.equal(r.fetches.length,2);
 s.value='90';s.dispatch('input');assert.equal(master.gain.value,.9);
 r.hidden(true);assert.equal(ctx.state,'suspended');assert.equal(master.gain.value,0);
 r.hidden(false);await flush();assert.equal(ctx.state,'running');assert.equal(master.gain.value,.9);
 r.window.dispatch('pagehide');assert.equal(ctx.state,'suspended');
 r.window.dispatch('pageshow');await flush();assert.equal(ctx.state,'running');
 r.click();r.flushTimers();assert.equal(ctx.state,'suspended');
 r.hidden(true);r.hidden(false);await flush();assert.equal(ctx.state,'suspended');
 for(let i=0;i<101;i++)r.click();
 r.flushTimers();await flush();assert.equal(ctx.state,'running');assert.equal(r.contexts.length,1);
 assert.equal(ctx.sources.length,2);assert.equal(r.fetches.length,2);
 const reload=rig({store:r.store});
 assert.equal(reload.el.scoreVolume.value,'90');assert.equal(reload.contexts.length,0);
 assert.equal(r.store['another-setting'],'safe');
 const privateMode=rig({blocked:true,day:false,padding:1152,offline:false});
 privateMode.click();await flush();
 assert.equal(privateMode.contexts[0].gains[3].gain.value,1);
 assert.equal(privateMode.contexts[0].sources[0].loopStart,.274);
 privateMode.el.scoreVolume.value='74';privateMode.el.scoreVolume.dispatch('input');
 assert.equal(privateMode.el.scoreLevel.textContent,'74%');
 const fast=rig({hold:true});
 fast.click();fast.click();fast.resolve();await flush();fast.flushTimers();
 assert.equal(fast.contexts[0].sources.length,0);assert.equal(fast.contexts[0].state,'suspended');
 fast.click();await flush();assert.equal(fast.fetches.length,2);assert.equal(fast.contexts[0].sources.length,2);
 const away=rig({hold:true});away.click();away.hidden(true);away.resolve();await flush();
 assert.equal(away.contexts[0].sources.length,0);
 away.dawn(false);away.hidden(false);await flush();
 assert.equal(away.contexts[0].gains[3].gain.value,1);
 const error=rig({failed:true});error.click();await flush();
 assert.equal(error.el.scoreToggle.attrs['aria-pressed'],'false');
 assert.equal(error.contexts[0].state,'suspended');assert('data-error' in error.el.campusScore.attrs);
 error.cfg.failed=false;error.click();await flush();assert.equal(error.contexts[0].sources.length,2);
 assert(!('data-error' in error.el.campusScore.attrs));
 const unsupported=rig({supported:false});unsupported.click();await flush();
 assert.equal(unsupported.fetches.length,0);assert.equal(unsupported.el.scoreToggle.attrs['aria-pressed'],'false');
 console.log('Score DOM/WebAudio contract: opt-in, same-origin pair, 108 s loops, day/dusk, level, keyboard, rapid clicks, visibility, reload and errors OK');
}
tests().catch(error=>{console.error(error);process.exitCode=1;});
