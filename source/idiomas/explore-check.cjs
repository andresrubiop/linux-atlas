const assert = require('node:assert/strict');

module.exports = async function checkExperiences(page) {
  const action = key => page.locator(`[data-a="${key}"]:visible`).first().click();
  const open = async key => {
    await action('explore');
    await page.click(`#modal [data-a="experience:${key}"]`);
  };
  await action('plus');
  await page.click('.miniMap', { position: { x: 32, y: 25 } });
  assert.ok(await page.evaluate(() => Math.abs(view.x) > 0));
  await action('reset');
  assert.equal(await page.locator('.miniMap').count(), 0);
  await action('year:2004');
  assert.ok(await page.locator('.node.newborn[data-a="node:ubuntu"]').count());
  await action('year:2026');
  await open('appearance');
  for (const id of ['matrix', 'amber', 'nord', 'dracula', 'cyberpunk', 'atlas']) {
    await action('palette:' + id);
    assert.equal(await page.locator('html').getAttribute('data-palette'), id);
  }
  await action('previewBoot');
  await page.click('.bootScreen button');
  await page.waitForSelector('.bootScreen', { state: 'detached' });
  await action('close');

  await open('terminal');
  const run = async command => {
    await page.fill('#cmdLine', command);
    await page.press('#cmdLine', 'Enter');
  };
  await run('clear');
  await run('atlas ubuntu');
  assert.ok(await page.locator('#cmdOutput [data-a="profile:ubuntu"]').count());
  await run('history debian');
  assert.equal(await page.locator('.historyList button').count(), 2);
  await run('tree linux');
  assert.ok(await page.locator('#cmdOutput [data-a="focus:linux"]').count());
  await run('<img id=injection>');
  assert.equal(await page.locator('#injection').count(), 0);
  await run('compare arch fedora');
  await action('cmdCompare:arch,fedora');
  assert.equal(await page.locator('.trunk .pathNode').count(), 1);
  await page.selectOption('[data-pair="0"]', 'mint');
  await page.selectOption('[data-pair="1"]', 'zorin');
  assert.equal(await page.locator('.trunk .pathNode').last().getAttribute('data-a'), 'profile:ubuntu');

  await open('globe');
  const canvas = page.locator('.agScene canvas');
  await canvas.waitFor();
  assert.ok(await canvas.evaluate(c => c.width > 200 && c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3] > 0));
  await canvas.press('ArrowRight');
  await page.click('[data-globe-do="in"]');
  await page.waitForFunction(() => document.querySelector('.agZoom output').textContent === '125%');
  await page.selectOption('[data-globe-filter="country"]', 'AR');
  await action('profile:a501');
  await action('close');
  await page.selectOption('[data-globe-filter="continent"]', { index: 1 });
  const years = page.locator('[data-globe-filter="year"]');
  await years.selectOption({ index: 1 });
  const year = await years.inputValue();
  assert.ok(await page.locator('.agRows button').count());
  for (const text of await page.locator('.agRows button').allTextContents()) assert.ok(text.includes(year));
  await action('theme');
  assert.equal(await years.inputValue(), year);
  await action('theme');
  await page.click('[data-globe-do="routes"]');
  await page.click('[data-globe-do="lines"]');
  await action('worldView:stats');
  await page.locator('.ix-group summary').first().click();
  await page.locator('.ix-list button').first().click();
  await action('close');

  await open('finder');
  const first = await page.locator('.ix-results').textContent();
  await page.check('[data-ix-choice="2"][value="server"]');
  await page.check('[data-ix-choice="0"][value="ARM64"]');
  assert.notEqual(await page.locator('.ix-results').textContent(), first);
  await page.click('[data-ix-reset]');
  assert.equal(await page.locator('.ix-results').textContent(), first);

  await open('museum');
  const edPick = (key, value) => page.locator(`button[data-ed-control="${key}"][data-ed-value="${value}"]`);
  const edSelect = (key, value) => page.selectOption(`select[data-ed-control="${key}"]`, value);
  const requirements = () => page.locator('.ed-req').textContent();
  await edSelect('release', '26.04 LTS');
  assert.match(await requirements(), /6 GB/);
  await page.waitForFunction(() => document.querySelector('.ed-stage img')?.naturalWidth > 0);
  await edSelect('release', '24.04 LTS');
  assert.match(await requirements(), /25 GB/);
  assert.doesNotMatch(await requirements(), /6 GB/);
  await edPick('type', 'server').click();
  assert.match(await requirements(), /1\.5 GB/);
  assert.equal(await page.locator('.ed-console,.ed-stage,.ed-illustration').count(), 0);
  await edPick('type', 'other').click();
  await edSelect('edition', { label: 'Ubuntu Core 24' });
  assert.match(await requirements(), /512 MB/);
  await edPick('type', 'desktop').click();
  await edSelect('system', 'mint');
  await edSelect('release', '22.2 Zara');
  await edSelect('edition', { label: 'MATE' });
  await page.waitForFunction(() => document.querySelector('.ed-stage img')?.naturalWidth > 0);
  const mintImage = await page.locator('.ed-stage img').getAttribute('alt');
  await action('language');
  await action('lang:ja');
  assert.equal(await page.locator('.ed-stage img').getAttribute('alt'), mintImage);
  assert.match(await requirements(), /動作要件/);
  await action('language');
  await action('lang:es');
  await action('profile:mint');
  await page.locator('#modal [data-a="editions:mint"]').click();
  assert.equal(await page.locator('select[data-ed-control="system"]').inputValue(),'mint');
  await action('home');
  await action('catalog');
  await page.fill('#query','Yggdrasil');
  await action('profile:a578');
  await action('editions:a578');
  assert.match(await page.locator('.ed-empty').textContent(), /Aún no hay ediciones documentadas/);
  await edPick('mode', 'history').click();
  await page.locator('[data-mu-group="archive"] button').nth(1).click();
  await page.waitForFunction(() => document.querySelector('.mu-original')?.naturalWidth > 0);
  for (const desk of [0, 1, 2]) {
    await page.locator('[data-mu-group="desktop"] button').nth(desk).click();
    for (const era of [1, 2, 0]) {
      await page.locator('[data-mu-group="era"] button').nth(era).click();
      assert.ok(await page.locator('.mu-drawing').isVisible());
    }
  }
  await edPick('mode', 'editions').click();
  await edSelect('system', 'ubuntu');
  await open('anatomy');
  const lessons = new Set();
  for (const button of await page.locator('.layer-stack button').all()) {
    await button.locator('.layer-caption').click();
    lessons.add(await page.locator('#layer-detail article').textContent());
  }
  assert.equal(lessons.size, 6);
  await action('home');
};
