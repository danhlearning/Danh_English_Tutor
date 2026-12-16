/* Repeatable integration into pages and templates; never edits learning banks. */
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),primary=require('./lib/primary-letter-pages.cjs');
const version='site-letters-20261025';
const pickerVersion='word-picker-20261127';
function installWordPicker(html,file){
 const entry=/<script\b[^>]*src="[^"]*\/(?:vocabulary-game|site-letter-games|vocabulary-skills|primary-game|mixed-review|primary-grade2-lesson|primary-template-recall|flashcard)\.js(?:\?[^"]*)?"[^>]*><\/script>/;
 const needsPicker=entry.test(html);
 if(!needsPicker&&!html.includes('/learning-core.js'))return html;
 const prefix=file==='templates/vocabulary-skills.html'?'.':path.posix.relative(path.posix.dirname(file),'.')||'.';
 if(needsPicker&&!html.includes('/word-picker.js')){
  const newline=html.includes('\r\n')?'\r\n':'\n';
  html=html.replace(entry,`<script src="${prefix}/shared/word-picker.js?v=${pickerVersion}"></script>${newline}$&`);
  html=html.replace('</head>',`<link rel="stylesheet" href="${prefix}/shared/word-picker.css?v=${pickerVersion}">${newline}</head>`);
 }
 const grade=Number(file.match(/^grade\/lop(\d+)\//)?.[1]);
 const secondaryLesson=grade>=6&&html.includes('shared/vocabulary-game.js');
 const updated=['word-picker','site-letter-games','vocabulary-game','vocabulary-skills','vocabulary-skills-core','primary-game','mixed-review','mixed-review-core','letter-review','primary-grade2-lesson','primary-template-recall','learning-core','learner-profile','flashcard'];
 if(secondaryLesson)updated.push('lesson','spelling-game');
 if(file==='grade/lop2/animals.html')updated.push('animals');
 const asset=new RegExp(`(src="[^"\\s]+/(?:${updated.join('|')})\\.js)(?:\\?[^"]*)?"`,'g');
 return html.replace(asset,`$1?v=${pickerVersion}"`);
}
function dependencies(html,prefix,before){
 const styles=['grade/lop2/assets/css/letter-ladder.css','grade/lop2/assets/css/picture-audio.css'];
 const scripts=['grade/lop2/assets/js/letter-ladder-core.js','grade/lop2/assets/js/letter-ladder.js','grade/lop2/assets/js/picture-audio.js','shared/site-letter-games.js'];
 for(const file of styles)if(!html.includes(file.endsWith('/picture-audio.css')?prefix+file:file.split('/').pop()))html=html.replace('</head>',`<link rel="stylesheet" href="${prefix+file}?v=${version}">\n</head>`);
 const tags=scripts.filter(file=>file.endsWith('/picture-audio.js')?!html.includes('src="'+prefix+file):!html.includes(file.split('/').pop()+'?')&&!html.includes('src="'+prefix+file+'"')).map(file=>`<script src="${prefix+file}?v=${version}"></script>`).join('\n');
 if(tags)html=html.replace(before,tags+'\n$&');return html;
}
function letterTransform(html,file){
 const grade=Number(file.match(/^grade\/lop(\d+)\//)?.[1]);
 if(file==='grade/lop2/animals.html'){
  const before=/<script[^>]*src="[^"\n]*topics\/animals\.js[^>]*><\/script>/;
  if(!html.includes('shared/learning-effects.js'))html=html.replace(before,'<script src="../../shared/learning-effects.js?v=ipad-balanced-20261031"></script>\n$&');
  if(!html.includes('shared/learning-effects.css'))html=html.replace('</head>','<link rel="stylesheet" href="../../shared/learning-effects.css?v=ipad-balanced-20261031'+version+'">\n</head>');
  html=dependencies(html,'../../',before);
 }
 if([1,3,4,5].includes(grade)&&(/src="[^"\n]*\/(?:learning-core|mixed-review)\.js/.test(html)))html=primary.enable(html,grade,html.includes('id="play"'));
 if(html.includes('shared/vocabulary-game.js')){
  if(grade>=6&&html.includes('data-tab="spelling"')&&html.includes('id="quiz-stage"')){
   if(!html.includes('data-tab="letters"'))html=html.replace(/<button\b[^>]*data-tab="spelling"/, '<button class="g6-tab" type="button" role="tab" data-tab="letters">Ghép chữ</button>\n      $&');
   if(!html.includes('id="letters-stage"'))html=html.replace('</main>','<section id="letters" class="g6-panel" hidden aria-label="Ghép chữ"><div id="letters-stage"></div></section>\n</main>');
  }
  html=dependencies(html,'../../',/<script[^>]*src="[^"\n]*shared\/vocabulary-game\.js[^>]*><\/script>/);
 }
 if(html.includes('assets/js/pages/vocabulary-skills.js')){
  if(!html.includes('data-mode="letters"'))html=html.replace(/<button\b[^>]*data-mode="spelling"/,'<button type="button" class="mode" data-mode="letters" aria-pressed="false"><span aria-hidden="true">🔤</span>Ghép chữ</button>\n      $&');
  const prefix=html.match(/src="([^"\n]*?)assets\/js\/pages\/vocabulary-skills\.js/)?.[1]||'./';
  html=dependencies(html,prefix,/<script[^>]*src="[^"\n]*assets\/js\/pages\/vocabulary-skills\.js[^>]*><\/script>/);
 }
 return html.replace(/((?:src|href)=["'][^"'\s<>]*\/(?:site-letter-games|contact-footer|vocabulary-library|vocabulary-game|vocabulary-skills|letter-ladder(?:-core)?|learning-core|learning-effects|animals)\.(?:js|css))(?:\?[^"'\s<>]*)?/g,(_,asset)=>asset+'?v='+(/\/vocabulary-game\.css$/.test(asset)?'review-scroll-20261101':/\/(?:site-letter-games|vocabulary-game|letter-ladder(?:-core)?)\.(?:js|css)$/.test(asset)?'review-letters-20261031':/\/(?:letter-ladder|learning-effects)\.(?:js|css)$/.test(asset)?'ipad-balanced-20261031':/\/animals\.js$/.test(asset)?'pencil-20261114':/\/contact-footer\.js$/.test(asset)?'online-audio-20261028':/\/learning-effects\.js$/.test(asset)?'loading-smooth-20261028':/\/vocabulary-library\.js$/.test(asset)?'online-audio-20261028':/\/topics\/animals\.css$/.test(asset)&&html.includes('animals-shared.js')?'animals-pencil-20261029':version)).replace(/(picture-audio\.js)\?v=[^" ]+/g,file === 'grade/lop2/dates.html' ? '$1?v=calendar-cues-20261108' : '$1?v=loading-smooth-20261028');
}
function transform(html,file){
 const page=installWordPicker(letterTransform(html,file),file);
 if(!file.startsWith('grade/lop2/'))return page;
 const updated=/(src="[^"\s]*(?:shared\/(?:learner-profile|young-learner-speech)|assets\/data\/(?:extended-topics-data|bodyparts-data)|assets\/js\/(?:topics\/[a-z]+|pencil-images-data|bodyparts|extended-topic|legacy-game4(?:-config)?|letter-ladder|learning-core|mixed-review))\.js)(?:\?[^"]*)?(")/g;
 return page.replace(updated,(_,asset,quote)=>{
  let version='grade2-supplementary-20261210';
  if(file==='grade/lop2/weather.html'&&asset.endsWith('/pencil-images-data.js'))version='weather-original-art-20261211';
  if(file==='grade/lop2/music.html'&&asset.endsWith('/extended-topics-data.js'))version='flute-audio-20261211';
  if(file==='grade/lop2/countries.html')version='grade2-countries-20261216-3';
  if(file==='grade/lop2/nouns.html'&&/\/(?:pencil-images-data|extended-topics-data)\.js$/.test(asset))version='bridge-art-20261215';
  if(file==='grade/lop2/nouns.html'&&asset.endsWith('/learner-profile.js'))version='grade2-vocabulary-20261213';
  return `${asset}?v=${version}${quote}`;
 });
}
function run(){
 const files=[];for(const folder of ['grade','templates']){const walk=dir=>{for(const e of fs.readdirSync(path.join(root,dir),{withFileTypes:true})){const f=path.posix.join(dir,e.name);if(e.isDirectory())walk(f);else if(f.endsWith('.html'))files.push(f);}};walk(folder);}
 files.push(...fs.readdirSync(root).filter(f=>f.endsWith('.html')));
 let count=0;for(const file of files){const full=path.join(root,file),before=fs.readFileSync(full,'utf8'),after=transform(before,file);if(after!==before){fs.writeFileSync(full,after);count++;}}
 console.log('Integrated shared letter game into '+count+' pages/templates.');
}
module.exports={transform,installWordPicker,run};if(require.main===module)run();
