const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
const source = fs.readFileSync('shared/learner-profile.js', 'utf8');
const code = source.slice(source.indexOf('  const answerSpeechEnabled='), source.indexOf('  const memory ='));
const flush = async () => { for (let i=0;i<12;i++) await new Promise(r=>setTimeout(r,2)); };
function setup({playing=true, saveData=false, muted=false, fail=false, hold=false, blocked=false, neverStart=false, stalledSpeech=false, fastStartTimeout=false, size=128, page='grade/lop2/gsunit8.html'}={}) {
  const requests=[], audio=[], events=[], revoked=[], windowEvents={}, documentEvents={};
  const surface={closest:()=>null,getClientRects:()=>[{}]};
  const document={hidden:false,baseURI:new URL(page,'https://lesson.test/').href,documentElement:{dataset:{}},querySelectorAll:()=>playing?[surface]:[],
    addEventListener:(name,fn)=>{(documentEvents[name] ||= []).push(fn);},dispatchEvent:e=>events.push(e.detail)};
  class Media { constructor(src){this.src=src;this.volume=1;audio.push(this);}play(){if(!neverStart)this.onplaying?.();return hold?new Promise((resolve,reject)=>this.reject=reject):Promise.resolve();}pause(){this.paused=true;}removeAttribute(){this.src='';}load(){} }
  class MediaURL extends URL { static createObjectURL(){return 'blob:lesson-'+Math.random();}static revokeObjectURL(url){revoked.push(url);} }
  const window={DanhLearningEffects:{soundEnabled:()=>!muted},DanhYoungSpeech:{configure:u=>{u.rate=window.DanhGameFlow.isPlaying()?.95:.5;}},
    speechSynthesis:{getVoices:()=>[{lang:'en-GB'}],cancelled:0,cancel(){this.cancelled++;},speak(u){window.utterance=u;if(!stalledSpeech)u.onend?.();}},SpeechSynthesisUtterance:function(text){this.text=text;},
    addEventListener:(name,fn)=>{(windowEvents[name] ||= []).push(fn);}};
  const navigator={onLine:true,connection:{saveData,addEventListener(){}}};
  const network={blocked};
  const ctx={window,document,navigator,URL:MediaURL,base:new URL('https://lesson.test/'),Audio:Media,Image:class{decode(){return Promise.resolve();}},Blob,AbortController,
    CustomEvent:class{constructor(type,{detail}){this.type=type;this.detail=detail;}},
    setTimeout:(fn,ms)=>{const t=setTimeout(fn,fastStartTimeout&&ms===5000?15:ms);t.unref();return t;},clearTimeout,
    fetch:async(url,opts)=>{requests.push({url,opts});if(fail)throw Error('offline');if(network.blocked)return new Promise((resolve,reject)=>opts.signal.addEventListener('abort',()=>reject(Error('aborted')),{once:true}));return new Response(new Uint8Array(size),{headers:{'content-length':String(size)}});}};
  vm.runInNewContext(fs.readFileSync('shared/young-learner-speech.js','utf8'),ctx);
  vm.runInNewContext(code,ctx);
  return {window,document,navigator,network,requests,audio,events,revoked,windowEvents,documentEvents,setPlaying:v=>playing=v};
}

test('prepares current + two next silently, deduplicates, and preserves grade 2 playback settings', async()=>{
  const s=setup();s.window.DanhGameFlow.prepare(['apple','pear','plum','not queued']);await flush();
  assert.equal(s.requests.length,3);assert.equal(s.audio.length,0);assert.equal(s.events.length,0);
  assert.equal(s.window.DanhGameFlow.stats.ready,3);
  s.window.DanhGameFlow.prepare(['apple','pear','plum']);await flush();assert.equal(s.requests.length,3);
  const result=s.window.DanhAnswerSpeech.listen('pear'),a=s.audio.at(-1);
  assert.match(a.src,/^blob:/);assert.equal(a.playbackRate,.85);assert.equal(a.preservesPitch,true);
  a.onended();await result;assert.equal(s.requests.length,3);
  assert.deepEqual(s.events.map(e=>e.state),['playing','ended']);
  s.setPlaying(false);const slow=s.window.DanhAnswerSpeech.listen('apple');assert.equal(s.audio.at(-1).playbackRate,.85);s.audio.at(-1).onended();await slow;
});

