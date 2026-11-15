const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');

const base = process.env.LESSON_BASE_URL || 'http://127.0.0.1:8765';

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    for (const [width, height] of [[768, 1024], [1024, 768], [834, 1194], [1194, 834]]) {
      const context = await browser.newContext({
        viewport: { width, height }, screen: { width, height },
        hasTouch: true, isMobile: true, reducedMotion: 'reduce'
      });
      await context.route('**/*', route =>
        route.request().url().startsWith(base) ? route.continue() : route.abort());
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));

      async function checkInput(field) {
        await page.waitForFunction(() => window.DanhTabletGame?.active);
        await field.tap();
        assert.notEqual(await field.getAttribute('inputmode'), 'none');
        assert.notEqual(await field.getAttribute('virtualkeyboardpolicy'), 'manual');
        assert.equal(await page.locator('.tg-keyboard').count(), 0);
        await field.fill('cat');
        await field.evaluate(node => node.setSelectionRange(1, 2));
        await page.keyboard.type('u');
        assert.equal(await field.inputValue(), 'cut');

        // Desktop Edge emulates a tablet screen, but its OS does not open an iPad keyboard.
        // Simulate the visual viewport resize and offset reported by a docked keyboard.
        await page.evaluate(() => {
          Object.defineProperties(visualViewport, {
            height: { configurable: true, value: 340 },
            offsetTop: { configurable: true, value: 24 }
          });
          visualViewport.dispatchEvent(new Event('resize'));
        });
        await page.waitForFunction(() => {
          const field = document.activeElement.getBoundingClientRect();
          const frame = document.querySelector('.tg-panel').getBoundingClientRect();
          return Math.abs(frame.bottom - 364) <= 1 &&
            field.top >= frame.top && field.bottom <= frame.bottom;
        });
        assert.equal(await field.inputValue(), 'cut');
      }

      await page.goto(base + '/grade/lop6/unit1.html');
      await page.locator('[data-tab=spelling]').click();
      const word = page.locator('#spelling-stage input');
      await checkInput(word);
      await word.press('Enter');
      assert((await page.locator('#spelling-stage .g6-feedback').innerText()).trim());

      await page.goto(base + '/grade/lop2/gsunit1.html');
      await page.getByRole('button', { name: 'Trò chơi', exact: true }).click();
      await page.evaluate(() => document.querySelector('[data-game="game-count"]').click());
      await checkInput(page.locator('.tg-panel input').first());
      await page.getByRole('button', { name: 'Quay về chọn hoạt động' }).click();
      await page.waitForFunction(() => !DanhTabletGame.active);

      assert.deepEqual(errors, [], width + 'x' + height);
      await context.close();
      console.log('PASS word and sentence entry at ' + width + 'x' + height);
    }
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
