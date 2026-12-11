const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../../..'),read=file=>fs.readFileSync(path.join(root,file),'utf8');
test('all 14 Colors use distinct text-free lightweight pencil artwork and shared learning IDs',()=>{
 const source=read('grade/lop2/assets/js/topics/colors.js'),ctx={window:{}};
 vm.runInNewContext(source.slice(0,source.indexOf('  function speak'))+';window.words=colorsData;',ctx);
 const words=ctx.window.words;assert.equal(words.length,14);assert.equal(new Set(words.map(w=>w.image)).size,14);
 for(const word of words){const file=path.join(root,'grade/lop2',word.image),bytes=fs.readFileSync(file);assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');assert(bytes.length<250000);assert(word.icon.includes('srcset=')&&word.icon.includes('loading="lazy"'));assert(word.meaning&&word.ipa&&word.sentence);}
 const page=read('grade/lop2/colors.html');assert(page.includes("topic: 'colors'"));assert(page.includes('DanhLesson.mount'));assert(page.includes('onSelectionChange'));assert(page.includes('colors-game4.js?v=colors-pencil-20261029'));assert.doesNotMatch(source,/function initMcqGame|setTimeout\(/);
});
test('the entire legacy Clothes answer bank and known online failures have real MP3 files',()=>{
 const source=read('grade/lop2/assets/js/topics/clothes.js');let checked=0;
 for(const match of source.matchAll(/\banswer:\s*(['"])((?:\\.|(?!\1).)*)\1/g)){
  const text=vm.runInNewContext(match[0].slice(match[0].indexOf(':')+1)).replace(/[\[\]]/g,'').replace(/·/g,',').replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim().toLowerCase();let hash=2166136261;for(const c of text)hash=Math.imul(hash^c.charCodeAt(0),16777619);
  const file = text === 'i wear rain boots when it rains.' ? 'grade2-adam-turbo-20261210/sentences/rain-boots.mp3' : (hash>>>0).toString(16).padStart(8,'0')+'.mp3';
  const bytes=fs.readFileSync(path.join(root,'shared/answer-audio',file));assert(bytes.length>1000);assert.equal(bytes.toString('ascii',0,3),'ID3');checked++;
 }assert.equal(checked,21);
 for(const id of ['917cd269','0297e13b','750bbb3e'])assert(fs.statSync(path.join(root,'shared/answer-audio/'+id+'.mp3')).size>1000);
});
