const assert = require('node:assert/strict');

// Exercise the Ecuadorian locale in the built HTML, including composed text.
module.exports = async function checkKichwa(page) {
  const url = new URL(page.url());
  const preference = () => page.evaluate(() => getPref('lang', ''));
  const saved = await preference();
  url.searchParams.set('lang', 'qu-EC');
  url.hash = 'release/ubuntu/24.04';
  await page.goto(url.href, {timeout: 60000});
  assert.equal(await preference(), saved);
  assert.equal(await page.locator('html').getAttribute('lang'), 'qu-EC');
  assert.match(await page.locator('#release-card .rel-facts').innerText(), /25 ayriwa 2024/);
  assert.match(await page.locator('.rel-count strong').innerText(), /\d rikchay$/);
  assert.match(await page.locator('#release-card .rel-notes').innerText(), /6\.8wan/);
  await page.locator('[data-a="editions:ubuntu"]').first().click();
  assert.equal(await page.locator('.ed-field:has([data-ed-control=release]) span').innerText(), 'Rikchay');
  assert.equal(await page.locator('.ed-field:has([data-ed-control=edition]) span').innerText(), 'Laya uta pataku');

  url.hash = 'linux-anatomy/interface';
  await page.goto(url.href);
  await page.waitForSelector('#layer-detail[data-layer=interface]');
  for (const os of ['linux','windows','mac','android','ios']) {
    await page.locator(`.platform-rail [data-a="anatomyOS:${os}"]`).click();
    assert.equal(await page.locator('#layer-detail h2').innerText(), 'Shuyuwan tinkichik');
    assert.equal(await page.locator('.layer-stack [aria-pressed=true]').getAttribute('data-layer'), 'interface');
    assert.match(await page.locator('.layer-stack [data-layer=kernel]').textContent(), /Shunku/);
  }
  await page.locator('[data-a="language"]').click();
  await page.locator('[data-a="lang:es"]').click();
  assert.equal(new URL(page.url()).searchParams.get('lang'), 'es');
  assert.equal(new URL(page.url()).hash, '#ios-anatomy/interface');
  assert.equal(await page.locator('#layer-detail h2').innerText(), 'Interfaz gráfica');
};