test('grade 2 game and study TTS use the same slow reading', async()=>{
  const s=setup();await s.window.DanhAnswerSpeech.say('apple',{preferSpeech:true});assert.equal(s.window.utterance.rate,.82);
  s.setPlaying(false);await s.window.DanhAnswerSpeech.say('apple',{preferSpeech:true});assert.equal(s.window.utterance.rate,.82);
});

test('manual listening preserves pitch and plays preslowed library words at file speed', async()=>{
  const s=setup({playing:false,page:'grade/lop3/unit1.html'});
  for(const text of ['playground','Is there a playground?']){
    const result=s.window.DanhAnswerSpeech.listen(text);
    const player=s.audio.at(-1);
    assert.equal(player.playbackRate,text === 'playground' ? 1 : .85);
    assert.equal(player.preservesPitch,true);
    player.onended();
    await result;
  }
});

test('grade 2 vocabulary cards slow recordings and device speech during study', async()=>{
  const s=setup({playing:false});
  const result=s.window.DanhAnswerSpeech.listen('apple',{vocabulary:true});
  const player=s.audio.at(-1);
  assert.equal(player.playbackRate,.70);
  assert.equal(player.preservesPitch,true);
  player.onended();
  await result;
  await s.window.DanhAnswerSpeech.say('apple',{manual:true,vocabulary:true,preferSpeech:true});
  assert.equal(s.window.utterance.rate,.72);
  s.setPlaying(true);
  const game=s.window.DanhAnswerSpeech.listen('apple',{vocabulary:true});
  assert.equal(s.audio.at(-1).playbackRate,.70);
  s.audio.at(-1).onended();
  await game;
});

test('device speech uses a natural English voice at full volume without the young learner helper', async()=>{
  const {window}=setup({playing:false});
  delete window.DanhYoungSpeech;
  window.speechSynthesis.getVoices=()=>[
    {lang:'vi-VN',name:'Vietnamese'},
    {lang:'en-GB',name:'UK basic'},
    {lang:'en_GB',name:'UK Natural'}
  ];
  const text='Is there a playground? Yes, there is.';
  await window.DanhAnswerSpeech.say(text,{preferSpeech:true});
  assert.equal(window.utterance.text,text);
  assert.equal(window.utterance.voice.name,'UK Natural');
  assert.equal(window.utterance.volume,1);
  assert.equal(window.utterance.pitch,1);
});

test('save-data, hidden/offline and mute do not start speculative audio or automatic speech', async()=>{
  for(const kind of ['saveData','hidden','offline','muted']){
    const s=setup({saveData:kind==='saveData',muted:kind==='muted'});
    if(kind==='hidden')s.document.hidden=true;if(kind==='offline')s.navigator.onLine=false;
    s.window.DanhGameFlow.prepare(['apple','pear']);await flush();assert.equal(s.requests.length,0,kind);assert.equal(s.audio.length,0);
    s.window.DanhAnswerSpeech.prepare(['apple','pear']);await flush();assert.equal(s.requests.length,0,kind);assert.equal(s.audio.length,0);
    if(kind==='hidden'||kind==='muted')assert.equal(s.window.DanhAnswerSpeech.say('apple'),false);
  }
});

test('failed warming never blocks direct playback; late rejection cannot restart stopped speech', async()=>{
  const s=setup({fail:true,hold:true});s.window.DanhGameFlow.prepare(['apple']);await flush();assert.equal(s.window.DanhGameFlow.stats.ready,0);
  const result=s.window.DanhAnswerSpeech.listen('apple');const a=s.audio[0];assert.match(a.src,/\/answer-audio\/.+\.mp3$/);
  s.window.DanhAnswerSpeech.stop();a.reject(Error('interrupted'));await result;await flush();
  assert.equal(s.audio.length,1);assert.equal(s.window.utterance,undefined);assert(!s.events.some(e=>e.state==='error'));
});

test('stalled audio falls back to speech without keeping the game waiting', async()=>{
  const s=setup({neverStart:true,hold:true,fastStartTimeout:true});
  const result=s.window.DanhAnswerSpeech.say('apple');
  await new Promise(resolve=>setTimeout(resolve,40));
  assert.equal(await result,true);
  assert.equal(s.audio[0].paused,true);
  assert.equal(s.window.utterance.text,'apple');
});

