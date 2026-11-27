const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');

const base=process.env.LESSON_BASE_URL||'http://127.0.0.1:8765';

async function choose(page, trigger, search) {
  await trigger.click();
  const dialog=page.getByRole('dialog',{name:'Chọn từ luyện tập'});
  const start=dialog.getByRole('button',{name:'Luyện từ đã chọn'});
  assert(await start.isDisabled());
  if(search)await dialog.getByRole('searchbox').fill(search);
  const target=dialog.locator('.danh-word-options label').first();
  const word=await target.locator('strong').textContent();
  await target.locator('input').check();
  await start.click();
  return word;
}

(async()=>{
  const browser=await chromium.launch({channel:'msedge',headless:true});
  try {
    const mobile=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
    await mobile.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
    const page=await mobile.newPage();
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    const read=key=>page.evaluate(key=>JSON.parse(DanhLearners.storage.getItem(key)),key);

    await page.goto(base+'/grade/lop6/unit1.html');
    await page.locator('[data-tab="quiz"]').click();
    const quiz=page.locator('#quiz-stage');
    const pickQuiz=quiz.getByRole('button',{name:'Chọn từ luyện tập'});
    const term=await choose(page,pickQuiz);
    const quizKey='danh-g6-vocabulary-game-unit1-v1';
    const before=await read(quizKey);
    assert.equal(before.active.items.length,1);
    assert.equal(before.active.options.length,4);
    await pickQuiz.click();
    await page.getByRole('button',{name:'Hủy',exact:true}).click();
    assert.deepEqual(await read(quizKey),before);
    await page.reload();
    await page.locator('[data-tab="quiz"]').click();
    await quiz.getByRole('button',{name:'Tiếp tục lượt dở'}).click();
    await quiz.getByRole('button',{name:new RegExp('^[ABCD]\\. '+term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$')}).click();
    await quiz.getByRole('button',{name:/Xem tổng kết/}).click();
    assert.match(await quiz.textContent(),/Đúng ngay: 1/);

    await page.locator('.gl-game-menu > summary').click();
    await page.locator('[data-tab="letters"]').click();
    const letters=page.locator('#letters-stage');
    await choose(page,letters.getByRole('button',{name:'Chọn từ luyện tập'}));
    const ladderKey=await letters.getAttribute('data-letter-storage');
    const ladder=await read(ladderKey);
    assert.equal(ladder.active.ids.length,1);
    await page.reload();
    await page.locator('[data-tab="letters"]').click();
    await letters.locator('.ll-slot').first().waitFor();
    assert.deepEqual((await read(ladderKey)).active.tasks,ladder.active.tasks);

    for(const grade of [6,12]){
      await page.goto(base+`/grade/lop${grade}/unit1.html`);
      await page.locator('[data-tab="spelling"]').click();
      const spelling=page.locator('#spelling-stage');
      const target=await choose(page,spelling.getByRole('button',{name:'Chọn từ luyện tập'}));
      assert.match(await spelling.locator('.g6-card-position').textContent(),/1\/1/);
      await spelling.locator('input').fill(target);
      await spelling.getByRole('button',{name:'Kiểm tra'}).click();
      assert.match(await spelling.locator('.g6-feedback').textContent(),/Đúng/);
    }

    await page.goto(base+'/flashcard.html');
    await page.locator('#workbench').waitFor();
    const word=await choose(page,page.locator('#setup').getByRole('button',{name:'Chọn từ luyện tập'}));
    assert.equal(await page.locator('#position').textContent(),'1/1');
    assert.equal(await page.locator('#stage h2').textContent(),word);
    await page.reload();
    await page.locator('#resume').click();
    assert.equal(await page.locator('#stage h2').textContent(),word);

    await page.goto(base+'/grade/lop3/review.html');
    await choose(page,page.locator('#setup').getByRole('button',{name:'Chọn từ luyện tập'}));
    const round=(await read('danh-g3-mixed-review-v1')).active;
    assert.equal(round?.tasks.length,1);
    assert.deepEqual(round.wordKeys,[round.tasks[0].key]);
    const taskWord=await page.evaluate(key=>{
      const [unit,id]=key.split(':');
      return grade2Units[unit].words.find(word=>word.id===id).name;
    },round.wordKeys[0]);
    await page.locator('#skip').click();
    await page.locator('#next').click();
    const reviewStage=page.locator('#letter-review-stage');
    await reviewStage.locator('.ll-slot').first().waitFor();
    const reviewWords=await page.evaluate(()=>{
      const ids=JSON.parse(DanhLearners.storage.getItem('danh-g3-letter-ladder-review-all-v1')).active.ids;
      return DanhGrade2LetterReview.catalog(Object.values(grade2Units)).filter(word=>ids.includes(word.id)).map(word=>word.name);
    });
    assert.deepEqual(reviewWords,[taskWord]);
    assert.match(await reviewStage.textContent(),/1\/1/);

    await page.goto(base+'/grade/lop3/unit1.html');
    await page.getByRole('button',{name:'Trò chơi',exact:true}).click();
    await page.locator('.gl-game-summary').click();
    await page.locator('[data-game="game-count"]').click();
    const sentence=page.locator('#game-count');
    const sentenceWord=await choose(page,sentence.getByRole('button',{name:'Chọn từ luyện tập'}));
    const sentenceKey='danh-g3-unit1-write-sentence-v1';
    const matches=await page.evaluate(({key,word})=>{
      const round=JSON.parse(DanhLearners.storage.getItem(key));
      return round.tasks.every(task=>DanhPrimaryGrade2Course.units[0].patterns[task.id].question.toLowerCase().includes(word.toLowerCase()));
    },{key:sentenceKey,word:sentenceWord});
    assert(matches);
    await sentence.locator('#sentence-input').fill('my draft');
    await page.reload();
    assert.equal(await sentence.locator('#sentence-input').inputValue(),'my draft');

    for(const viewport of [{width:768,height:1024},{width:1024,height:768}]){
      const tablet=await browser.newContext({viewport,screen:viewport,hasTouch:true,isMobile:true});
      await tablet.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
      const ipad=await tablet.newPage();
      ipad.on('pageerror',error=>errors.push(error.message));
      await ipad.goto(base+'/grade/lop2/animals.html');
      await ipad.getByRole('button',{name:'Trò chơi',exact:true}).click();
      await ipad.locator('.tg-word-picker').click();
      const dialog=ipad.getByRole('dialog',{name:'Chọn từ luyện tập'});
      await dialog.locator('.learning-none').click();
      await dialog.locator('.learning-search').fill('cho');
      await dialog.locator('.learning-choice').filter({hasText:'Dog'}).locator('input').check();
      await dialog.getByRole('button',{name:'Áp dụng'}).click();
      await ipad.locator('.ll-slot').first().waitFor();
      assert(await ipad.locator('.tg-word-picker').isVisible());
      assert(await ipad.locator('.tg-back').isVisible());
      await ipad.locator('.tg-game-picker').click();
      await ipad.locator('.tg-game-card[data-game="game-count"]').click();
      await choose(ipad,ipad.locator('.tg-word-picker'),'dog');
      assert.match(await ipad.locator('#count-counter-text').textContent(),/Câu 1 \/ 1/);
      await tablet.close();
    }
    assert.deepEqual(errors,[]);
    console.log('PASS custom vocabulary rounds, cancel and resume, mobile and iPad controls');
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
