/* One fixed tablet play frame. Game DOM, scoring and storage remain in place. */
(() => {
 'use strict';
 if(window.DanhTabletGame)return;
 const root=new URL('../',document.currentScript.src);
 const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href=new URL('shared/tablet-game.css?v=word-picker-20261127',root).href;document.head.append(sheet);
 // Use the physical screen's short edge: phones remain phones when rotated,
 // while an iPad keeps its game frame in Split View and Stage Manager.
 const tablet=()=>navigator.maxTouchPoints>0 && Math.min(screen.width||innerWidth,screen.height||innerHeight)>=600 && innerWidth>=320;
 const selectors='.tab-content.active[id^="game-"],#play:not([hidden]),#practice:not([hidden]),#letter-review:not([hidden]),[data-danh-game-surface]';
 let panel,saved,bar,backdrop,gameDialog,scheduled=false,suppressed=null,revealField=false;
 const visible=node=>node?.isConnected && !node.closest('[hidden],.tab-content:not(.active)') && node.getClientRects().length>0;
 const textInput=node=>node?.matches('textarea,input:not([type]),input[type=text],input[type=number],input[type=tel],input[type=url],input[type=email]');
 function findPanel(){
  for(const surface of document.querySelectorAll(selectors)){
   if(!visible(surface))continue;
   const target=surface.closest('#play,#practice,#letter-review,.tab-content,.g6-panel,#app')||surface;
   if(target.id==='app'&&!target.querySelector('[data-danh-game-surface]'))continue;
   return target;
  }
  return null;
 }
 const element=(tag,text,className)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(className)n.className=className;return n;};
 function makeButton(text,action,label){const b=element('button',text);b.type='button';if(label)b.setAttribute('aria-label',label);b.addEventListener('click',action);return b;}
 function viewport(){
  const v=window.visualViewport,height=v?.height||innerHeight;
  document.documentElement.style.setProperty('--tg-height',`${height}px`);document.documentElement.style.setProperty('--tg-top',`${v?.offsetTop||0}px`);
  const shortEdge=Math.min(screen.width||innerWidth,screen.height||innerHeight);
  const longEdge=Math.max(screen.width||innerWidth,screen.height||innerHeight);
  const ipad97=shortEdge===768&&longEdge===1024;
  const ipad11=shortEdge>=820&&shortEdge<=850&&longEdge>=1170&&longEdge<=1230;
  const roomy=!!panel&&innerWidth>=700;
  document.body.classList.toggle('tg-roomy',roomy);
  document.body.classList.toggle('tg-compact',roomy&&ipad11);
  document.body.classList.toggle('tg-large',roomy&&(ipad97||longEdge>=1300));
 }
 function keepFieldVisible(){
  const field=document.activeElement;
  if(!panel?.contains(field)||!textInput(field))return;
  const frame=panel.getBoundingClientRect(),bounds=field.getBoundingClientRect(),padding=12;
  if(bounds.height>frame.height-2*padding)panel.scrollTop+=bounds.top-frame.top-padding;
  else if(bounds.bottom>frame.bottom-padding)panel.scrollTop+=bounds.bottom-frame.bottom+padding;
  else if(bounds.top<frame.top+padding)panel.scrollTop+=bounds.top-frame.top-padding;
 }
 function leave(){
  if(!panel)return;const old=panel;close();suppressed=old;
  const exit=old.querySelector('#back,#exit-play,#leave-practice,#leave,#leave-letters,[data-action="leave"],[data-action="learn"]')||document.querySelector('[data-tab="vocabulary"],.g2-main-nav .nav-btn:not([data-game-nav])');
  if(exit && !exit.disabled)exit.click();
 }
 function gameChoices(){
  const primary=[...document.querySelectorAll('.g2-game-choice[data-game]')];
  const tabs=primary.length?primary:[...document.querySelectorAll('.g6-tab[data-tab]')].filter(n=>['flashcards','letters','quiz','spelling'].includes(n.dataset.tab));
  return tabs.map(node=>({node,id:node.dataset.game||node.dataset.tab,label:node.textContent.trim()}));
 }
 function gameStyle(id){
  if(/flip|flashcards/.test(id))return {icon:'🃏',detail:'Lật tranh và ôn nghĩa của từ.',tone:'peach'};
  if(/letter/.test(id))return {icon:'🧩',detail:'Chọn chữ để hoàn thành từ.',tone:'green'};
  if(/spelling/.test(id))return {icon:'✏️',detail:'Gõ từ tiếng Anh em nhớ.',tone:'blue'};
  if(/count/.test(id))return {icon:'📝',detail:'Điền từ và viết câu ngắn.',tone:'pink'};
  return {icon:'🎯',detail:'Nghe hoặc đọc rồi chọn đáp án.',tone:'yellow'};
 }
 function addNavigation(){
  const links=element('div',null,'tg-nav-links');links.setAttribute('role','group');links.setAttribute('aria-label','Điều hướng bài học');
  const requested=Number(new URLSearchParams(location.search).get('fromGrade'));
  const grade=[Number(document.body.dataset.grade),requested,Number(location.pathname.match(/\/grade\/lop(\d+)\//)?.[1]),Number(document.getElementById('grade-filter')?.value)].find(n=>Number.isInteger(n)&&n>=1&&n<=12);
  const targets=[['🏠','Trang chủ','index.html']];
  if(Number.isInteger(grade)&&grade>=1&&grade<=12)targets.push(['📚',`Lớp ${grade}`,`grade/lop${grade}/lop${grade}.html`],['🌈','Ôn tập',`grade/lop${grade}/${grade<=5?'review':'vocabulary-review'}.html`]);
  else targets.push(['📚','Kỹ năng','skills.html']);
  for(const [icon,label,path]of targets){const link=element('a',null,'tg-nav-link');link.href=new URL(path,root).href;link.setAttribute('aria-label',label);const symbol=element('span',icon,'tg-nav-icon');symbol.setAttribute('aria-hidden','true');link.append(symbol,element('span',label,'tg-nav-text'));links.append(link);}
  const menu=element('details',null,'tg-nav-menu'),toggle=element('summary','☰','tg-nav-toggle');toggle.setAttribute('aria-label','Điều hướng');menu.append(toggle,links);menu.addEventListener('keydown',event=>{if(event.key==='Escape'&&menu.open){event.preventDefault();event.stopPropagation();menu.open=false;toggle.focus();}});bar.append(menu);
 }
 function addGamePicker(){
  const choices=gameChoices(),current=choices.find(choice=>choice.id===panel.id);
  const picker=makeButton('',()=>{
   if(!choices.length){leave();return;}
   gameDialog.replaceChildren();
   const heading=element('div',null,'tg-game-dialog-head'),title=element('h2','Em muốn chơi game nào?');title.id='tg-game-title';
   const dismiss=makeButton('Đóng ✕',()=>gameDialog.close(),'Đóng bảng chọn game');dismiss.className='tg-game-close';heading.append(title,dismiss);
   const grid=element('div',null,'tg-game-grid');
   for(const choice of choices){
    const info=gameStyle(choice.id==='game-flip'&&/ghép/i.test(choice.label)?'letters':choice.id),selected=choice.id===panel.id;
    const card=makeButton('',()=>{if(!card.isConnected||!gameDialog?.open)return;gameDialog.close();if(selected)return;window.DanhAnswerSpeech?.stop();choice.node.click();schedule();},choice.label);
    card.className='tg-game-card';card.dataset.game=choice.id;card.dataset.tone=info.tone;
    if(selected)card.setAttribute('aria-current','true');
    const icon=element('span',info.icon,'tg-game-icon');icon.setAttribute('aria-hidden','true');
    const copy=element('span',null,'tg-game-copy'),detail=element('small',info.detail);detail.id=`tg-game-detail-${choice.id}`;card.setAttribute('aria-describedby',detail.id);copy.append(element('strong',choice.label),detail);
    card.append(icon,copy);if(selected)card.append(element('span','Đang chơi','tg-game-current'));grid.append(card);
   }
   gameDialog.append(heading,grid);picker.setAttribute('aria-expanded','true');gameDialog.showModal();
  },'Chọn trò chơi');
  picker.className='tg-game-picker';if(choices.length){picker.setAttribute('aria-haspopup','dialog');picker.setAttribute('aria-expanded','false');}
  const currentName=(panel.id==='letter-review'?'Ôn tổng hợp · Ghép chữ':null)||current?.label||document.getElementById('round-label')?.textContent.trim()||document.getElementById('question-label')?.textContent.trim()||'Chọn hoạt động';
  const icon=element('span','🎮','tg-picker-icon');icon.setAttribute('aria-hidden','true');const text=element('span',null,'tg-picker-copy');text.append(element('small','Chọn game'),element('strong',currentName));
  const arrow=element('span','⌄','tg-picker-arrow');arrow.setAttribute('aria-hidden','true');picker.append(icon,text,arrow);bar.append(picker);
  gameDialog=element('dialog',null,'tg-game-dialog');gameDialog.setAttribute('aria-labelledby','tg-game-title');
  gameDialog.addEventListener('close',event=>{const open=event.currentTarget.open;picker.setAttribute('aria-expanded',String(open));if(!open&&picker.isConnected)picker.focus({preventScroll:true});});
  gameDialog.addEventListener('click',event=>{if(event.target!==gameDialog)return;const r=gameDialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)gameDialog.close();});
 }
 function mount(){
  backdrop=element('div',null,'tg-backdrop');backdrop.setAttribute('aria-hidden','true');
  bar=element('nav',null,'tg-bar');bar.setAttribute('aria-label','Khung chơi');
  const back=makeButton('← Hoạt động',leave,'Quay về chọn hoạt động');back.className='tg-back';back.replaceChildren(element('span','←'),element('span','Hoạt động','tg-back-text'));bar.append(back);addNavigation();addGamePicker();
  const words=makeButton('Chọn từ',()=>wordPicker()?.click(),'Chọn từ luyện tập');
  words.className='tg-word-picker';words.hidden=true;words.setAttribute('aria-haspopup','dialog');bar.append(words);
  const tools=element('div',null,'tg-tools');tools.hidden=true;bar.querySelector('.tg-nav-links').append(tools);
  const expand=makeButton('Xem đầy đủ',()=>{const reading=panel.classList.toggle('tg-reading');if(!reading)panel.scrollTop=0;expand.textContent=reading?'Về khung chơi':'Xem đầy đủ';});expand.className='tg-expand';expand.hidden=true;tools.append(expand);
  document.body.append(backdrop,bar,gameDialog);
  frameObserver?.observe(bar);frameObserver?.observe(panel);
 }
 function wordPicker(){
  return panel?.querySelector('.learning-pick,[data-word-picker]:not([hidden]):not(:disabled)');
 }
 function updateTools(){const tools=bar?.querySelector('.tg-tools');if(tools)tools.hidden=[...tools.children].every(node=>node.hidden);}
 function close(){
  if(!panel)return;
  frameObserver?.disconnect();panel.classList.remove('tg-panel','tg-reading');panel.scrollTop=0;panel=null;
  if(gameDialog?.open)gameDialog.close();gameDialog?.remove();gameDialog=null;
  backdrop?.remove();bar?.remove();bar=backdrop=null;
  document.body.classList.remove('tg-playing','tg-roomy','tg-compact','tg-large');
  for(const [key,value]of Object.entries(saved.style))document.body.style[key]=value;
  document.documentElement.style.overflow=saved.htmlOverflow;window.scrollTo(saved.x,saved.y);saved=null;
 }
 function sync(){
  scheduled=false;
  const next=tablet()?findPanel():null;
  if(next!==suppressed)suppressed=null;
  if(!next || next===suppressed){revealField=false;close();return;}
  if(next!==panel){
   close();panel=next;saved={x:scrollX,y:scrollY,htmlOverflow:document.documentElement.style.overflow,style:{}};
   for(const key of ['position','top','left','width','overflow','overscrollBehavior'])saved.style[key]=document.body.style[key];
   Object.assign(document.body.style,{position:'fixed',top:`-${saved.y}px`,left:'0',width:'100%',overflow:'hidden',overscrollBehavior:'none'});document.documentElement.style.overflow='hidden';document.body.classList.add('tg-playing');panel.classList.add('tg-panel');mount();revealField=true;
  }
  const words=bar.querySelector('.tg-word-picker'),showWords=!!wordPicker();
  if(words.hidden===showWords)words.hidden=!showWords;
  viewport();
  document.documentElement.style.setProperty('--tg-bar-height',`${bar.getBoundingClientRect().height}px`);
  const available=(window.visualViewport?.height||innerHeight)-bar.getBoundingClientRect().height;
  document.documentElement.style.setProperty('--tg-scale',String(Math.max(1,Math.min(1.5,available/400))));
  // Reveal on focus or viewport changes so unrelated updates don't undo manual scrolling.
  if(revealField){revealField=false;keepFieldVisible();}
  requestAnimationFrame(()=>{if(!panel||!bar)return;const expand=bar.querySelector('.tg-expand');const overflow=panel.classList.contains('tg-reading')||panel.scrollHeight>panel.clientHeight+4||[...panel.querySelectorAll('.item-display-box,#spelling-preview')].some(node=>node.clientHeight>0&&node.scrollHeight>node.clientHeight+4);if(expand.hidden===overflow)expand.hidden=!overflow;updateTools();});
 }
 function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(sync);}}
 const frameObserver=typeof ResizeObserver==='function'?new ResizeObserver(schedule):null;
 function scheduleReveal(){revealField=true;schedule();}
 document.addEventListener('focusin',event=>{if(panel?.contains(event.target)&&textInput(event.target))scheduleReveal();});
 document.addEventListener('touchmove',event=>{if(panel && event.touches.length===1 && !event.target.closest('.tg-panel,.tg-bar,dialog,[role=dialog]') && !textInput(event.target))event.preventDefault();},{passive:false});
 document.addEventListener('pointerdown',event=>{const menu=bar?.querySelector('.tg-nav-menu[open]');if(menu&&!menu.contains(event.target))menu.open=false;});
 window.addEventListener('resize',scheduleReveal);window.visualViewport?.addEventListener('resize',scheduleReveal);window.visualViewport?.addEventListener('scroll',schedule);
 window.addEventListener('pagehide',close);
 document.fonts?.ready.then(schedule);
 const start=()=>{new MutationObserver(records=>{if(records.some(r=>!r.target.closest?.('.tg-bar,.ll-bank,.ll-slots')))schedule();}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','class','disabled','readonly','data-letter-auto']});schedule();};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
 window.DanhTabletGame={refresh:schedule,get active(){return !!panel;}};
})();