test('audio that starts is allowed to finish before the game continues', async()=>{
  const s=setup({hold:true,fastStartTimeout:true});
  let complete=false;
  const result=s.window.DanhAnswerSpeech.say('apple').then(()=>{complete=true;});
  await new Promise(resolve=>setTimeout(resolve,40));
  assert.equal(complete,false);
  s.audio[0].onended();
  await result;
  assert.equal(complete,true);
});

test('device speech that never starts releases the learning round', async()=>{
  const s=setup({stalledSpeech:true,fastStartTimeout:true});
  const result=s.window.DanhAnswerSpeech.say('apple',{preferSpeech:true});
  const before=s.window.speechSynthesis.cancelled;
  await new Promise(resolve=>setTimeout(resolve,40));
  assert.equal(await result,true);
  assert.equal(s.window.speechSynthesis.cancelled,before+1);
});

test('cache is bounded and page exit releases blob URLs', async()=>{
  const s=setup({size:300000});
  for(let i=0;i<18;i+=3){s.window.DanhGameFlow.prepare([`word ${i}`,`word ${i+1}`,`word ${i+2}`]);await flush();}
  assert(s.window.DanhGameFlow.stats.bytes<=2*1024*1024);assert(s.window.DanhGameFlow.stats.ready<=12);assert(s.revoked.length>0);
  for(const fn of s.windowEvents.pagehide)fn();assert.equal(s.window.DanhGameFlow.stats.ready,0);assert.equal(s.window.DanhGameFlow.stats.bytes,0);
});

test('only two background downloads run; hiding aborts pending work and allows a later retry', async()=>{
  const s=setup({blocked:true});s.window.DanhGameFlow.prepare(['apple','pear','plum']);await flush();
  assert.equal(s.requests.length,2);assert.equal(s.window.DanhGameFlow.stats.active,2);assert.equal(s.window.DanhGameFlow.stats.pending,1);
  s.document.hidden=true;for(const fn of s.documentEvents.visibilitychange)fn();await flush();
  assert.equal(s.window.DanhGameFlow.stats.active,0);assert.equal(s.window.DanhGameFlow.stats.pending,0);
  s.document.hidden=false;s.network.blocked=false;for(const fn of s.documentEvents.visibilitychange)fn();await flush();
  assert.equal(s.window.DanhGameFlow.stats.ready,3);
});

test('oversized audio and external/invalid images do not enter the cache', async()=>{
  const s=setup({size:1024*1024+1});
  s.window.DanhGameFlow.prepare([{text:'apple',image:'https://other.test/a.png',visual:'<image href="javascript:bad"/>'}]);await flush();
  assert.equal(s.window.DanhGameFlow.stats.ready,0);assert.equal(s.window.DanhGameFlow.stats.images,0);
});

test('visible-card audio prepares silently and reuses the same ready player for repeated taps',async()=>{
  const s=setup({playing:false});s.window.DanhAnswerSpeech.prepare(['apple','pear','apple']);await flush();
  let audioContexts=0;
  s.window.AudioContext=class{constructor(){audioContexts++;}};
  assert.equal(s.requests.length,2);assert.equal(s.audio.length,2);assert.equal(s.events.length,0);
  const player=s.audio[0],src=player.src;
  for(let i=0;i<3;i++){
    const result=s.window.DanhAnswerSpeech.listen('apple');assert.equal(s.audio.length,2);assert.equal(player.playbackRate,.85);assert.equal(player.src,src);
    player.onended();await result;
  }
  assert.equal(audioContexts,0,'speech uses the original media output');
  assert.equal(player.volume,1);
  assert.equal(s.requests.length,2);assert.equal(s.events.filter(e=>e.state==='playing').length,3);
  const result=s.window.DanhAnswerSpeech.listen('apple');s.window.DanhAnswerSpeech.stop();await result;assert.equal(player.src,src,'stopping preserves the prepared source');
  for(const fn of s.windowEvents.pagehide)fn();assert(s.audio.every(a=>a.src===''));assert.equal(s.window.DanhGameFlow.stats.bytes,0);
});
