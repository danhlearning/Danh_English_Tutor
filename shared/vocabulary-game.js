/* Game từ vựng dùng chung cho lớp 6 và 7. */
(() => {
  'use strict';
  const storage = window.DanhLearners.storage;
  const normal = value => String(value).toLocaleLowerCase('en').trim().replace(/\s+/g,' ');
  const read = (key, fallback) => { try { return JSON.parse(storage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const write = (key, value) => { try { storage.setItem(key,JSON.stringify(value)); } catch {} };
  const shuffle = values => {
    const out = [...values];
    for (let i=out.length-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]; }
    return out;
  };
  const el = (tag, text, className) => { const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(className)node.className=className;return node; };
  const button = (text, action, className='g6-primary') => { const node=el('button',text,className);node.type='button';node.addEventListener('click',action);return node; };
  const effects=window.DanhLearningEffects;
  const {feedback,afterFeedback,reduced}=effects;
  const settings = () => {
    document.body.classList.add('vg-world');
  };
  settings();

  function connectTablists() {
    for (const list of document.querySelectorAll('[role="tablist"]')) {
      const tabs=[...list.querySelectorAll('[role="tab"][data-tab]')];
      if(!tabs.length)continue;
      for(const tab of tabs){
        const panel=document.getElementById(tab.dataset.tab);
        if(!panel)continue;
        if(!tab.id)tab.id=`danh-tab-${tab.dataset.tab}`;
        tab.setAttribute('aria-controls',panel.id);
        panel.setAttribute('aria-labelledby',tab.id);
        panel.tabIndex=0;
      }
      const sync=()=>{const selected=tabs.find(tab=>tab.getAttribute('aria-selected')==='true')||tabs[0];for(const tab of tabs)tab.tabIndex=tab===selected?0:-1;};
      sync();
      new MutationObserver(sync).observe(list,{subtree:true,attributes:true,attributeFilter:['aria-selected']});
      list.addEventListener('keydown',event=>{
        const index=tabs.indexOf(event.target);
        if(index<0||event.altKey||event.ctrlKey||event.metaKey)return;
        const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:event.key==='ArrowRight'?(index+1)%tabs.length:event.key==='ArrowLeft'?(index+tabs.length-1)%tabs.length:null;
        if(next===null)return;
        event.preventDefault();tabs[next].focus();tabs[next].click();sync();
      });
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',connectTablists,{once:true});
  else connectTablists();

  function flashcards({card,words,previous,next,illustration,picture}) {
    const bank=words;
    const addPicker=restart=>card.before(window.DanhWordPicker.button({
      words:bank,onStart:chosen=>{words=chosen;restart();}
    }));
    if(picture){
      let index=0,flipped=false;
      card.classList.add('g6-picture-flash');
      const render=()=>{
        const word=words[index];card.replaceChildren(el('span',`THẺ ${index+1}/${words.length}`,'g6-card-position'));
        window.DanhGameFlow?.prepare(words.slice(index,index+3),card);
        if(flipped)card.append(picture(word));
        const flip=button('',()=>{flipped=!flipped;render();card.querySelector('.g6-flip-action').focus({preventScroll:true});feedback('flip',card);},'g6-flip-action');
        flip.setAttribute('aria-label',flipped?'Xem từ tiếng Anh':'Lật thẻ xem nghĩa');
        flip.append(el('strong',flipped?word.meaning:word.term),el('span',flipped?word.example:'Lật thẻ'));
        card.append(flip);
      };
      const move=direction=>{index=(index+direction+words.length)%words.length;flipped=false;render();feedback('next',card);};
      previous.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
      addPicker(()=>{index=0;flipped=false;render();});render();
      return {current:()=>words[index]};
    }
    if(card.tagName==='BUTTON'){
      const surface=window.DanhPictureListen.flipSurface(()=>{},card.className);
      for(const attribute of card.attributes)if(attribute.name!=='type')surface.setAttribute(attribute.name,attribute.value);
      card.replaceWith(surface);card=surface;
    }
    let index=0,flipped=false,locked=false,timer;
    let inner;card.classList.add('vg-flip-card');
    const side = (word,back) => {
      const face=el('span',undefined,`vg-flip-face ${back?'vg-flip-back':'vg-flip-front'}`);
      face.append(el('span',`THẺ ${index+1}/${words.length}`,'g6-card-position'));
      if(back){const art=illustration(word);window.DanhPictureListen.bind(art,word.term,word.meaning);face.append(art);}
      face.append(el('strong',back?word.meaning:word.term),el('span',back?word.example:'Đoán nghĩa rồi chạm để lật','vg-flip-prompt'));
      return face;
    };
    const accessible=()=>{
      inner.children[0].setAttribute('aria-hidden',String(flipped));inner.children[1].setAttribute('aria-hidden',String(!flipped));
      for(const picture of inner.querySelectorAll('[data-danh-picture-listen]'))picture.tabIndex=flipped?0:-1;
      const listen=document.getElementById('flash-sound');if(listen)listen.hidden=flipped;
      card.setAttribute('aria-label',flipped?`${words[index].meaning}. Chạm để xem từ tiếng Anh.`:`${words[index].term}. Chạm để xem nghĩa.`);
    };
    const render=()=>{
      clearTimeout(timer);locked=false;flipped=false;card.classList.remove('is-flipped');
      window.DanhGameFlow?.prepare(words.slice(index,index+3),card);
      // A fresh rotating surface starts at zero without forcing the whole page to lay out.
      inner=el('span',undefined,'vg-flip-inner');inner.append(side(words[index],false),side(words[index],true));card.replaceChildren(inner);accessible();
    };
    card.addEventListener('click',()=>{
      if(locked)return;
      flipped=!flipped;card.classList.toggle('is-flipped',flipped);accessible();feedback('flip',card);
      locked=!reduced();if(locked)timer=setTimeout(()=>{locked=false;},560);
    });
    const move=direction=>{index=(index+direction+words.length)%words.length;render();feedback('next',card);};
    previous.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
    addPicker(()=>{index=0;render();});render();
    return {current:()=>words[index]};
  }

  const streakLength = round => {
    if(round.attempts>0 || round.solved && round.outcome!=='first')return 0;
    let count=round.solved?1:0;
    for(let i=round.results.length-1;i>=0 && round.results[i].outcome==='first';i--)count++;
    return count;
  };
  const isMilestone = count => count===3 || count>=5 && count%5===0;

  function mount({stage,words,grade,scope,mark=()=>{},length=words.length,picture,integrateLetters=false}) {
    if(!integrateLetters&&window.DanhSiteLetters){const letterWords=words.map(w=>{if(w.image||w.visual||!picture)return w;const frame=picture(w),art=frame.matches('svg,img')?frame:frame.querySelector('svg,img');return art?{...w,visual:art.outerHTML}:w;});const letters=document.getElementById('letters-stage');if(letters&&stage.id==='quiz-stage')window.DanhSiteLetters.bind({stage:letters,words:letterWords,grade,scope});else window.DanhSiteLetters.addEntry({anchor:stage.parentElement,words:letterWords,grade,scope});}
    const letterStage=el('div');
    const all=words.map(word=>({...word,key:word.key || `u${word.unit || 0}-w${word.id}`}));
    const byKey=new Map(all.map(word=>[word.key,word]));
    const key=`danh-g${grade}-vocabulary-game-${scope}-v1`;
    const saved=read(key,{});
    const state={history:saved.history && typeof saved.history==='object' && !Array.isArray(saved.history)?saved.history:{},active:null};
    const valid = round => round && Array.isArray(round.items) && round.items.length>0 && round.items.length<=length && new Set(round.items).size===round.items.length && round.items.every(id=>byKey.has(id)) && Number.isInteger(round.index) && round.index>=0 && round.index<=round.items.length && Array.isArray(round.results) && round.results.length===round.index && round.results.every((result,index)=>result && ['first','corrected','seen'].includes(result.outcome) && result.key===round.items[index]) && Array.isArray(round.wrong) && new Set(round.wrong).size===round.wrong.length && round.wrong.every(id=>byKey.has(id)) && Number.isInteger(round.attempts) && round.attempts>=0 && typeof round.solved==='boolean' && (!round.solved || ['first','corrected','seen'].includes(round.outcome)) && (!round.options || Array.isArray(round.options) && round.options.length===4 && new Set(round.options).size===4 && round.options.every(id=>byKey.has(id)) && round.options.includes(round.items[round.index]));
    if(valid(saved.active))state.active=saved.active;
    const persist=()=>write(key,state);
    const distractors = (target, pool) => {
      const seen=new Set([normal(target.term)]);
      const meaning=normal(target.meaning),choices=[];
      for(const word of pool){
        const term=normal(word.term);
        if(normal(word.meaning)===meaning||seen.has(term))continue;
        seen.add(term);choices.push(word);
        if(choices.length===3)break;
      }
      return choices;
    };
    const canAsk = word => distractors(word,all).length===3;
    const select = pool => {
      const unique=new Set();
      const candidates=shuffle(pool).filter(word=>{const id=`${normal(word.term)}|${normal(word.meaning)}`;if(unique.has(id))return false;unique.add(id);return canAsk(word);});
      candidates.sort((a,b)=>{
        const rank=w=>state.history[w.key]?.last==='first'?2:state.history[w.key]?0:1;
        return rank(a)-rank(b);
      });
      const units=[...new Set(candidates.map(word=>word.unit || 0))];
      const picked=units.map(unit=>candidates.find(word=>(word.unit || 0)===unit)).filter(Boolean).slice(0,length);
      return shuffle([...picked,...candidates.filter(word=>!picked.includes(word)).slice(0,length-picked.length)]).map(word=>word.key);
    };
    const pickWords = () => window.DanhWordPicker.button({
      words: () => all.filter(canAsk), max:length,
      onStart: words => begin(words, true)
    });
    const begin = (pool=all, chosen=false) => {
      const items=select(pool);if(!items.length){stage.replaceChildren(el('p','Chưa đủ từ khác nhau để tạo lượt trắc nghiệm.'));return;}
      state.active={id:globalThis.crypto?.randomUUID?.()||String(Date.now()),items,index:0,results:[],attempts:0,wrong:[],solved:false,options:null};
      if(chosen)state.active.chosen=true;
      persist();render();focusQuestion();feedback('start',stage);
    };
    const current = () => byKey.get(state.active.items[state.active.index]);
    const finish = outcome => {
      const round=state.active;if(round.solved)return;
      round.solved=true;round.outcome=outcome;
      const word=current(),prior=state.history[word.key];
      const history=prior && typeof prior==='object'?prior:{};
      history[outcome]=(Number.isFinite(history[outcome])?history[outcome]:0)+1;history.last=outcome;state.history[word.key]=history;
      if(outcome==='first')mark(word);
      persist();render();
      const count=streakLength(round);
      feedback(outcome==='seen'?'help':outcome==='corrected'?'corrected':isMilestone(count)?'streak':'good',stage.querySelector('.g6-choice.correct') || stage);
      if(isMilestone(count))feedbackVisualStreak(stage);
      if(outcome!=='seen')window.DanhAnswerSpeech.say(word.term);
    };
    const points = results => results.reduce((sum,result)=>sum+(result.outcome==='first'?10:result.outcome==='corrected'?5:0),0);
    const focusQuestion = () => {
      const question=stage.querySelector('[data-word-key]');
      if(question){question.tabIndex=-1;question.focus({preventScroll:true});stage.scrollIntoView({block:'start',behavior:reduced()?'auto':'smooth'});}
    };
    function welcome() {
      if(integrateLetters)stage.removeAttribute('data-danh-game-surface');
      stage.replaceChildren();
      const card=el('div',undefined,'vg-welcome');card.append(el('span','🐱','vg-mascot'),el('h3',scope.startsWith('term')?'Thử thách từ vựng học kỳ':'Sẵn sàng gom sao?'),el('p',`Đọc nghĩa tiếng Việt, chọn một trong 4 từ tiếng Anh. Mỗi lượt ${Math.min(length,all.length)} câu${integrateLetters?' và chặng ghép chữ tối đa 8 từ, từ dễ đến khó':''}. Đúng ngay: 10 sao · tự sửa: 5 sao · xem đáp án: 0 sao.`));
      if(state.active)card.append(button(state.active.index===state.active.items.length?'Xem tổng kết lượt trước':'Tiếp tục lượt dở',()=>{render();focusQuestion();}));
      card.append(pickWords(),button(state.active?'Chơi lượt mới':'Bắt đầu chơi',()=>begin(),state.active?'g6-secondary':'g6-primary'));stage.append(card);
    }
    function render() {
      const round=state.active;if(!round){welcome();return;}
      if(integrateLetters){
       stage.setAttribute('data-danh-game-surface','');
       if(round.index<round.items.length&&!round.letterRequired){round.letterRequired=true;persist();}
       if(round.letterRequired&&round.index>=Math.min(3,round.items.length)&&!round.letterDone){
        const back=button('← Chọn lượt ôn',()=>{window.DanhAnswerSpeech.stop();welcome();},'g6-secondary');back.dataset.action='leave';
        stage.replaceChildren(back,el('h3','Chặng ghép chữ · Ôn tổng hợp'),letterStage);
        if(!round.id){round.id='saved-'+Date.now();persist();}
        const targets=round.chosen?round.items.map(id=>byKey.get(id)):undefined;
        window.DanhSiteLetters.mount({stage:letterStage,words,targets,grade,scope,roundId:round.id,onComplete:result=>{if(state.active!==round||round.letterDone)return;round.letterDone=true;round.letterResult=result;persist();render();focusQuestion();}}).render();return;
       }
      }
      stage.replaceChildren();
      if(round.index>=round.items.length){
        const first=round.results.filter(result=>result.outcome==='first').length,corrected=round.results.filter(result=>result.outcome==='corrected').length,seen=round.results.filter(result=>result.outcome==='seen').length;
        stage.append(el('span','🏆','vg-mascot'),el('h3',`Em đã hoàn thành ${round.items.length} câu!`),el('p',`⭐ ${points(round.results)} sao · Đúng ngay: ${first} · Tự sửa đúng: ${corrected} · Đã xem: ${seen}`));
        const weak=round.results.filter(result=>result.outcome!=='first').map(result=>byKey.get(result.key));
        if(weak.length){stage.append(el('p',`Cần ôn: ${weak.map(word=>word.term).join(', ')}`),button('Ôn lại từ cần luyện',()=>begin(weak)));}
        if(integrateLetters&&round.letterDone)stage.append(el('p','Đã hoàn thành chặng ghép chữ. Kết quả ghép được lưu riêng để chọn từ ôn tiếp.'));
        stage.append(pickWords(),button('Chơi lượt mới',()=>begin(),'g6-secondary'));return;
      }
      const word=current();
      window.DanhGameFlow?.prepare(round.items.slice(round.index,round.index+3).map(id=>byKey.get(id)),stage);
      if(!round.options){round.options=shuffle([word,...distractors(word,shuffle(all))]).map(choice=>choice.key);persist();}
      const head=el('div',undefined,'vg-round-head');head.append(el('span',`Câu ${round.index+1}/${round.items.length}`),el('strong',`⭐ ${points(round.results)+(round.solved?points([{outcome:round.outcome}]):0)} sao`));
      const streak=el('span',`🔥 ${streakLength(round)} câu đúng liên tiếp`,'vg-streak');streak.dataset.streak=String(streakLength(round));head.append(streak);
      const progress=el('progress');progress.max=round.items.length;progress.value=round.index;progress.setAttribute('aria-label','Tiến trình lượt');
      const question=el('h3',`Từ tiếng Anh nào có nghĩa “${word.meaning}”?`);question.dataset.wordKey=word.key;
      const choices=el('div',undefined,'g6-choices'),status=el('p',undefined,'g6-feedback');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
      round.options.forEach((id,index)=>{
        const choice=byKey.get(id);
        const option=button(`${'ABCD'[index]}. ${choice.term}`,()=>{
          if(round.solved || round.wrong.includes(id))return;
          if(id===word.key){finish(round.attempts===0?'first':'corrected');}
          else {round.attempts++;round.wrong.push(id);persist();render();feedback('bad',stage.querySelector(`[data-answer-key="${id}"]`));}
        },'g6-choice');option.dataset.answerKey=id;
        if(round.wrong.includes(id)){option.disabled=true;option.classList.add('wrong');}
        if(round.solved){option.disabled=true;if(id===word.key)option.classList.add('correct');}
        choices.append(option);
      });
      if(integrateLetters){const back=button('← Chọn lượt ôn',()=>{window.DanhAnswerSpeech.stop();welcome();},'g6-secondary');back.dataset.action='leave';stage.append(back);}
      stage.append(pickWords(),head,progress,question,choices,status);
      if(round.solved){
        status.textContent=round.outcome==='seen'?`Đáp án: ${word.term}. Em hãy ôn lại từ này.`:round.outcome==='first'?`+10 sao. ${word.term} = ${word.meaning}.`:`Tự sửa đúng rồi, xịn đó! +5 sao. ${word.term} = ${word.meaning}.`;
        status.classList.add(round.outcome==='seen'?'vg-help':'vg-good');
        stage.append(el('p',word.example,'vg-example'),picture?picture(word):button('🔊 Nghe từ',()=>{
          if(!window.DanhListenControls?.isManualRequest() && !effects.soundEnabled()){status.textContent='Âm thanh đang tắt. Bật âm thanh để nghe từ nhé.';return;}
          window.DanhAnswerSpeech.say(word.term);
        },'g6-secondary'));
        const next=button(round.index===round.items.length-1?'Xem tổng kết →':'Câu tiếp theo →',()=>{
          if(!round.solved)return;
          round.results.push({key:word.key,outcome:round.outcome});round.index++;round.attempts=0;round.wrong=[];round.solved=false;round.options=null;delete round.outcome;persist();render();focusQuestion();feedback(round.index===round.items.length?'complete':'next',stage);
        });next.dataset.next='true';stage.append(next);
      } else if(round.attempts){
        status.textContent='Chưa đúng rồi, thử lại nha. Mình vẫn còn cơ hội tự sửa!';
        if(round.attempts>=2){const reveal=button('Xem đáp án',()=>finish('seen'),'g6-secondary');stage.append(reveal);}
      }
    }
    welcome();
    return {begin,render};
  }
  function feedbackVisualStreak(stage) {
    const badge=stage.querySelector('.vg-streak');if(!badge)return;
    badge.textContent=`🔥 Tuyệt vời! ${badge.dataset.streak} câu đúng liên tiếp`;
    if(!reduced())badge.classList.add('vg-celebrate');
  }
  window.DanhVocabularyGame={mount,flashcards,feedback,afterFeedback,shuffle,normal,isMilestone,soundEnabled:effects.soundEnabled};
})();
