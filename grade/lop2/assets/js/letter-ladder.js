(function(){
 'use strict';
 const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
 const advances=new WeakMap();
 function mount({topic,words,storage,selected,goSpelling,rerender,effects,chooseGroup,allowStandalone=true,onComplete,grade=Number(document.body.dataset.grade)||2}){
  effects=effects||window.DanhLearningEffects;
  const game=window.DanhLetterLadderCore.create(storage,topic,words,{chooseGroup,grade});
  const button=(text,action,cls='')=>{const n=make('button',text,cls);n.type='button';n.onclick=event=>{if(n.isConnected&&!n.disabled)action(event);};return n;};
  const fx=(kind,target)=>effects?.feedback(kind,target);
  let cancelAdvance=()=>{};
  function queueAdvance(stage,round,task,speech){
   advances.get(stage)?.();const next=stage.querySelector('.ll-actions .ll-primary');if(!next)return;
   let canceled=false,cleaned=false,timer,release;
   const visible=()=>stage.isConnected&&!document.hidden&&!stage.closest('[hidden],[inert],.tab-content:not(.active)')&&!document.querySelector('dialog[open]')&&stage.getClientRects().length>0;
   const cleanup=()=>{if(cleaned)return;cleaned=true;clearTimeout(timer);release?.();document.removeEventListener('visibilitychange',hidden);window.removeEventListener('pagehide',cancel);stage.removeEventListener('click',listenAgain,true);if(advances.get(stage)===cancel){advances.delete(stage);if(stage.dataset.letterAuto==='waiting')delete stage.dataset.letterAuto;}if(cancelAdvance===cancel)cancelAdvance=()=>{};};
   const cancel=()=>{canceled=true;cleanup();};
   const hidden=()=>{if(document.hidden&&grade!==2)cancel();};
   const listenAgain=event=>{
    if(!event.target.closest?.('.word-picture,[data-danh-picture-listen]'))return;
    cancel();
    if(grade===2)setTimeout(()=>{
     if(visible()&&next.isConnected&&game.entry()===task)queueAdvance(stage,round,task,window.DanhAnswerSpeech.whenListeningFinishes());
    },0);
   };
   cancelAdvance=cancel;advances.set(stage,cancel);stage.dataset.letterAuto='waiting';
   document.addEventListener('visibilitychange',hidden);window.addEventListener('pagehide',cancel,{once:true});stage.addEventListener('click',listenAgain,true);
   const wait=new Promise(resolve=>{release=resolve;timer=setTimeout(resolve,650);});
   Promise.allSettled([wait,Promise.resolve(speech)]).then(()=>{
    const ready=!canceled&&visible()&&next.isConnected&&stage.contains(next)&&game.state.active===round&&game.entry()===task&&task.result&&task.result!=='seen';
    if(!canceled&&grade===2&&document.hidden){
     cleanup();
     const resume=()=>{if(!document.hidden){document.removeEventListener('visibilitychange',resume);if(visible()&&game.entry()===task)queueAdvance(stage,round,task);}};
     document.addEventListener('visibilitychange',resume);
     cancelAdvance=()=>document.removeEventListener('visibilitychange',resume);
     return;
    }
    cleanup();if(ready){
     next.click();
     // Keep the next answer ready for learners using an external keyboard.
     if(window.DanhTabletGame?.active)requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(document.hidden||!window.DanhTabletGame?.active)return;
      const field=[...document.querySelectorAll('.tg-panel .letter-ladder .ll-input:not(:disabled)')].find(n=>n.closest('.letter-ladder').dataset.letterStorage===game.key&&n.getClientRects().length);
      field?.focus({preventScroll:true});
     }));
    }
   });
  }
  function navigate(action){window.DanhAnswerSpeech?.stop();action();rerender();}
  function render(stage,full=false){
   cancelAdvance();advances.get(stage)?.();
   game.ensure(selected());stage.replaceChildren();stage.classList.add('letter-ladder');stage.dataset.letterStorage=game.key;
   const a=game.state.active;
   const note=make('p',game.warning,'ll-warning');note.setAttribute('role','status');stage.append(note);
   if(!a){if(game.start(selected()))render(stage,full);return;}
   if(a.index===a.tasks.length&&a.phase<4){game.advance();if(game.state.active.phase===4)goSpelling();else render(stage,full);return;}
   if(a.phase===4&&!full){a.bridge=true;game.save();goSpelling();return;}
   if(a.index===a.tasks.length){
    const counts={first:0,corrected:0,hinted:0,seen:0};for(const t of a.tasks)counts[t.result]++;
    stage.append(make('h3','Xong lượt rồi nè!'));
    const summary=make('div',undefined,'ll-summary');for(const [k,label]of [['first','Đúng ngay'],['corrected','Sửa đúng'],['hinted','Có gợi ý'],['seen','Đã xem']]){const cell=make('p');cell.append(make('strong',counts[k]),make('span',label));summary.append(cell);}stage.append(summary);
    stage.append(button(onComplete?'Tiếp tục ôn tổng hợp →':'Chơi tiếp',()=>{if(onComplete)onComplete({counts,completed:[...a.completed],tasks:[...a.tasks]});else {game.start(selected());rerender('game-flip');}},'ll-primary'));if(allowStandalone)stage.append(button('Chính tả riêng',()=>navigate(()=>game.standalone())));
    return;
   }
   const t=game.entry(),w=game.word();
   window.DanhGameFlow?.prepare(a.tasks.slice(a.index,a.index+3).map(t=>words.find(w=>w.id===t.id)),stage);
   const head=make('div',undefined,'ll-head');head.append(make('span',`Từ ${a.index+1}/${a.tasks.length}`),make('span',a.phase===4?'Gõ cả từ':`Ghép ${a.phase} chữ`));stage.append(head);
   if(a.recallPass)stage.append(make('p','Luyện lại từ cần nhớ. Tự ghép đúng để chơi tiếp.','ll-practice-note'));
   const meaning=make('h3',w.meaning,'ll-meaning');meaning.tabIndex=-1;const prompt=make('div',undefined,'ll-prompt');prompt.append(window.DanhPictureAudio.make(w,{topic}),meaning);stage.append(prompt);
   const status=make('p','', 'll-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
   const controls=make('div',undefined,'ll-actions');
   let drawAnswer;
   function showResult(){
    drawAnswer();
    for(const field of stage.querySelectorAll('.ll-slot,.ll-tile,.ll-input'))field.disabled=true;
    for(const slot of stage.querySelectorAll('.ll-slot'))slot.classList.add('ll-solved');
    status.textContent={first:'Đúng.',corrected:'Đã tự sửa đúng.',hinted:'Đúng với gợi ý.',seen:`Mẫu: ${w.name}`}[t.result];status.dataset.kind=t.result==='seen'?'help':'correct';
    if(t.result!=='seen')status.className='ll-announcement';
    const next=button(a.phase===4&&a.index===a.tasks.length-1?'Xem kết quả':'Từ tiếp',()=>navigate(()=>game.next()),'ll-primary');
    next.hidden=grade===2&&t.result!=='seen';
    controls.replaceChildren(next);
   }
   function check(){const result=game.check();if(!result)return;
    if(result==='empty'){status.textContent=a.phase===4?'Gõ từ trước nha.':'Điền đủ các ô nhé.';return;}
    if(result==='wrong'||result==='repeat'){status.textContent='Chưa khớp rồi, sửa lại nha.';status.dataset.kind='wrong';stage.querySelector('.ll-slots')?.classList.add('ll-wrong');if(result==='wrong')fx('bad',stage.querySelector('.ll-slots,.ll-input'));const reveal=stage.querySelector('.ll-reveal');if(reveal)reveal.hidden=false;return;}
    showResult();fx(result==='first'?'good':'corrected',stage.querySelector('.ll-slots,.ll-input'));queueAdvance(stage,a,t,window.DanhAnswerSpeech.say(w.name,{vocabulary:grade===2}));
   }
   if(a.phase<4){
    const slots=make('div',undefined,'ll-slots');slots.setAttribute('aria-label','Từ cần điền');
    const slotButtons=[];
    Array.from(w.name).forEach((c,i)=>{
     const hole=t.holes.indexOf(i);if(hole<0){slots.append(make('span',c===' '?'\u00a0':c,'ll-fixed'));return;}
     const b=button('',()=>{if(t.draft[hole]!==null&&game.remove(hole))drawLetters();},'ll-slot');
     b.dataset.slot=hole;b.disabled=!!t.result;if(t.result)b.classList.add('ll-solved');slots.append(b);
     slotButtons.push({b,c,hole});
    });stage.append(slots);
    const bank=make('div',undefined,'ll-bank');bank.setAttribute('role','group');bank.setAttribute('aria-label','Chữ cái để chọn');
    const tiles=t.tiles.map((letter,i)=>{
     const b=button(letter,event=>{if(game.choose(i)){drawLetters();if(event.detail===0)bank.querySelector('button:not(:disabled)')?.focus({preventScroll:true});}},'ll-tile');
     b.dataset.tile=i;b.setAttribute('aria-label',`Chọn chữ ${letter}`);bank.append(b);return b;
    });stage.append(bank);
    function drawLetters(){
     for(const {b,c,hole} of slotButtons){
      const value=t.draft[hole]===null?'':t.tiles[t.draft[hole]],display=c===c.toUpperCase()?value.toUpperCase():value;
      if(b.textContent!==(display||'____')){
       b.textContent=display||'____';if(!value)window.DanhExerciseGaps?.format(b);
       b.setAttribute('aria-label',value?`Trả chữ ${value}`:`Ô chữ ${hole+1}`);
      }
     }
     tiles.forEach((b,i)=>{const disabled=!!t.result||t.draft.includes(i);if(b.disabled!==disabled)b.disabled=disabled;});
     if(slots.classList.contains('ll-wrong'))slots.classList.remove('ll-wrong');
    }
    drawAnswer=drawLetters;
   }else{
    const label=make('label','Gõ từ tiếng Anh','ll-input-label'),input=make('input',undefined,'ll-input');input.id='letter-ladder-input';label.htmlFor=input.id;input.type='text';input.autocomplete='off';input.autocapitalize='off';input.spellcheck=false;input.maxLength=150;input.value=t.text;input.disabled=!!t.result;input.oninput=()=>game.text(input.value);input.onkeydown=e=>{if(e.key==='Enter'&&!e.repeat&&!e.isComposing){e.preventDefault();check();}};stage.append(label,input);
    drawAnswer=()=>{if(input.value!==t.text)input.value=t.text;};
   }
   stage.append(status);
   if(t.result){
    showResult();
    if(grade===2&&t.result!=='seen')queueMicrotask(()=>{if(controls.isConnected)queueAdvance(stage,a,t);});
   }
   else{
    drawAnswer();
    controls.append(button('Kiểm tra',check,'ll-primary'),button('Gợi ý',()=>{const letter=game.hint();status.textContent=`Gợi ý: ${letter}`;const reveal=stage.querySelector('.ll-reveal');if(reveal)reveal.hidden=false;fx('help');}));
    const reveal=button('Xem mẫu',()=>{if(game.reveal()){showResult();fx('help');}},'ll-reveal');reveal.hidden=!t.errors&&!t.hinted;controls.append(reveal);
    if(t.hinted)status.textContent='Đã dùng gợi ý.';else if(t.errors)status.textContent='Thử lại nha.';
   }
   stage.append(controls);
  }
  return {game,render,hasFull:()=>{game.ensure(selected());return game.state.active?.phase===4&&game.state.active.bridge;}};
 }
 const own=Number(document.body.dataset.grade);
 window.DanhLetterLadder={mount,enabled:own>=1&&own<=12||/\/grade\/lop2\/(?!animals\.html)/.test(location.pathname)&&!own};
 if(window.DanhLetterLadder.enabled){const sub=document.getElementById('topic-description');if(sub)sub.hidden=true;}
})();
