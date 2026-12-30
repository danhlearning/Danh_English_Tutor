(function () {
  'use strict';
  if (window.DanhLearners) return;
  // Chỉ gắn thao tác nghe; giữ nguyên DOM con và kích thước tranh.
  const pictureSelector='[data-danh-picture-listen]';
  const cardSelector='[data-danh-card-listen]';
  const cardGridSelector='#vocab-grid .g6-word-card,#vocab-grid-container > *,.g2-vocab-supplementary > .g2-vocab-card,#word-list .word-card,#app .word-grid .word-card,.vocab-grid .vocab-item';
  const cardEffects=new Map();
  const scannedCards=new WeakMap();
  let cardObserver;
  const nearbyCards=new Set();
  const warmNearbyCards=()=>window.DanhAnswerSpeech?.prepare([...nearbyCards].filter(card=>card.isConnected && !card.closest('[hidden],.tab-content:not(.active)')).map(card=>({card,rect:card.getBoundingClientRect()})).filter(({rect})=>rect.bottom>0).sort((a,b)=>(a.rect.top>=innerHeight)-(b.rect.top>=innerHeight)).slice(0,8).map(({card})=>card.dataset.danhCardListen));
  window.DanhVocabularyCards={warm:warmNearbyCards};
  const cardCleanup=card=>{cardEffects.get(card)?.cancel();cardEffects.delete(card);};
  const cardFeedback=card=>{
    cardCleanup(card);
    let motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(window.DanhLearningEffects)motion=motion&&!window.DanhLearningEffects.reduced();
    else try{motion=motion&&JSON.parse(window.DanhLearners.storage.getItem('danh-vocabulary-effects-v1')||'{}').motion!==false;}catch{}
    if(motion&&card.animate){
      const animation=card.animate([
        {translate:'0 0',scale:'1'},
        {translate:'0 -8px',scale:'1.025',offset:.45},
        {translate:'0 0',scale:'1'}
      ],{duration:260,easing:'ease-out'});
      cardEffects.set(card,animation);
      animation.onfinish=animation.oncancel=()=>{if(cardEffects.get(card)===animation)cardEffects.delete(card);};
    }
    document.dispatchEvent(new CustomEvent('danh-vocabulary-card-tap',{detail:{term:card.dataset.danhCardListen,motion}}));
  };
  const cardStop=()=>{for(const card of [...cardEffects.keys()])cardCleanup(card);};
  window.addEventListener('pagehide',cardStop);document.addEventListener('visibilitychange',()=>{if(document.hidden)cardStop();});
  const pictureBind=(node,text,label)=>{
    if(!node || node.matches('.word-picture,[data-word-audio]') || node.closest('button,a'))return node;
    node.dataset.danhPictureListen=String(text||'').trim();
    node.setAttribute('role','button');node.tabIndex=0;node.removeAttribute('aria-hidden');
    node.setAttribute('aria-label',`Phát âm: ${label||text}`);node.style.cursor='pointer';
    return node;
  };
  const flipSurface=(action,className='')=>{
    const node=document.createElement('div');node.className=className;node.tabIndex=0;
    node.setAttribute('role','group');node.setAttribute('aria-roledescription','Thẻ lật');node.dataset.danhFlipSurface='';
    node.addEventListener('click',action);
    node.addEventListener('keydown',event=>{if(event.target===node && ['Enter',' '].includes(event.key)){event.preventDefault();if(!event.repeat)node.click();}});
    return node;
  };
  const pictureScan=root=>{
    const cards=[...root.querySelectorAll(cardGridSelector)];if(root.matches?.(cardGridSelector))cards.unshift(root);
    for(const card of cards){
      const cardTitle=card.querySelector('.word-title,.vocab-word,h3');
      // Game feedback and unrelated DOM changes must not rewrite every label,
      // style and tabindex on an already prepared vocabulary card.
      const titleText=cardTitle?.textContent.trim(),previous=scannedCards.get(card);
      if(previous && previous.text===titleText && previous.title===cardTitle && previous.picture===card.querySelector('.word-picture,[data-word-audio],[data-danh-picture-listen]') && card.dataset.danhCardListen===titleText)continue;
      if(cardTitle?.textContent.trim()){
        card.dataset.danhCardListen=cardTitle.textContent.trim();card.tabIndex=0;card.setAttribute('role','group');card.setAttribute('aria-roledescription','Thẻ nghe từ');card.setAttribute('aria-label',`Nghe từ: ${cardTitle.textContent.trim()}`);card.style.cursor='pointer';
        card.querySelectorAll('[data-danh-picture-listen],.word-picture').forEach(n=>n.tabIndex=-1);
        cardObserver?.observe(card);
        if(nearbyCards.has(card))warmNearbyCards();
      }
      if(card.querySelector('.word-picture,[data-word-audio]')){scannedCards.set(card,{text:titleText,title:cardTitle,picture:card.querySelector('.word-picture,[data-word-audio]')});continue;}
      const picture=card.querySelector('.g6-word-visual,.g4-visual,.g2-vocab-image,.word-image,.real-obj-wrapper,.number-badge-wrapper,.emoji-display,.image-badge-wrapper,.word-art,.emoji,[role="img"]') || [...card.children].find(n=>n.querySelector('svg,img'));
      if(!titleText || !picture)continue;
      pictureBind(picture,titleText,card.querySelector('.g6-meaning')?.textContent||titleText);
      if(card.matches(cardSelector))picture.tabIndex=-1;
      if(!picture.matches(pictureSelector))continue;
      for(const button of card.querySelectorAll('button'))if(button.matches('.g6-sound,.g2-audio,.audio-btn,[data-danh-listen]') || /[🔊🔉🔈]/u.test(button.textContent)){
        button.style.visibility='hidden';button.style.pointerEvents='none';button.tabIndex=-1;button.setAttribute('aria-hidden','true');
      }
      scannedCards.set(card,{text:titleText,title:cardTitle,picture});
    }
  };
  const picturePlay=event=>{
    const card=event.target.closest?.(cardSelector);
    if(card){
      if(event.type==='keydown'&&(!['Enter',' '].includes(event.key)||(event.target!==card&&!event.target.matches('.word-picture,[data-word-audio],[data-danh-picture-listen]'))))return;
      if(event.target.closest('a,input,select,textarea,button:not(.word-picture):not([data-word-audio])'))return;
      event.preventDefault();event.stopImmediatePropagation();
      if(!event.repeat){
        cardFeedback(card);
        window.DanhAnswerSpeech.listen(card.dataset.danhCardListen,{vocabulary:true});
        if(event.isTrusted)playCardTap();
      }return;
    }
    const picture=event.target.closest?.(pictureSelector);if(!picture)return;
    if(picture.closest('.word-picture,[data-word-audio]'))return;
    if(event.type==='keydown' && (event.target!==picture || !['Enter',' '].includes(event.key)))return;
    event.preventDefault();event.stopImmediatePropagation();
    if(!event.repeat)window.DanhAnswerSpeech.listen(picture.dataset.danhPictureListen,{vocabulary:true});
  };
  document.addEventListener('click',picturePlay,true);document.addEventListener('keydown',picturePlay,true);
  window.DanhPictureListen={bind:pictureBind,flipSurface,scan:pictureScan};
  document.addEventListener('DOMContentLoaded',()=>{
    if(window.IntersectionObserver)cardObserver=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting)nearbyCards.add(entry.target);else {nearbyCards.delete(entry.target);if(!entry.target.isConnected)cardObserver.unobserve(entry.target);}}warmNearbyCards();},{rootMargin:'0px 0px 240px 0px'});
    else {let timer;const warm=()=>{clearTimeout(timer);timer=setTimeout(()=>{nearbyCards.clear();for(const card of document.querySelectorAll(cardSelector)){const rect=card.getBoundingClientRect();if(rect.width && rect.bottom>0 && rect.top<innerHeight+240)nearbyCards.add(card);}warmNearbyCards();},80);};window.addEventListener('scroll',warm,{passive:true});warm();}
    const style=document.createElement('style');style.textContent='[data-danh-card-listen]:focus-visible,[data-danh-picture-listen]:focus-visible,[data-danh-flip-surface]:focus-visible{outline:3px solid #176d8a;outline-offset:3px}';document.head.append(style);
    pictureScan(document);
    new MutationObserver(records=>{
      const roots=new Set();
      for(const record of records){
        const target=record.target.nodeType===1?record.target:record.target.parentElement;
        const card=target?.closest(cardGridSelector);if(card)roots.add(card);
        for(const node of record.addedNodes)if(node.nodeType===1 && !node.matches('script,style,.vg-spark,.danh-exercise-gap'))roots.add(node);
      }
      for(const root of roots){if(!root.isConnected)continue;let parent=root.parentElement,nested=false;while(parent){if(roots.has(parent)){nested=true;break;}parent=parent.parentElement;}if(!nested)pictureScan(root);}
    }).observe(document.body,{childList:true,characterData:true,subtree:true});
  },{once:true});
  const C = window.DanhLearnerCore;
  const base = new URL('../', document.currentScript.src);
  const layout=document.createElement('script');layout.src=new URL('shared/game-layout.js?v=paired-cards-20261213',base).href;layout.async=false;document.head.append(layout);
  const tablet=document.createElement('script');tablet.src=new URL('shared/tablet-game.js?v=word-picker-20261127',base).href;tablet.async=false;document.head.append(tablet);
  const controls=document.createElement('script');controls.src=new URL('shared/learner-controls.js?v=repo-picture-listen-20261025',base).href;controls.async=false;document.head.append(controls);
  const font=document.createElement('link');font.rel='stylesheet';font.href=new URL('shared/learner-font.css?v=ipad-balanced-20261031',base).href;document.head.append(font);
  const gaps=document.createElement('script');gaps.src=new URL('shared/exercise-gaps.js?v=compact-gaps-20261025',base).href;gaps.async=false;document.head.append(gaps);
  // Giọng đọc đáp án dùng chung, chỉ được gọi từ thao tác học đã chấm đúng.
  const answerSpeechEnabled=()=>window.DanhLearningEffects?.soundEnabled?.() ?? window.DanhGrammarExperience?.settings.sound ?? true;
  const cleanAnswerSpeech=s=>String(s||'').replace(/[\[\]]/g,'').replace(/·/g,',').replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();
  const answerAudioKey=s=>{let hash=2166136261;for(const c of cleanAnswerSpeech(s).toLowerCase())hash=Math.imul(hash^c.charCodeAt(0),16777619);return(hash>>>0).toString(16).padStart(8,'0');};
  // Prepare only the current task and the next two in its already chosen order.
  const gameAudio = new Map(), gameImages = new Map(), mediaQueue = [], preparedWindows = new Map();
  const mediaControllers = new Set();
  const connection = navigator.connection;
  let mediaBytes = 0, mediaBusy = 0, mediaTimer, mediaClosed = false;
  const gamePlaying = () => [...document.querySelectorAll('[data-danh-game-surface],.tab-content.active[id^="game-"]')]
    .some(node => !node.closest('[hidden]') && node.getClientRects().length > 0);
  const mediaAllowed = () => !mediaClosed && !document.hidden && navigator.onLine !== false && !connection?.saveData && !/^(slow-2g|2g)$/.test(connection?.effectiveType || '');
  const surfaceVisible = surface => !surface || surface.isConnected!==false && !surface.closest('[hidden]') && !surface.closest('.tab-content:not(.active)');
  const mediaPanelObserver = typeof MutationObserver==='undefined' ? null : new MutationObserver(()=>resumeGameMedia());
  const grade2Speech = /\/grade\/lop2\//.test(document.baseURI);
  const animalsPage = /\/grade\/lop2\/animals\.html$/i.test(new URL(document.baseURI).pathname);
  const animalWords = new Set('dog cat mouse rabbit hamster fox bear panda tiger lion cow pig frog monkey chicken duck bird eagle owl penguin bat wolf horse zebra giraffe elephant crocodile snake turtle whale dolphin seal fish shark octopus crab butterfly bee ant spider kangaroo camel sheep goat deer squirrel snail koala'.split(' '));
  const grade2SlowWords = new Set(
    ('pasta popcorn pizza kite bike kitten sail sand sea rainbow river road question square quiz box fox ox juice jelly jam village van volleyball yogurt yams yo-yos zoo zebra slide ride drive grapes cake table eleven thirteen fourteen fifteen brother sister grandmother shirts shoes shorts tent teapot blanket ' +
     'hippo rhino dog cat mouse rabbit hamster bear panda tiger lion cow pig frog monkey chicken duck bird eagle owl penguin bat wolf horse giraffe elephant crocodile snake turtle whale dolphin seal fish shark octopus crab butterfly bee ant spider kangaroo camel sheep goat deer squirrel snail koala').split(' ')
  );
  const animalRecording = text => animalsPage && animalWords.has(text.toLowerCase());
  const adamVocabulary = text => {
    const word = text.toLowerCase();
    if (animalsPage && (animalWords.has(word) || word === 'hippo' || word === 'rhino')) return true;
    const page = document.body;
    return page?.dataset.adamVocabulary !== undefined &&
      (window.DanhAdamVocabulary?.some(entry => entry.name.toLowerCase() === word) ||
       window.DanhAdamSentences?.some(entry => cleanAnswerSpeech(entry).toLowerCase() === word) ||
       window.grade2ExtendedTopics?.[page.dataset.topic]?.words.some(entry => entry.name.toLowerCase() === word));
  };
  const grade2SlowWord = text => grade2Speech && !animalRecording(text) && grade2SlowWords.has(text.toLowerCase());
  const clothesVocabulary = text => /\/grade\/lop2\/clothes\.html$/i.test(new URL(document.baseURI).pathname) &&
    window.DanhAdamVocabulary?.some(entry => entry.name.toLowerCase() === text.toLowerCase());
  const feelingFruitVocabulary = text => /\/grade\/lop2\/(?:feeling|fruits)\.html$/i.test(new URL(document.baseURI).pathname) &&
    window.DanhAdamVocabulary?.some(entry => entry.name.toLowerCase() === text.toLowerCase());
  // Từ đã có bản ghi trong thư viện dùng chung cho mọi trang.
  const vocabularyVoiceLibrary = {"sad":"shared/answer-audio/bella-topics-20261114/sad.mp3","red":"shared/answer-audio/adam-grade2-grade3-20261114/red.mp3","blue":"shared/answer-audio/adam-grade2-grade3-20261114/blue.mp3","yellow":"shared/answer-audio/adam-grade2-grade3-20261114/yellow.mp3","green":"shared/answer-audio/adam-grade2-grade3-20261114/green.mp3","orange":"shared/answer-audio/bella-topics-20261114/orange.mp3","purple":"shared/answer-audio/adam-grade2-grade3-20261114/purple.mp3","pink":"shared/answer-audio/bella-topics-20261114/pink.mp3","black":"shared/answer-audio/adam-grade2-grade3-20261114/black.mp3","white":"shared/answer-audio/adam-grade2-grade3-20261114/white.mp3","gray":"shared/answer-audio/adam-grade2-grade3-20261114/grey.mp3","silver":"shared/answer-audio/bella-topics-20261114/silver.mp3","brown":"shared/answer-audio/adam-grade2-grade3-20261114/brown.mp3","transparent":"shared/answer-audio/bella-topics-20261114/transparent.mp3","pencil":"shared/answer-audio/adam-grade2-grade3-20261114/pencil.mp3","pen":"shared/answer-audio/adam-grade2-grade3-20261114/pen.mp3","ruler":"shared/answer-audio/adam-grade2-grade3-20261114/ruler.mp3","book":"shared/answer-audio/adam-grade2-grade3-20261114/book.mp3","school bag":"shared/answer-audio/adam-grade2-grade3-20261114/school-bag.mp3","scissors":"shared/answer-audio/bella-topics-20261114/scissors.mp3","glue":"shared/answer-audio/bella-topics-20261114/glue.mp3","crayon":"shared/answer-audio/bella-topics-20261114/crayon.mp3","chair":"shared/answer-audio/adam-grade2-grade3-20261114/chair.mp3","blackboard":"shared/answer-audio/bella-topics-20261114/blackboard.mp3","paper":"shared/answer-audio/bella-topics-20261114/paper.mp3","folder":"shared/answer-audio/bella-topics-20261114/folder.mp3","globe":"shared/answer-audio/bella-topics-20261114/globe.mp3","compass":"shared/answer-audio/bella-topics-20261114/compass.mp3","paintbrush":"shared/answer-audio/bella-topics-20261114/paintbrush.mp3","stapler":"shared/answer-audio/bella-topics-20261114/stapler.mp3","backpack":"shared/answer-audio/bella-topics-20261114/backpack.mp3","run":"shared/answer-audio/bella-topics-20261114/run.mp3","walk":"shared/answer-audio/bella-topics-20261114/walk.mp3","jump":"shared/answer-audio/bella-topics-20261114/jump.mp3","swim":"shared/answer-audio/bella-topics-20261114/swim.mp3","eat":"shared/answer-audio/bella-topics-20261114/eat.mp3","drink":"shared/answer-audio/bella-topics-20261114/drink.mp3","sleep":"shared/answer-audio/bella-topics-20261114/sleep.mp3","read":"shared/answer-audio/bella-topics-20261114/read.mp3","write":"shared/answer-audio/bella-topics-20261114/write.mp3","sing":"shared/answer-audio/bella-topics-20261114/sing.mp3","dance":"shared/answer-audio/bella-topics-20261114/dance.mp3","play":"shared/answer-audio/bella-topics-20261114/play.mp3","cook":"shared/answer-audio/bella-topics-20261114/cook.mp3","draw":"shared/answer-audio/bella-topics-20261114/draw.mp3","listen":"shared/answer-audio/bella-topics-20261114/listen.mp3","watch":"shared/answer-audio/bella-topics-20261114/watch.mp3","sit":"shared/answer-audio/bella-topics-20261114/sit.mp3","stand":"shared/answer-audio/bella-topics-20261114/stand.mp3","ride":"shared/answer-audio/bella-topics-20261114/ride.mp3","fly":"shared/answer-audio/bella-topics-20261114/fly.mp3","big":"shared/answer-audio/bella-topics-20261114/big.mp3","small":"shared/answer-audio/bella-topics-20261114/small.mp3","long":"shared/answer-audio/bella-topics-20261114/long.mp3","short":"shared/answer-audio/bella-topics-20261114/short.mp3","old":"shared/answer-audio/bella-topics-20261114/old.mp3","new":"shared/answer-audio/bella-topics-20261114/new.mp3","clean":"shared/answer-audio/bella-topics-20261114/clean.mp3","dirty":"shared/answer-audio/bella-topics-20261114/dirty.mp3","hot":"shared/answer-audio/bella-topics-20261114/hot.mp3","cold":"shared/answer-audio/bella-topics-20261114/cold.mp3","fast":"shared/answer-audio/bella-topics-20261114/fast.mp3","slow":"shared/answer-audio/bella-topics-20261114/slow.mp3","hello":"shared/answer-audio/adam-grade2-grade3-20261114/hello.mp3","goodbye":"shared/answer-audio/adam-grade2-grade3-20261114/goodbye.mp3","thank you":"shared/answer-audio/adam-grade2-grade3-20261114/thank-you.mp3","fine":"shared/answer-audio/adam-grade2-grade3-20261114/fine.mp3","name":"shared/answer-audio/adam-grade2-grade3-20261114/name.mp3","my":"shared/answer-audio/adam-grade2-grade3-20261114/my.mp3","your":"shared/answer-audio/adam-grade2-grade3-20261114/your.mp3","what":"shared/answer-audio/adam-grade2-grade3-20261114/what.mp3","friend":"shared/answer-audio/adam-grade2-grade3-20261114/friend.mp3","teacher":"shared/answer-audio/adam-grade2-grade3-20261114/teacher.mp3","boy":"shared/answer-audio/adam-grade2-grade3-20261114/boy.mp3","girl":"shared/answer-audio/adam-grade2-grade3-20261114/girl.mp3","hand":"shared/answer-audio/adam-grade2-grade3-20261114/hand.mp3","eye":"shared/answer-audio/adam-grade2-grade3-20261114/eye.mp3","ear":"shared/answer-audio/adam-grade2-grade3-20261114/ear.mp3","nose":"shared/answer-audio/adam-grade2-grade3-20261114/nose.mp3","mouth":"shared/answer-audio/adam-grade2-grade3-20261114/mouth.mp3","head":"shared/answer-audio/adam-grade2-grade3-20261114/head.mp3","singing":"shared/answer-audio/adam-grade2-grade3-20261114/singing.mp3","dancing":"shared/answer-audio/adam-grade2-grade3-20261114/dancing.mp3","drawing":"shared/answer-audio/adam-grade2-grade3-20261114/drawing.mp3","swimming":"shared/answer-audio/adam-grade2-grade3-20261114/swimming.mp3","classroom":"shared/answer-audio/adam-grade2-grade3-20261114/classroom.mp3","library":"shared/answer-audio/adam-grade2-grade3-20261114/library.mp3","playground":"shared/answer-audio/adam-grade2-grade3-20261114/playground.mp3","gym":"shared/answer-audio/adam-grade2-grade3-20261114/gym.mp3","stand up":"shared/answer-audio/adam-grade2-grade3-20261114/stand-up.mp3","sit down":"shared/answer-audio/adam-grade2-grade3-20261114/sit-down.mp3","open":"shared/answer-audio/adam-grade2-grade3-20261114/open.mp3","close":"shared/answer-audio/adam-grade2-grade3-20261114/close.mp3","notebook":"shared/answer-audio/adam-grade2-grade3-20261114/notebook.mp3","badminton":"shared/answer-audio/adam-grade2-grade3-20261114/badminton.mp3","football":"shared/answer-audio/adam-grade2-grade3-20261114/football.mp3","basketball":"shared/answer-audio/adam-grade2-grade3-20261114/basketball.mp3","table tennis":"shared/answer-audio/adam-grade2-grade3-20261114/table-tennis.mp3","father":"shared/answer-audio/adam-grade2-grade3-20261114/father.mp3","mother":"shared/answer-audio/adam-grade2-grade3-20261114/mother.mp3","brother":"shared/answer-audio/adam-grade2-grade3-20261114/brother.mp3","sister":"shared/answer-audio/adam-grade2-grade3-20261114/sister.mp3","doctor":"shared/answer-audio/adam-grade2-grade3-20261114/doctor.mp3","farmer":"shared/answer-audio/adam-grade2-grade3-20261114/farmer-v2.mp3","driver":"shared/answer-audio/adam-grade2-grade3-20261114/driver.mp3","bedroom":"shared/answer-audio/adam-grade2-grade3-20261114/bedroom.mp3","living room":"shared/answer-audio/adam-grade2-grade3-20261114/living-room.mp3","kitchen":"shared/answer-audio/adam-grade2-grade3-20261114/kitchen.mp3","bathroom":"shared/answer-audio/adam-grade2-grade3-20261114/bathroom.mp3","garden":"shared/answer-audio/adam-grade2-grade3-20261114/garden.mp3","table":"shared/answer-audio/adam-grade2-grade3-20261114/table.mp3","bed":"shared/answer-audio/adam-grade2-grade3-20261114/bed.mp3","box":"shared/answer-audio/adam-grade2-grade3-20261114/box.mp3","water":"shared/answer-audio/adam-grade2-grade3-20261114/water.mp3","juice":"shared/answer-audio/adam-grade2-grade3-20261114/juice.mp3","rice":"shared/answer-audio/adam-grade2-grade3-20261114/rice.mp3","bread":"shared/answer-audio/adam-grade2-grade3-20261114/bread.mp3","milk":"shared/answer-audio/adam-grade2-grade3-20261114/milk.mp3","fish":"shared/answer-audio/adam-grade2-grade3-20261114/fish.mp3","cat":"shared/answer-audio/adam-grade2-grade3-20261114/cat.mp3","dog":"shared/answer-audio/adam-grade2-grade3-20261114/dog.mp3","bird":"shared/answer-audio/adam-grade2-grade3-20261114/bird.mp3","kite":"shared/answer-audio/adam-dates-word-fixes-20261115/kite.mp3","ball":"shared/answer-audio/adam-grade2-grade3-20261114/ball.mp3","doll":"shared/answer-audio/adam-grade2-grade3-20261114/doll.mp3","car":"shared/answer-audio/adam-grade2-grade3-20261114/car.mp3","reading":"shared/answer-audio/adam-grade2-grade3-20261114/reading.mp3","cooking":"shared/answer-audio/adam-grade2-grade3-20261114/cooking.mp3","running":"shared/answer-audio/adam-grade2-grade3-20261114/running.mp3","cycling":"shared/answer-audio/adam-grade2-grade3-20261114/cycling.mp3","walking":"shared/answer-audio/adam-grade2-grade3-20261114/walking.mp3","elephant":"shared/answer-audio/adam-grade2-grade3-20261114/elephant.mp3","zebra":"shared/answer-audio/adam-grade2-grade3-20261114/zebra.mp3","parrot":"shared/answer-audio/adam-grade2-grade3-20261114/parrot.mp3","turtle":"shared/answer-audio/adam-grade2-grade3-20261114/turtle.mp3","monkey":"shared/answer-audio/adam-grade2-grade3-20261114/monkey.mp3","pilot":"shared/answer-audio/grade2-bella-20261114/pilot.mp3","good morning":"shared/answer-audio/adam-grade2-grade3-20261114/good-morning.mp3","nice to meet you":"shared/answer-audio/adam-grade2-grade3-20261114/nice-to-meet-you.mp3","see you tomorrow":"shared/answer-audio/adam-grade2-grade3-20261114/see-you-tomorrow.mp3","first name":"shared/answer-audio/adam-grade2-grade3-20261114/first-name.mp3","surname":"shared/answer-audio/adam-grade2-grade3-20261114/surname.mp3","spell":"shared/answer-audio/adam-grade2-grade3-20261114/spell.mp3","classmate":"shared/answer-audio/adam-grade2-grade3-20261114/classmate.mp3","best friend":"shared/answer-audio/adam-grade2-grade3-20261114/best-friend.mp3","new student":"shared/answer-audio/adam-grade2-grade3-20261114/new-student.mp3","shoulder":"shared/answer-audio/adam-grade2-grade3-20261114/shoulder.mp3","elbow":"shared/answer-audio/adam-grade2-grade3-20261114/elbow.mp3","knee":"shared/answer-audio/adam-dates-word-fixes-20261115/knee.mp3","painting":"shared/answer-audio/adam-grade2-grade3-20261114/painting.mp3","reading comics":"shared/answer-audio/adam-grade2-grade3-20261114/reading-comics.mp3","taking photos":"shared/answer-audio/adam-grade2-grade3-20261114/taking-photos.mp3","school gate":"shared/answer-audio/adam-grade2-grade3-20261114/school-gate.mp3","school hall":"shared/answer-audio/adam-grade2-grade3-20261114/school-hall.mp3","computer room":"shared/answer-audio/adam-grade2-grade3-20261114/computer-room.mp3","look at the board":"shared/answer-audio/adam-grade2-grade3-20261114/look-at-the-board.mp3","raise your hand":"shared/answer-audio/adam-grade2-grade3-20261114/raise-your-hand.mp3","work in pairs":"shared/answer-audio/adam-grade2-grade3-20261114/work-in-pairs.mp3","pencil case":"shared/answer-audio/adam-grade2-grade3-20261114/pencil-case.mp3","sharpener":"shared/answer-audio/adam-grade2-grade3-20261114/sharpener.mp3","glue stick":"shared/answer-audio/adam-grade2-grade3-20261114/glue-stick.mp3","grey":"shared/answer-audio/adam-grade2-grade3-20261114/grey.mp3","skip rope":"shared/answer-audio/adam-grade2-grade3-20261114/skip-rope.mp3","play tag":"shared/answer-audio/adam-grade2-grade3-20261114/play-tag.mp3","take turns":"shared/answer-audio/adam-grade2-grade3-20261114/take-turns.mp3","cousin":"shared/answer-audio/adam-grade2-grade3-20261114/cousin.mp3","twins":"shared/answer-audio/adam-grade2-grade3-20261114/twins.mp3","family photo":"shared/answer-audio/adam-grade2-grade3-20261114/family-photo.mp3","nurse":"shared/answer-audio/adam-grade2-grade3-20261114/nurse.mp3","mechanic":"shared/answer-audio/adam-grade2-grade3-20261114/mechanic.mp3","bus driver":"shared/answer-audio/adam-grade2-grade3-20261114/bus-driver.mp3","hallway":"shared/answer-audio/adam-grade2-grade3-20261114/hallway.mp3","dining room":"shared/answer-audio/adam-grade2-grade3-20261114/dining-room.mp3","upstairs":"shared/answer-audio/adam-grade2-grade3-20261114/upstairs.mp3","wardrobe":"shared/answer-audio/adam-grade2-grade3-20261114/wardrobe.mp3","bookshelf":"shared/answer-audio/adam-grade2-grade3-20261114/bookshelf.mp3","desk lamp":"shared/answer-audio/adam-grade2-grade3-20261114/desk-lamp.mp3","chopsticks":"shared/answer-audio/adam-grade2-grade3-20261114/chopsticks.mp3","bowl":"shared/answer-audio/adam-grade2-grade3-20261114/bowl.mp3","napkin":"shared/answer-audio/adam-grade2-grade3-20261114/napkin.mp3","goldfish":"shared/answer-audio/adam-grade2-grade3-20261114/goldfish.mp3","puppy":"shared/answer-audio/adam-grade2-grade3-20261114/puppy.mp3","kitten":"shared/answer-audio/adam-grade2-grade3-20261114/kitten.mp3","building blocks":"shared/answer-audio/adam-grade2-grade3-20261114/building-blocks.mp3","toy train":"shared/answer-audio/adam-grade2-grade3-20261114/toy-train.mp3","puzzle":"shared/answer-audio/adam-grade2-grade3-20261114/puzzle.mp3","writing a story":"shared/answer-audio/adam-grade2-grade3-20261114/writing-a-story.mp3","making a model":"shared/answer-audio/adam-grade2-grade3-20261114/making-a-model.mp3","playing the guitar":"shared/answer-audio/adam-grade2-grade3-20261114/playing-the-guitar.mp3","skating":"shared/answer-audio/adam-grade2-grade3-20261114/skating.mp3","hiking":"shared/answer-audio/adam-grade2-grade3-20261114/hiking.mp3","flying a kite":"shared/answer-audio/adam-grade2-grade3-20261114/flying-a-kite.mp3","zookeeper":"shared/answer-audio/adam-grade2-grade3-20261114/zookeeper.mp3","hippo":"shared/answer-audio/adam-grade2-grade3-20261114/hippo.mp3","rhino":"shared/answer-audio/adam-grade2-grade3-20261114/rhino.mp3","answer":"shared/answer-audio/adam-grade2-grade3-20261114/answer.mp3","bag of rice":"shared/answer-audio/adam-grade2-grade3-20261114/bag-of-rice.mp3","barn":"shared/answer-audio/adam-grade2-grade3-20261114/barn.mp3","basket":"shared/answer-audio/adam-grade2-grade3-20261114/basket.mp3","bottle of milk":"shared/answer-audio/adam-grade2-grade3-20261114/bottle-of-milk.mp3","bridge":"shared/answer-audio/adam-grade2-grade3-20261114/bridge.mp3","campfire":"shared/answer-audio/adam-grade2-grade3-20261114/campfire.mp3","fence":"shared/answer-audio/adam-grade2-grade3-20261114/fence.mp3","hen":"shared/answer-audio/adam-grade2-grade3-20261114/hen.mp3","hill":"shared/answer-audio/adam-grade2-grade3-20261114/hill.mp3","jar":"shared/answer-audio/adam-grade2-grade3-20261114/jar.mp3","jug":"shared/answer-audio/adam-grade2-grade3-20261114/jug.mp3","key":"shared/answer-audio/adam-grade2-grade3-20261114/key.mp3","marker":"shared/answer-audio/adam-grade2-grade3-20261114/marker.mp3","market":"shared/answer-audio/adam-grade2-grade3-20261114/market.mp3","menu":"shared/answer-audio/adam-grade2-grade3-20261114/menu.mp3","party":"shared/answer-audio/adam-grade2-grade3-20261114/party.mp3","pie":"shared/answer-audio/adam-grade2-grade3-20261114/pie.mp3","plus":"shared/answer-audio/adam-grade2-grade3-20261114/plus.mp3","rice field":"shared/answer-audio/adam-grade2-grade3-20261114/rice-field.mp3","sandals":"shared/answer-audio/adam-grade2-grade3-20261114/sandals.mp3","sandcastle":"shared/answer-audio/adam-grade2-grade3-20261114/sandcastle.mp3","seagull":"shared/answer-audio/adam-grade2-grade3-20261114/seagull.mp3","seesaw":"shared/answer-audio/adam-grade2-grade3-20261114/seesaw.mp3","shell":"shared/answer-audio/adam-grade2-grade3-20261114/shell.mp3","sleeping bag":"shared/answer-audio/adam-grade2-grade3-20261114/sleeping-bag.mp3","spoon":"shared/answer-audio/adam-grade2-grade3-20261114/spoon.mp3","swing":"shared/answer-audio/adam-grade2-grade3-20261114/swing.mp3","teacup":"shared/answer-audio/adam-grade2-grade3-20261114/teacup.mp3","torch":"shared/answer-audio/adam-grade2-grade3-20261114/torch.mp3","tray":"shared/answer-audio/adam-grade2-grade3-20261114/tray.mp3","try on":"shared/answer-audio/adam-grade2-grade3-20261114/try-on.mp3","vet":"shared/answer-audio/grade2-adam-turbo-20261210/vet-v2.mp3","whiteboard":"shared/answer-audio/adam-grade2-grade3-20261114/whiteboard.mp3","zoo map":"shared/answer-audio/adam-grade2-grade3-20261114/zoo-map.mp3"};
  const grade3DeviceWord = text => /\/grade\/lop3\//.test(document.baseURI) && /^(grandmother|grandfather)$/i.test(text);
  const usDeviceWord = text => /^(giraffe|palette)$/i.test(text);
  const deviceOnlyWord = text => usDeviceWord(text) || grade3DeviceWord(text);
  const libraryWord = text => !grade3DeviceWord(text) && Object.hasOwn(vocabularyVoiceLibrary,text.toLowerCase());
  const grade2TurboVocabulary = new Set([
    "architect", "astronaut", "banjo", "basket", "birthday card", "bottom", "bridge", "campfire",
    "carpenter", "carry", "catch", "clap", "clipboard", "cough", "crossing guard", "doormat",
    "dry", "electrician", "fairy tale", "fence", "gardener", "goose", "hairdresser", "heavy",
    "hexagon", "hill", "jar", "key", "kick", "ladder", "laundry room", "librarian",
    "luggage tag", "mail carrier", "peach", "peas", "photographer", "plumber", "pull", "push",
    "rain boots", "raspberry", "relieved", "sailboat", "seashell", "spinning top", "sprout", "stir",
    "sweep", "thigh", "three fifteen", "throw", "twins", "wash", "wave", "weekend",
    "wheelbarrow", "zero",
    "light", "soft", "hard", "empty", "full", "wet", "tall",
    "bright", "dark", "thick", "broom", "hammer", "candle", "kettle",
    "bucket", "bench", "towel", "rope", "sponge", "dragon fruit", "durian",
    "jackfruit", "rambutan", "mangosteen", "lychee", "longan", "pomelo", "star fruit",
    "passion fruit"
  ]);
  const grade2TurboSentences = new Map([
    ["the feather is light", "light"],
    ["the cushion is soft", "soft"],
    ["the rock is hard", "hard"],
    ["the glass is empty", "empty"],
    ["the glass is full", "full"],
    ["the cloth is wet", "wet"],
    ["the tree is tall", "tall"],
    ["the flashlight is bright", "bright"],
    ["the room is dark", "dark"],
    ["the book is thick", "thick"],
    ["i see a broom", "broom"],
    ["i see a hammer", "hammer"],
    ["i see a candle", "candle"],
    ["i see a kettle", "kettle"],
    ["i see a bucket", "bucket"],
    ["i see a spoon", "spoon"],
    ["i see a bench", "bench"],
    ["i see a towel", "towel"],
    ["i see a rope", "rope"],
    ["i see a sponge", "sponge"],
    ["it is a dragon fruit", "dragon-fruit"],
    ["it is a durian", "durian"],
    ["it is a jackfruit", "jackfruit"],
    ["it is a rambutan", "rambutan"],
    ["it is a mangosteen", "mangosteen"],
    ["it is a lychee", "lychee"],
    ["it is a longan", "longan"],
    ["it is a pomelo", "pomelo"],
    ["it is a star fruit", "star-fruit"],
    ["it is a passion fruit", "passion-fruit"],
    ["a carpenter makes tables", "carpenter"],
    ["a gardener takes care of plants", "gardener"],
    ["a good architect designs houses", "architect"],
    ["a good electrician fixes lights", "electrician"],
    ["a hairdresser cuts people's hair", "hairdresser"],
    ["a librarian works in a library", "librarian"],
    ["a mail carrier delivers letters", "mail-carrier"],
    ["a photographer takes photos", "photographer"],
    ["a plumber fixes pipes", "plumber"],
    ["an astronaut goes into space", "astronaut"],
    ["i can catch the ball", "catch"],
    ["i can clap", "clap"],
    ["i can play the banjo", "banjo"],
    ["i can pull the toy wagon", "pull"],
    ["i can throw the ball", "throw"],
    ["i can wave to say hello", "wave"],
    ["i carry the books", "carry"],
    ["i feel relieved", "relieved"],
    ["i have a birthday card for you", "birthday-card"],
    ["i have a cough", "cough"],
    ["i have a spinning top", "spinning-top"],
    ["i kick the ball", "kick"],
    ["i like peas", "peas"],
    ["i like this fairy tale", "fairy-tale"],
    ["i need a luggage tag", "luggage-tag"],
    ["i push the shopping cart", "push"],
    ["i see a basket", "basket"],
    ["i see a bridge", "bridge"],
    ["i see a campfire", "campfire"],
    ["i see a fence", "fence"],
    ["i see a hill", "hill"],
    ["i see a jar", "jar"],
    ["i see a key", "key"],
    ["i see a ladder", "ladder"],
    ["i see a seashell", "seashell"],
    ["i see a wheelbarrow", "wheelbarrow"],
    ["i sweep the floor", "sweep"],
    ["i wash my hands", "wash"],
    ["i wear rain boots when it rains", "rain-boots"],
    ["it is a hexagon", "hexagon"],
    ["it is a raspberry", "raspberry"],
    ["it is dry today", "dry"],
    ["it is peach", "peach"],
    ["it is the weekend", "weekend"],
    ["it is three fifteen", "three-fifteen"],
    ["look at the little sprout", "sprout"],
    ["stir the batter", "stir"],
    ["the book is heavy", "heavy"],
    ["the doormat is by the door", "doormat"],
    ["there are 0 apples", "zero"],
    ["there are 2 geese", "goose"],
    ["there are two geese", "goose"],
    ["there are zero apples", "zero"],
    ["there is 1 clipboard", "clipboard"],
    ["there is one clipboard", "clipboard"],
    ["they are twins", "twins"],
    ["this is a sailboat", "sailboat"],
    ["this is my bottom", "bottom"],
    ["this is my thigh", "thigh"],
    ["this is the laundry room", "laundry-room"],
    ["wait for the crossing guard", "crossing-guard"]
  ]);
  // Các bản Dan đã được duyệt chỉ áp dụng trong lớp 6.
  const grade6DanWords = new Set(["save", "funny", "sofa", "appliance", "apricot blossom", "athlete", "automatically", "badminton", "balcony", "bathroom", "bedroom", "bin", "capital", "cartoon", "cave", "celebrate", "channel", "city", "classmate", "clever", "comedy", "competition", "confident", "continent", "convenient", "creative", "curly hair", "decorate", "desert", "documentary", "environment", "famous", "fireworks", "football", "forest", "fridge", "friendly", "future", "glasses", "helpful", "homework", "housework", "human", "island", "kind", "kitchen", "landmark", "library", "living room", "lucky money", "market", "mountain", "move", "museum", "neighbourhood", "news", "notebook", "palace", "peaceful", "peach blossom", "plastic", "playground", "pollution", "post office", "programme", "racket", "railway station", "recognise", "recycle", "reduce", "relative", "remote control", "repair", "reuse", "river", "robot", "smart home", "solar energy", "space", "square", "subject", "swimming", "team", "technology", "temple", "timetable", "travel", "uniform", "viewer", "visit", "volleyball", "wardrobe", "waterfall", "wireless", "wish"]);
  // Bản Dan được người dùng duyệt riêng cho lớp 7.
  const grade7DanWords = new Set(["hobby","gardening","collecting coins","making models","building dollhouses","cycling","taking photos","creativity","exercise","vegetable","fruit","sunburn","water","sleep","outdoor activity","balanced diet","volunteer","donate","rubbish","plant trees","clean up","nursing home","used clothes","community service","painting","portrait","guitar","drum","violin","artist","performance","water puppet show","noodle","rice","omelette","flour","pepper","lemonade","tofu","ingredient","school gate","classroom","laboratory","library","computer room","playground","school uniform","entrance examination","traffic light","helmet","seat belt","pavement","pedestrian","zebra crossing","road sign","traffic jam","comedy","cartoon","documentary","actor","actress","cinema","ticket","gripping","festival","parade","costume","fireworks","lantern","feast","mask","celebration","solar panel","wind turbine","coal","oil","light bulb","electricity","renewable energy","non-renewable energy","electric car","flying car","spaceship","helicopter","boat","train","passenger","driverless","kangaroo","koala","castle","island","coast","tower","landmark","native speaker"]);
  // Bản Dan được người dùng duyệt riêng cho lớp 8.
  const grade8DanWords = new Set(["alien", "ancestor", "astronaut", "bargain", "be keen on", "board game", "buffalo", "bullying", "carbon footprint", "communal house", "communicate", "concentrate", "connection", "convenience store", "costume", "craft kit", "custom", "customer", "cycling", "device", "discount", "discover", "earthquake", "emergency kit", "endangered species", "ethnic group", "exercise", "experiment", "family meal", "farmer", "flood", "forum", "galaxy", "gardening", "gathering", "gong", "gravity", "greet", "habit", "habitat", "harvest", "headset", "herd", "hologram", "independent", "invention", "knitting", "laboratory", "landslide", "lantern", "leisure", "lifestyle", "message", "mountain", "notification", "offering", "online learning", "orchard", "origami", "oxygen", "paddy field", "peaceful", "peer pressure", "planet", "pollution", "price tag", "protect", "punctual", "receipt", "recycle", "rescue worker", "respect", "reunion", "reusable bag", "river", "robot", "school club", "scientist", "shelter", "shopping centre", "spaceship", "stilt house", "storm", "stress", "supermarket", "surface", "technology", "teenager", "terraced field", "tradition", "translation", "typhoon", "video call", "village", "weave", "webcam"]);
  // Giọng Dan lớp 9 đã được người dùng duyệt.
  const grade9DanWords = new Set(["artisan","pottery","handicraft","community helper","delivery worker","firefighter","look after","hand down","traffic congestion","skytrain","concrete jungle","public transport","pedestrian zone","bus stop","amenity","crowded","balanced diet","mental health","time management","priority","distraction","deadline","sleep","physical activity","heritage","monument","generation","preserve","ancient","memory","museum","historical site","experience","embarrassing","thrilling","memorable","explore","camping","confidence","achievement","extended family","nuclear family","privacy","household appliance","convenient","generation gap","living standard","family gathering","waterfall","cave","landscape","rainforest","coral reef","spectacular","limestone","conservation","itinerary","destination","accommodation","package holiday","tour guide","souvenir","eco-tourism","local cuisine","accent","fluency","vocabulary","pronunciation","official language","bilingual","mother tongue","communication","ocean","continent","ecosystem","climate change","wildlife","natural resource","biodiversity","polar region","touchscreen","charger","tablet","keyboard","battery life","portable","smartwatch","application","career","qualification","engineer","architect","chef","interview","strength","vocational training"]);
  const topicWordRecording = text => {
    const word = text.toLowerCase();
    const colorExample = /\/grade\/lop2\/colors\.html$/i.test(new URL(document.baseURI).pathname) && window.DanhColorExampleRecordings?.get(word);
    if (colorExample) return colorExample;
    const exampleTopic = document.body?.dataset.topic || new URL(document.baseURI).pathname.match(/\/grade\/lop2\/(verbs|fruits|fooddrinks)\.html$/i)?.[1];
    const example = Object.values(window.DanhGrade2Examples?.[exampleTopic] || {}).find(item => item.sentence.toLowerCase() === word);
    if (example) return example.file;
    const animalExample = animalsPage && window.DanhAnimalExamples?.recordings.get(word);
    if (animalExample) return animalExample;
    if (/\/grade\/lop6\//.test(document.baseURI) && grade6DanWords.has(word)) return `grade/lop6/assets/audio/dan-20261226/${word.replaceAll(' ', '-')}.mp3`;
    if (/\/grade\/lop7\//.test(document.baseURI) && grade7DanWords.has(word)) return `grade/lop7/assets/audio/dan-20261227/${word.replaceAll(' ', '-')}.mp3`;
    if (/\/grade\/lop8\//.test(document.baseURI) && grade8DanWords.has(word)) return `grade/lop8/assets/audio/dan-20261226/${word.replaceAll(' ', '-')}.mp3`;
    if (/\/grade\/lop9\//.test(document.baseURI) && grade9DanWords.has(word)) return `grade/lop9/assets/audio/dan-20261228/${word.replaceAll(' ', '-')}.mp3`;
    if (grade2Speech && grade2TurboVocabulary.has(word)) {
      return `shared/answer-audio/grade2-adam-turbo-20261210/${word.replaceAll(' ', '-')}.mp3`;
    }
    const sentence = grade2Speech && grade2TurboSentences.get(word.replace(/[.!?]+$/, ''));
    if (sentence) return `shared/answer-audio/grade2-adam-turbo-20261210/sentences/${sentence}.mp3`;
    const topic = document.body?.dataset.topic;
    if (topic === 'dates') return window.DanhDatesRecording?.(text) || null;
    const recordings = topic === 'bodyparts' ? window.bodyPartsLesson?.wordRecordings : window.grade2ExtendedTopics?.[topic]?.wordRecordings;
    return recordings && Object.hasOwn(recordings, word) ? recordings[word] : null;
  };
  const audioURL = text => new URL(topicWordRecording(text) || (libraryWord(text)
    ? vocabularyVoiceLibrary[text.toLowerCase()]
    : feelingFruitVocabulary(text)
    ? `shared/answer-audio/feeling-fruits-adam-20261111/${answerAudioKey(text)}.mp3`
    : clothesVocabulary(text)
    ? `shared/answer-audio/clothes-adam-20261109/${answerAudioKey(text)}${text.toLowerCase() === 'tie' ? '-v2' : ''}.mp3`
    : adamVocabulary(text)
    ? `shared/answer-audio/adam-vocabulary/${answerAudioKey(text)}.mp3${animalsPage && text.toLowerCase() === 'hippo' ? '?v=adam-hippo-20261109' : ''}`
    : animalRecording(text)
    ? `grade/lop2/assets/audio/animals/${text.toLowerCase()}.mp3`
    : grade2SlowWord(text)
    ? `shared/answer-audio/grade2-slow/${text.toLowerCase()}.mp3`
    : `shared/answer-audio/${answerAudioKey(text)}.mp3`),base).href;
  function preparePlayer(entry){if(!entry.url || entry.player)return;const player=new Audio(entry.url);player.preload='auto';entry.player=player;player.load();}
  function releasePlayer(entry){if(!entry.player)return;entry.player.pause();entry.player.removeAttribute('src');entry.player.load();entry.player=null;}
  function queueAudio(text,player=false){
    const clean=cleanAnswerSpeech(text);if(!clean || deviceOnlyWord(clean) || !answerSpeechEnabled())return;
    const key=answerAudioKey(clean),existing=gameAudio.get(key);
    if(existing){if(player){existing.preloadPlayer=true;preparePlayer(existing);}gameAudio.delete(key);gameAudio.set(key,existing);return;}
    if(mediaQueue.length>=9)return;
    const entry={kind:'audio',key,src:audioURL(clean),preloadPlayer:player};gameAudio.set(key,entry);mediaQueue.push(entry);trimGameAudio();
  }
  const localMedia = value => {try {const url=new URL(value,document.baseURI);return url.origin===base.origin && url.pathname.startsWith(base.pathname) && /^https?:$/.test(url.protocol) && /\.(?:webp|png|jpe?g|svg|avif)$/i.test(url.pathname) ? url.href : null;}catch{return null;}};
  function trimGameAudio() {
    for (const [key, entry] of gameAudio) {
      if (gameAudio.size <= 12 && mediaBytes <= 2 * 1024 * 1024) break;
      if (!entry.url || entry.url === answerAudio?.src) continue;
      releasePlayer(entry);URL.revokeObjectURL(entry.url);mediaBytes-=entry.bytes;gameAudio.delete(key);
    }
  }
  function pumpGameMedia() {
    if (!mediaAllowed()) return;
    while (mediaBusy < 2 && mediaQueue.length) {
      const entry=mediaQueue.shift();
      if (entry.kind === 'audio' && !answerSpeechEnabled()) {gameAudio.delete(entry.key);continue;}
      mediaBusy++;
      const controller=new AbortController();mediaControllers.add(controller);
      const timer=setTimeout(()=>controller.abort(),5000);
      (async()=>{
        try {
          const response=await fetch(entry.src,{signal:controller.signal,credentials:'same-origin',priority:entry.preloadPlayer?'high':'low',cache:'default',redirect:'error'});
          if(!response.ok || Number(response.headers.get('content-length'))>1024*1024) {await response.body?.cancel();throw Error('media');}
          const reader=response.body?.getReader();if(!reader)throw Error('body');
          const chunks=[];let bytes=0;
          while(true){const part=await reader.read();if(part.done)break;bytes+=part.value.byteLength;if(bytes>1024*1024){await reader.cancel();throw Error('size');}chunks.push(part.value);}
          if(controller.signal.aborted || !mediaAllowed())throw Error('paused');
          entry.url=URL.createObjectURL(new Blob(chunks,{type:response.headers.get('content-type')||'audio/mpeg'}));entry.bytes=bytes;mediaBytes+=bytes;if(entry.preloadPlayer)preparePlayer(entry);trimGameAudio();
        } catch {if(gameAudio.get(entry.key)===entry)gameAudio.delete(entry.key);}
        finally {clearTimeout(timer);mediaControllers.delete(controller);mediaBusy--;pumpGameMedia();}
      })();
    }
  }
  function prepareGameMedia(items, surface) {
    if(surface)surface.dataset.danhGameSurface='';
    const panel=surface?.closest('.tab-content,[role="tabpanel"],.g6-panel');
    if(panel)mediaPanelObserver?.observe(panel,{attributes:true,attributeFilter:['hidden','class']});
    if(surface && surface!==panel)mediaPanelObserver?.observe(surface,{attributes:true,attributeFilter:['hidden']});
    const hiddenParent=surface?.closest('[hidden]');
    if(hiddenParent && hiddenParent!==panel && hiddenParent!==surface)mediaPanelObserver?.observe(hiddenParent,{attributes:true,attributeFilter:['hidden']});
    const upcoming=(items || []).filter(Boolean).slice(0,3);
    preparedWindows.set(surface || null,upcoming);
    if(preparedWindows.size>8)preparedWindows.delete(preparedWindows.keys().next().value);
    if(!mediaAllowed() || !surfaceVisible(surface))return;
    for(const item of upcoming){
      const text=cleanAnswerSpeech(typeof item==='string'?item:item.text || item.name || item.term || '');
      queueAudio(text);
      const sources=[item.image,...String(item.visual || item.photo || '').matchAll(/(?:href|src)=["']([^"']+)["']/g)].map(v=>typeof v==='string'?v:v?.[1]).filter(Boolean);
      for(const value of sources.slice(0,2)){
        const src=localMedia(value);if(!src || gameImages.has(src))continue;
        const image=new Image();image.decoding='async';image.fetchPriority='low';gameImages.set(src,image);image.src=src;image.decode?.().catch(()=>{if(gameImages.get(src)===image)gameImages.delete(src);});
        if(gameImages.size>6){const oldest=gameImages.keys().next().value,previous=gameImages.get(oldest);gameImages.delete(oldest);if(!previous.complete)previous.src='';}
      }
    }
    clearTimeout(mediaTimer);mediaTimer=setTimeout(pumpGameMedia,0);
  }
  const pauseGameMedia = () => {clearTimeout(mediaTimer);for(const c of mediaControllers)c.abort();mediaQueue.length=0;for(const [key,e] of gameAudio)if(!e.url)gameAudio.delete(key);for(const [src,image] of gameImages)if(!image.complete){image.src='';gameImages.delete(src);}};
  const resumeGameMedia = () => {if(!mediaAllowed())return;for(const [surface,items] of preparedWindows){if(surface?.isConnected===false){preparedWindows.delete(surface);continue;}if(surfaceVisible(surface))prepareGameMedia(items,surface);}};
  // Only observe game panels: button feedback and animation classes elsewhere
  // must not schedule another media preparation pass.
  window.DanhGameFlow={prepare:prepareGameMedia,isPlaying:gamePlaying,speechRate:grade2Speech ? .82 : .95,audioRate:grade2Speech ? .85 : 1.15,
    get stats(){return {ready:[...gameAudio.values()].filter(e=>e.url).length,pending:mediaQueue.length,active:mediaBusy,bytes:mediaBytes,images:gameImages.size};}};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGameMedia();else {resumeGameMedia();window.DanhVocabularyCards?.warm();}});
  window.addEventListener('offline',pauseGameMedia);
  window.addEventListener('online',()=>{resumeGameMedia();window.DanhVocabularyCards?.warm();});
  document.addEventListener('danh-learning-effects-change',()=>{if(!answerSpeechEnabled())pauseGameMedia();else {resumeGameMedia();window.DanhVocabularyCards?.warm();}});
  connection?.addEventListener?.('change',()=>{if(!mediaAllowed())pauseGameMedia();else {resumeGameMedia();window.DanhVocabularyCards?.warm();}});
  window.addEventListener('pagehide',()=>{mediaClosed=true;pauseGameMedia();for(const e of gameAudio.values())if(e.url){releasePlayer(e);URL.revokeObjectURL(e.url);}gameAudio.clear();gameImages.clear();mediaBytes=0;});
  window.addEventListener('pageshow',()=>{mediaClosed=false;resumeGameMedia();window.DanhVocabularyCards?.warm();});
  document.documentElement.dataset.answerSpeechVersion='audio-1';
  const answerSpeechState=(state,mode,text)=>{document.documentElement.dataset.answerSpeechState=state;document.documentElement.dataset.answerSpeechMode=mode;document.documentElement.dataset.answerSpeechText=text;document.dispatchEvent(new CustomEvent('danh-answer-speech',{detail:{state,mode,text}}));};
  let finishAnswerSpeech,answerAudio,manualSpeech,answerSpeechToken=0;
  let tapContext,cardTap;
  function stopCardTap(){if(cardTap){cardTap.stop();cardTap=null;}}
  function playCardTap(){
    if(document.hidden||!answerSpeechEnabled())return;
    try{
      if(!window.DanhLearningEffects&&C.parse(window.DanhLearners.storage.getItem('danh-vocabulary-effects-v1'),{})?.sound===false)return;
      const Context=window.AudioContext||window.webkitAudioContext;
      if(!Context)return;
      tapContext ||= new Context();
      if(tapContext.state==='suspended')tapContext.resume().catch(()=>{});
      stopCardTap();
      const tone=tapContext.createOscillator(),volume=tapContext.createGain(),start=tapContext.currentTime;
      tone.frequency.setValueAtTime(700,start);
      tone.frequency.exponentialRampToValueAtTime(480,start+.045);
      volume.gain.setValueAtTime(.0001,start);
      volume.gain.exponentialRampToValueAtTime(.025,start+.004);
      volume.gain.exponentialRampToValueAtTime(.0001,start+.055);
      tone.connect(volume);volume.connect(tapContext.destination);
      tone.onended=()=>{if(cardTap===tone)cardTap=null;tone.disconnect();volume.disconnect();};
      tone.start(start);tone.stop(start+.055);cardTap=tone;
    }catch{}
  }
  const stopAnswerSpeech=()=>{answerSpeechToken++;if(answerAudio){answerAudio.onended=answerAudio.onplaying=answerAudio.onerror=null;answerAudio.pause();if([...gameAudio.values()].some(entry=>entry.player===answerAudio)){try{answerAudio.currentTime=0;}catch{}}else {answerAudio.removeAttribute('src');answerAudio.load();}answerAudio=null;}finishAnswerSpeech?.();try{window.speechSynthesis?.cancel();}catch{}};
  const stopListening=()=>{stopCardTap();stopAnswerSpeech();};
  const playAnswerAudio=(text,manual=false,vocabulary=false)=>{
    const cached=gameAudio.get(answerAudioKey(text));
    const audio=cached?.player || new Audio(cached?.url || audioURL(text));answerAudio=audio;
    try{audio.currentTime=0;}catch{}
    const studyRate = grade2Speech && vocabulary ? .70 : grade2Speech || manual ? .85 : window.DanhYoungSpeech?.audioRate || 1;
    audio.playbackRate=topicWordRecording(text)||libraryWord(text)||adamVocabulary(text)||grade2SlowWord(text)?1:!grade2Speech&&gamePlaying()?window.DanhGameFlow.audioRate:studyRate;
    audio.preservesPitch=true;
    return new Promise(resolve=>{
      let finished=false;
      let timeout;
      const done=(success=true)=>{if(finished)return;finished=true;clearTimeout(timeout);audio.onended=audio.onplaying=audio.onerror=null;if(finishAnswerSpeech===done)finishAnswerSpeech=null;if(answerAudio===audio)answerAudio=null;resolve(success);};
      const timedOut=(started)=>{if(finished)return;try{audio.pause();if(!cached?.player){audio.removeAttribute('src');audio.load();}}catch{}done(started);};
      // A request that never starts should not hold the whole learning round.
      // Once playback starts, allow the recording to finish at its normal speed.
      timeout=setTimeout(()=>timedOut(false),5000);finishAnswerSpeech=done;
      audio.onended=()=>{answerSpeechState('ended','audio',text);done();};
      audio.onplaying=()=>{if(!finished){clearTimeout(timeout);timeout=setTimeout(()=>timedOut(true),Math.max(20000,text.length*180+4000));answerSpeechState('playing','audio',text);}};
      const failed=()=>{if(finished)return;document.dispatchEvent(new CustomEvent('danh-answer-speech',{detail:{state:'error',mode:'audio',text}}));done(false);};
      audio.onerror=failed;try{Promise.resolve(audio.play()).catch(failed);}catch{failed();}
    });
  };
  window.DanhAnswerSpeech={
    prepare(texts){if(!mediaAllowed())return;for(const text of (texts || []).slice(0,8))queueAudio(text,true);clearTimeout(mediaTimer);mediaTimer=setTimeout(pumpGameMedia,0);},
    listen(text,{vocabulary=false}={}){
      manualSpeech=this.say(text,{manual:true,vocabulary});
      return manualSpeech;
    },
    whenListeningFinishes(){return Promise.resolve(manualSpeech);},
    say(text,{manual=window.DanhListenControls?.isManualRequest() || false,preferSpeech=false,vocabulary=false}={}){
      if((!manual&&!answerSpeechEnabled())||document.hidden)return false;
      const clean=cleanAnswerSpeech(text);
      if(!clean)return false;
      try{
        stopAnswerSpeech();
        const speechToken=answerSpeechToken;
        const deviceOnly=deviceOnlyWord(clean);
        if(!deviceOnly&&(manual||grade2Speech||gamePlaying()||navigator.onLine===false)&&!preferSpeech){
          try{if(navigator.audioSession)navigator.audioSession.type='playback';}catch{}
          return playAnswerAudio(clean,manual,vocabulary).then(played=>played || (speechToken===answerSpeechToken && !document.hidden && this.say(clean,{manual,preferSpeech:true,vocabulary})));
        }
        const voices=(window.speechSynthesis?.getVoices?.()||[]).filter(v=>/^en(?:[-_]|$)/i.test(v.lang));
        const useUSVoice=usDeviceWord(clean);
        if(!window.SpeechSynthesisUtterance||!window.speechSynthesis||(!voices.length&&!useUSVoice))return preferSpeech||deviceOnly?false:playAnswerAudio(clean,manual,vocabulary);
        const utterance=new window.SpeechSynthesisUtterance(clean);utterance.lang=useUSVoice?'en-US':'en-GB';utterance.rate=gamePlaying()?window.DanhGameFlow.speechRate:.82;
        if(window.DanhYoungSpeech){
          window.DanhYoungSpeech.configure(utterance);
        }else{
          const matching=voices.filter(v=>v.lang.replace('_','-').toLowerCase()===utterance.lang.toLowerCase());
          const candidates=matching.length?matching:voices;
          utterance.voice=candidates.find(v=>/Natural|Google|Samantha/i.test(v.name||''))||candidates[0]||null;
          utterance.pitch=1;
          utterance.volume=1;
        }
        if(grade2Speech && vocabulary && !useUSVoice)utterance.rate=.72;
        return new Promise(resolve=>{
          let finished=false;
          const done=()=>{if(finished)return;finished=true;clearTimeout(timeout);if(finishAnswerSpeech===done)finishAnswerSpeech=null;resolve(true);};
          let timeout=setTimeout(()=>{if(finished)return;done();try{window.speechSynthesis.cancel();}catch{}},5000);
          finishAnswerSpeech=done;
          utterance.onstart=()=>{if(finished)return;clearTimeout(timeout);timeout=setTimeout(()=>{if(finished)return;done();try{window.speechSynthesis.cancel();}catch{}},Math.max(20000,clean.length*180+4000));answerSpeechState('playing','speech',clean);};
          const fallback=()=>{if(finished)return;if(speechToken!==answerSpeechToken||(!manual&&!answerSpeechEnabled())||document.hidden){done();return;}clearTimeout(timeout);if(deviceOnly){done();return;}playAnswerAudio(clean,manual,vocabulary).then(done);};
          utterance.onend=()=>{if(finished)return;answerSpeechState('ended','speech',clean);done();};utterance.onerror=event=>{if(['canceled','interrupted'].includes(event.error))done();else fallback();};
          try{window.speechSynthesis.speak(utterance);}catch{fallback();}
        });
      }catch{return false;}
    },
    textForQuestion(question){
      const answer=String(question.answer??question.answers?.[0]??'').split('|')[0];
      // Ngữ điệu/nhịp và nhãn âm cần nghe câu tiếng Anh mẫu, không đọc nhãn tiếng Việt.
      const example=String(question.prompt||'').match(/[“"]([^”"]+)[”"]/)?.[1];
      return /[\u00c0-\u1ef9↗↘→]/.test(answer)||/^\/[^/]+\/$/.test(answer)?example:answer;
    },
    question(question){
      return this.say(this.textForQuestion(question));
    },
    stop:stopListening
  };
  window.addEventListener('pagehide',stopListening);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopListening();});
  const memory = () => { const map = new Map(); return {get length(){return map.size;},key(i){return [...map.keys()][i]??null;},getItem(k){return map.get(k)??null;},setItem(k,v){map.set(k,String(v));},removeItem(k){map.delete(k);}}; };
  function available(type) { try { const s=window[type], k='danh-profile-check'; s.setItem(k,'1');s.removeItem(k);return s; } catch { return null; } }
  const local = available('localStorage'), session = available('sessionStorage');
  const temporary=memory();
  if(!local && !session){
    const existing=C.parse(window.name)?.temporaryData;
    if(existing && typeof existing==='object')Object.entries(existing).forEach(([k,v])=>temporary.setItem(k,v));
    const set=temporary.setItem,remove=temporary.removeItem;
    const flush=()=>{const state=C.parse(window.name,{}),data={};for(let i=0;i<temporary.length;i++){const k=temporary.key(i);data[k]=temporary.getItem(k);}window.name=JSON.stringify({...state,temporaryData:data});};
    temporary.setItem=(k,v)=>{set(k,v);flush();};temporary.removeItem=k=>{remove(k);flush();};
  }
  const raw = local || session || temporary, store = C.createStore(raw);
  const SESSION = 'danh-learner-session-v1';
  let tab;
  try { tab=C.parse(window.name)?.danhTab; } catch {}
  if (!tab) { tab=crypto.randomUUID?.() || Math.random().toString(36).slice(2); window.name=JSON.stringify({...C.parse(window.name,{}),danhTab:tab}); }
  let saved=session ? C.parse(session.getItem(SESSION)) : C.parse(window.name)?.learnerSession;
  const confirmed=saved?.tab===tab && Date.now()-saved.at<12*60*60*1000;
  const current=confirmed ? store.get(saved.id) : null;
  let host, shadow, overlay, panel, returnFocus, bodyOverflow='', errorMessage='', mustReload=false;
  function guestStorage() {
    const key='danh-learner-guest-session-v1', data=memory();
    let savedGuest;
    try { savedGuest=(session && C.parse(session.getItem(key))) || C.parse(window.name)?.guestSession; } catch { savedGuest=C.parse(window.name)?.guestSession; }
    if(savedGuest?.tab===tab && savedGuest.data && typeof savedGuest.data==='object') {
      Object.entries(savedGuest.data).forEach(([k,v])=>{if(C.validKey(k) && typeof v==='string')data.setItem(k,v);});
    }
    const set=data.setItem,remove=data.removeItem;
    const flush=()=>{
      const values={};for(let i=0;i<data.length;i++){const k=data.key(i);values[k]=data.getItem(k);}
      const value={tab,data:values};
      try { if(session){session.setItem(key,JSON.stringify(value));return;} } catch {}
      window.name=JSON.stringify({...C.parse(window.name,{}),guestSession:value});
    };
    data.setItem=(k,v)=>{if(!C.validKey(String(k)))throw Error('Unsupported learning key');set(k,v);flush();};
    data.removeItem=k=>{remove(k);flush();};
    data.clear=()=>{for(const k of Array.from({length:data.length},(_,i)=>data.key(i)))remove(k);flush();};
    return data;
  }
  const storage=current ? store.scope(current.id, storageError, tab) : guestStorage();
  // This document keeps its own storage scope, including during pagehide after a switch.
  window.DanhLearners={current,storage,open:()=>show(store.list().length?'list':'create'),manage:()=>show(current?'manage':store.list().length?'list':'create'),endSession:()=>{if(session){session.removeItem(SESSION);session.removeItem('danh-learner-guest-session-v1');}window.name=JSON.stringify({danhTab:tab});location.reload();}};
  function storageError(reason) { errorMessage=reason==='quota' ? 'Máy chưa lưu được thay đổi mới. Em hãy tải bản sao lưu và giải phóng bộ nhớ.' : 'Hồ sơ đã thay đổi ở tab khác. Em hãy tải lại trang để tiếp tục.'; if (shadow) { const notice=shadow.getElementById('storage-warning');notice.textContent=errorMessage;notice.hidden=false; } }
  function select(id) {
    const p=store.get(id); if(!p) {show('list');return;}
    const value={id,tab,at:Date.now()};
    try { if(session) session.setItem(SESSION,JSON.stringify(value)); else window.name=JSON.stringify({...C.parse(window.name,{}),danhTab:tab,learnerSession:value}); store.remember(id); }
    catch { storageError('quota');return; }
    // Reload initializes every learning module with the newly selected learner.
    location.reload();
  }
  function el(tag, text, cls) { const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e; }
  function button(text, fn, cls='') { const b=el('button',text,cls);b.type='button';b.addEventListener('click',fn);return b; }
  function info(text) { panel.append(el('p',text,'muted')); }
  function heading(text, icon='🌟') { panel.append(el('div',icon,'mascot'),el('h1',text)); }
  function hide() { if(mustReload || (current && !store.get(current.id)))return; overlay.hidden=true; document.body.style.overflow=bodyOverflow; [...document.body.children].filter(e=>e!==host).forEach(e=>{if(e.dataset.learnerInert==='1'){e.inert=false;delete e.dataset.learnerInert;}});if(returnFocus?.isConnected)returnFocus.focus(); }
  function show(mode='list') {
    if (!shadow) return;
    if(mustReload && mode!=='list')mode='conflict';
    if(overlay.hidden){returnFocus=shadow.activeElement || document.activeElement;bodyOverflow=document.body.style.overflow;}
    panel.replaceChildren();overlay.hidden=false;document.body.style.overflow='hidden';
    [...document.body.children].filter(e=>e!==host && !['SCRIPT','STYLE','LINK'].includes(e.tagName)).forEach(e=>{if(!e.inert){e.inert=true;e.dataset.learnerInert='1';}});
    if (!mustReload && (!current || store.get(current.id)) && mode!=='conflict') panel.append(button('Đóng ✕',hide,'close'));
    if (mode==='create' || mode==='edit') {
      const editing=mode==='edit', p=editing?store.get(current.id):null;
      heading(editing?'Hồ sơ của '+p.name:'Lưu dữ liệu học',p?.avatar || '🌱');
      if(!editing)info('Đặt tên để giữ và tiếp tục dữ liệu học trên trình duyệt này.');
      if(editing)info('Đổi tên vẫn giữ nguyên lộ trình đã học.');
      const form=el('form'); const label=el('label','Tên của em');label.htmlFor='learner-name';
      const input=el('input');input.id='learner-name';input.name='learnerName';input.placeholder='Ví dụ: Minh, Hoa, Nam';input.autocomplete='nickname';input.maxLength=80;input.required=true;input.value=p?.name||'';
      form.append(label,input,el('p','Chọn một bạn đồng hành','muted'));
      let avatar=p?.avatar || C.avatars[store.list().length % C.avatars.length];
      const choices=el('div',undefined,'avatars');choices.role='group';choices.setAttribute('aria-label','Bạn đồng hành');
      C.avatars.forEach(a=>{const b=button(a,()=>{avatar=a;[...choices.children].forEach(x=>x.setAttribute('aria-pressed',String(x.textContent===a)));});b.setAttribute('aria-label','Chọn '+a);b.setAttribute('aria-pressed',String(a===avatar));choices.append(b);});form.append(choices);
      const legacy=!editing && !store.list().length && Object.keys(store.legacy()).length>0;
      let checkbox;
      if(legacy){const l=el('label',undefined,'check');checkbox=el('input');checkbox.type='checkbox';checkbox.checked=true;l.append(checkbox,el('span','Giữ lộ trình đã học trên máy này cho tên này.'));form.append(l);}
      const error=el('p',undefined,'error');error.role='alert';form.append(error);
      const submit=el('button',editing?'Lưu thay đổi':'Vào học ngay','primary');submit.type='submit';form.append(submit);
      form.addEventListener('submit',e=>{e.preventDefault();try{if(editing){store.rename(p.id,input.value,avatar);location.reload();}else{const created=store.create(input.value,avatar,!!checkbox?.checked);select(created.id);}}catch(err){error.textContent=err.name==='QuotaExceededError'?'Máy chưa đủ chỗ lưu hồ sơ. Em thử giải phóng bộ nhớ nhé.':err.message||'Chưa lưu được hồ sơ. Em thử lại nhé.';}});
      panel.append(form);if(store.list().length)panel.append(button('← Chọn tên có sẵn',()=>show('list'),'wide'));
      input.focus();
    } else if(mode==='manage' && current) {
      const p=store.get(current.id);if(!p){show('list');return;}
      heading(p.name+' và hành trình học',p.avatar);
      const route=C.parse(storage.getItem('danh:learner-route:v1'));
      if(route?.path && safePath(route.path)) {info('Gần đây: '+route.title);const a=el('a','Tiếp tục bài gần đây →','primary link');a.href=new URL(route.path,location.origin).href;panel.append(a);}
      info('Lộ trình, phần cần ôn và lựa chọn hiệu ứng được lưu riêng cho em.');
      panel.append(button('✏️ Đổi tên / bạn đồng hành',()=>show('edit'),'wide'),button('📥 Tải bản sao lưu',download,'wide'),button('📂 Khôi phục từ bản sao lưu',importFile,'wide'),button('👋 Kết thúc phiên học',window.DanhLearners.endSession,'wide'),button('Xóa hồ sơ này',()=>show('delete'),'danger wide'));
    } else if(mode==='delete' && current) {
      heading('Xóa hồ sơ '+current.name+'?',current.avatar);info('Lộ trình của tên này sẽ bị xóa trên trình duyệt này. Các tên khác vẫn được giữ. Em có thể tải bản sao lưu trước.');
      panel.append(button('Tải bản sao lưu',download,'wide'),button('Giữ lại hồ sơ',()=>show('manage'),'primary'),button('Xác nhận xóa hồ sơ',()=>{store.remove(current.id);window.DanhLearners.endSession();},'danger wide'));
    } else if(mode==='conflict') {
      mustReload=true;
      heading('Mình cập nhật lộ trình nhé','🌱');info(errorMessage || 'Lộ trình đang được cập nhật ở một tab khác. Tải lại để tiếp tục với kết quả mới nhất.');panel.append(button('Tải lại để tiếp tục',()=>location.reload(),'primary'));
    } else {
      heading(current?'Chọn người học':'Lưu dữ liệu học','🌱');
      const list=el('div',undefined,'profiles'),profiles=store.list();profiles.forEach((p,i)=>{const b=button('',()=>select(p.id),'profile');b.append(el('span',p.avatar,'avatar'),el('strong',p.name));if(p.id===current?.id)b.append(el('small','Đang học'));else if(profiles.some(other=>other.id!==p.id && other.name===p.name && other.avatar===p.avatar))b.append(el('small','Hồ sơ #'+(i+1)));list.append(b);});panel.append(list,button('+ Thêm người học',()=>show('create'),'primary'),button('Khôi phục từ bản sao lưu',importFile,'wide'));
    }
    if(!local || mode==='manage')info(local?'Hồ sơ được lưu trên trình duyệt này, chưa đồng bộ sang thiết bị khác.':'Trình duyệt đang chặn lưu lâu dài. Hãy tải bản sao lưu trước khi đóng phiên.');
    if(mode!=='create' && mode!=='edit')panel.querySelector('button')?.focus();
  }
  function safePath(path) {try{const u=new URL(path,location.origin);return u.origin===location.origin && /\.html$/.test(u.pathname) && !u.pathname.includes('..');}catch{return false;}}
  function download() {
    try {const blob=new Blob([JSON.stringify(store.backup(current.id),null,2)],{type:'application/json'});const url=URL.createObjectURL(blob), a=el('a');a.href=url;a.download='danh-ho-so-'+current.id+'.json';shadow.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch(err){storageError('quota');}
  }
  function importFile() {
    const input=el('input');input.type='file';input.accept='.json,application/json';input.hidden=true;panel.append(input);
    input.onchange=async()=>{try{const file=input.files?.[0];if(!file)return;if(file.size>5000000)throw Error('Tệp sao lưu quá lớn.');const p=store.restore(await file.text());select(p.id);}catch(err){const e=el('p',err.message,'error');e.role='alert';panel.append(e);}finally{input.remove();}};input.click();
  }
  function mount() {
    host=el('danh-learner');shadow=host.attachShadow({mode:'open'});
    const css=el('link');css.rel='stylesheet';css.href=new URL('shared/learner-profile.css?v=save-chip-20261025',base).href;shadow.append(css);
    const bar=el('div',undefined,current?'bar':'bar is-guest');
    if(current)bar.append(el('span',current.avatar+' '+current.name,'bar-name'));
    if(current)bar.append(button('Đổi người học',()=>show('list')),button('Hồ sơ',()=>show('manage')));
    else bar.append(button('Lưu dữ liệu học',window.DanhLearners.open,'primary login'));
    const notice=el('p',local?'': 'Trình duyệt chặn lưu lâu dài. Tiến độ chỉ giữ trong phiên này.','warning');notice.id='storage-warning';notice.role='status';notice.hidden=!!local;shadow.append(bar,notice);
    overlay=el('div',undefined,'overlay');overlay.hidden=true;panel=el('section',undefined,'sheet');panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','Hồ sơ người học');overlay.append(panel);shadow.append(overlay);document.body.prepend(host);
    shadow.addEventListener('keydown',e=>{if(overlay.hidden)return;if(e.key==='Escape'){e.preventDefault();hide();}if(e.key==='Tab'){const items=[...panel.querySelectorAll('button,input,a[href]')].filter(x=>!x.hidden && !x.disabled);const first=items[0],last=items.at(-1),active=shadow.activeElement;if(e.shiftKey && active===first){e.preventDefault();last?.focus();}else if(!e.shiftKey && active===last){e.preventDefault();first?.focus();}}});
    if(current && /(practice|lesson|unit\d|grammar|flashcard|\/topics\/|bodyparts|animals|food|clothes|numbers|phonetic)/i.test(location.pathname) && !/-index\.html$/.test(location.pathname) && !/\/grammar\.html$/.test(location.pathname)) {
      storage.setItem('danh:learner-route:v1',JSON.stringify({path:location.pathname+location.search,title:document.title.split('|')[0].trim(),at:Date.now()}));
    }
  }
  window.addEventListener('storage',e=>{
    if(!current)return;
    if(e.key===C.INFO+current.id && !store.get(current.id)){storage.lock();errorMessage='Hồ sơ này đã được xóa ở tab khác. Em hãy chọn người học để tiếp tục.';show('list');}
    else if(e.key?.startsWith(storage.prefix) && e.key!==storage.prefix+'danh:learner-route:v1') {
      const key=e.key.slice(storage.prefix.length);
      if(storage.read.has(key) && storage.writer(key)!==tab && storage.read.get(key)!==e.newValue){storage.lock();show('conflict');}
    }
  });
  document.addEventListener('DOMContentLoaded',mount,{once:true});
})();
