const assert = require('node:assert/strict');

module.exports = async function checkReleases(page) {
 const click = key => page.locator(`[data-a="${key}"]:visible`).first().click();
 const select = id => page.selectOption('#rel-system', id);
 const filter = id => page.locator(`[data-rel-control="type"][data-rel-value="${id}"]`).click();
 const openVersion = version => page.locator(`[data-rel-control="row"][data-rel-value="${version}"]`).click();
 const find = text => page.fill('#rel-query', text);

 await click('explore');
 await click('experience:releases');
 assert.equal(await page.locator('#rel-system option').count(),460);
 assert.ok(await page.evaluate(()=>releaseAtlas.records('ubuntu').length>=60));
 assert.ok(await page.evaluate(()=>releaseAtlas.records('debian').length>=30));
 assert.ok(await page.evaluate(()=>releaseAtlas.records('arch').filter(r=>r.kind==='snapshot').length>=100));
 assert.deepEqual(await page.evaluate(()=>releaseCatalog.filter(o=>!releaseAtlas.records(o.id).length).map(o=>o.id)),[]);
 const broken = await page.evaluate(async()=>{
  const failures=[];
  for(const system of releaseCatalog){
   for(const row of releaseAtlas.records(system.id)){
    if(!row.url?.startsWith('https://'))failures.push([system.id,row.key,'url']);
    for(const edition of row.editions.filter(e=>e.image)){
     const photo=editionAtlas.photoFor(edition);
     const image=new Image();
     image.src=photo.src;
     try {await image.decode()} catch {failures.push(edition.image)}
     if(!photo.credit||!photo.url||!photo.caption||!image.naturalWidth)failures.push(edition.image);
    }
   }
  }
  return failures;
 });
 assert.deepEqual(broken,[]);
 await click('releases:windows');
 assert.equal(await page.locator('#rel-system').inputValue(),'windows');
 assert.match(await page.locator('#release-card-title').textContent(),/Windows 11/);
 assert.match(await page.locator('.ed-req').textContent(),/64 GB/);
 await click('overview:windows');
 assert.match(await page.locator('#modal').textContent(),/WSL 2/);
 await page.keyboard.press('Escape');
 await page.locator('[data-rel-control=external]').click();
 assert.equal(await page.locator('#release-card a[href*="wiki/File:"]').count(),1);
 await page.locator('[data-rel-control=external]').click();
 await filter('server');
 await openVersion('Server 2025');
 assert.match(await page.locator('.ed-req').textContent(),/32 GB/);
 await page.locator('[data-rel-control=children]').click();
 assert.equal(await page.locator('[data-rel-control=parent]').getAttribute('data-rel-value'),'Server 2025');
 await page.locator('[data-rel-control=parent]').click();
 assert.equal(await page.locator('#release-card').getAttribute('data-release'),'Server 2025');
 await find('KB3074683');
 assert.match(await page.locator('.rel-facts').textContent(),/10240\.16405/);
 await click('releases:mac');
 await find('Cheetah');
 assert.match(await page.locator('#release-card-title').textContent(),/Mac OS X 10\.0/);
 await find('Sonoma');
 assert.equal(await page.locator('#release-card a[href*="wiki/File:"]').count(),1);
 await click('releases:ios');
 await find('27.3');
 assert.equal(await page.locator('[data-rel-control=parent]').getAttribute('data-rel-value'),'27');
 await click('releases:android');
 await find('15');
 await openVersion('15');
 assert.equal(await page.locator('.rel-capture img,[data-rel-control="photos"],[data-rel-control="external"]').count(),0);
 await page.locator('[data-a^="museumEdition:"]').click();
 assert.match(await page.locator('.ed-meta').textContent(),/AOSP 15/);
 await click('editions:windows');
 assert.equal(await page.locator('.ed-illustration,.ed-stage').count(),0);
 await page.locator('[data-a^="releaseEdition:"]').click();
 assert.match(await page.locator('#release-card-title').textContent(),/Windows/);

 await page.selectOption('#rel-family','slack');
 assert.equal(await page.locator('#rel-system option[value="ubuntu"]').count(),0);
 await select('a35');
 assert.match(await page.locator('#release-card-title').textContent(),/VectorLinux 7\.2/);
 assert.match(await page.locator('.rel-media').textContent(),/VL64-7\.2-STD-FINAL\.iso/);
 await page.selectOption('#rel-family','');
 await select('ubuntu');

 const dates = await page.evaluate(() => Object.fromEntries(
  releaseAtlas.records('ubuntu').filter(row=>['24.04','24.04.5'].includes(row.key)).map(row=>[row.key,row.date||null])));
 assert.equal(dates['24.04'],'2024-04-25');
 assert.notEqual(dates['24.04.5'],'2024-04-25');

 const card = page.locator('#release-card');
 const assertVersion = async (key,label) => {
  assert.equal(await card.getAttribute('data-release'),key);
  assert.match(await card.locator('h2').textContent(),label);
  assert.equal(await page.locator('#modal').evaluate(dialog=>dialog.open),false);
 };
 await find('24.04');
 await openVersion('24.04');
 await assertVersion('24.04',/Ubuntu 24\.04 LTS/);
 assert.match(await card.locator('.rel-notes').textContent(),/GNOME 46/);
 assert.match(await card.locator('.rel-facts').textContent(),/6\.8/);
 assert.match(await page.locator('.rel-capture img').getAttribute('alt'),/Ubuntu 24\.04/);
 await page.waitForFunction(()=>document.querySelector('.rel-capture img')?.naturalWidth>0);

 await find('24.04.1');
 const desktopViewport = page.viewportSize();
 await page.setViewportSize({width:390,height:844});
 await openVersion('24.04.1');
 await assertVersion('24.04.1',/Ubuntu 24\.04\.1/);
 assert.equal(await card.evaluate(el=>el===document.activeElement),true);
 await page.waitForFunction(() => {
  const heading = document.querySelector('#release-card-title').getBoundingClientRect();
  const notes = document.querySelector('#release-card .rel-notes').getBoundingClientRect();
  return heading.top>=0 && notes.bottom<=innerHeight;
 });
 assert.match(await card.locator('.rel-notes').textContent(),/Primera actualización puntual/);
 assert.match(await card.locator('.rel-facts').textContent(),/Actualización puntual/);
 assert.equal(await card.locator('[data-update-area="desktop"] dd').textContent(),'51');
 assert.equal(await card.locator('[data-update-area="server"] dd').textContent(),'29');
 assert.equal(await card.getByRole('link',{name:'Notas oficiales de esta versión'}).getAttribute('href'),'https://documentation.ubuntu.com/release-notes/24.04/1/');
 await click('language');
 await click('lang:ja');
 await assertVersion('24.04.1',/Ubuntu 24\.04\.1/);
 assert.match(await card.locator('.rel-update h3').textContent(),/収録された変更点/);
 await click('language');
 await click('lang:es');
 assert.doesNotMatch(await card.locator('.rel-facts').textContent(),/6\.8/);
 assert.equal(await page.locator('.rel-capture').count(),0);
 await page.locator('[data-rel-control="back"]').click();
 assert.equal(await page.locator('.rel-list [aria-pressed="true"]').evaluate(el=>el===document.activeElement),true);
 await find('24.04');
 await filter('server');
 await openVersion('24.04');
 assert.match(await page.locator('.ed-req').textContent(),/1\.5 GB/);
 assert.equal(await page.locator('.rel-capture').count(),0);
 await filter('other');
 await page.getByRole('button',{name:'Ubuntu Core 24',exact:true}).click();
 assert.match(await page.locator('.ed-req').textContent(),/512 MB/);

 await click('language');
 await click('lang:ja');
 assert.match(await page.locator('main h1').textContent(),/リリース/);
 assert.match(await page.locator('.ed-req').textContent(),/512 MB/);
 await click('language');
 await click('lang:es');

 await page.locator('[data-a^="museumEdition:"]:visible').click();
 assert.match(await page.locator('.ed-details h2').textContent(),/Ubuntu Core 24/);
 await page.locator('[data-a^="releaseEdition:"]:visible').click();
 await assertVersion('24.04',/Ubuntu 24\.04/);
 assert.match(await card.locator('.rel-facts').textContent(),/Ubuntu Core 24/);
 assert.match(await card.locator('.ed-req').textContent(),/512 MB/);
 await page.setViewportSize(desktopViewport);
 await select('debian');
 await find('13.8');
 await openVersion('13.8');
 await assertVersion('13.8',/Debian 13\.8/);
 assert.equal(await card.locator('[data-update-area="packages"] dd').textContent(),'122');
 assert.equal(await card.locator('[data-update-area="advisories"] dd').textContent(),'150');
 await find('12.15');
 await openVersion('12.15');
 await assertVersion('12.15',/Debian 12\.15/);
 assert.equal(await page.evaluate(()=>releaseAtlas.records('debian').find(row=>row.key==='12.15').date),'2026-07-11');
 assert.equal(await card.locator('[data-update-area="removed"] dd').textContent(),'1');
 await select('arch');
 const first=await page.locator('.rel-list [aria-pressed=true]').textContent();
 await page.locator('[data-rel-control="page"][data-rel-value="1"]').click();
 assert.notEqual(await page.locator('.rel-list [aria-pressed=true]').textContent(),first);
 await select('rocky');
 await find('10.0');
 await openVersion('10.0');
 await assertVersion('10.0',/Rocky Linux 10\.0/);
 assert.match(await card.locator('.rel-facts').textContent(),/6\.12\.0-/);
 await select('debian');
 await find('13.0');
 await openVersion('13.0');
 assert.equal(await page.evaluate(()=>releaseAtlas.records('debian').some(r=>r.key==='13')),false);
 assert.match(await card.locator('.rel-facts').textContent(),/2025/);
 await select('a40');
 await assertVersion('0.592',/DNALinux 0\.592/);
 await select('a672');
 assert.match(await card.locator('.rel-facts').textContent(),/Configuración documentada/);
 assert.match(await card.locator('.ed-req').textContent(),/4 MB/);
 await select('ubuntu');
 await page.locator('[data-rel-control="photos"]').click();
 await find('8.04');
 await openVersion('8.04');
 await card.locator('.photo-zoom').click();
 await page.locator('.capture-view[open] img').waitFor();
 await page.keyboard.press('Escape');
 await page.locator('.capture-view').waitFor({state:'detached'});
 await filter('server');
 assert.equal(await card.locator('.rel-capture,.photo-zoom,.rel-no-photo').count(),0);
 assert.deepEqual(await page.evaluate(()=>EDITIONS.editions.filter(e=>e.type!=='desktop'&&(e.image||e.external))),[]);
 await select('ubuntu');
 await find('16.04.1');
 await openVersion('16.04.1');
 assert.match(await card.locator('.ed-req').textContent(),/384 MiB/);
 assert.equal(await card.locator('.rel-capture').count(),0);
 await select('xubuntu');
 await find('18.04');
 await openVersion('18.04');
 assert.match(await card.locator('.rel-capture img').getAttribute('alt'),/Xubuntu 18\.04/);
 await find('zzzzz');
 assert.equal(await page.locator('.rel-empty').count(),1);
 await select('a578');
 await assertVersion('1994',/Yggdrasil Linux 1994/);
 assert.match(await card.locator('.rel-media').textContent(),/Yggdrasil-1994\.tar\.bz2/);
 await select('a339');
 await find('25.2');
 await filter('server');
 await assertVersion('25.2',/Pardus \(Debian\) 25\.2/);
 assert.match(await card.locator('.rel-facts').textContent(),/GNOME · Xfce/);
 assert.match(await card.locator('.rel-media').textContent(),/Pardus-25\.2-SERVER-amd64\.iso/);
 await select('pi');
 await find('2013-09-16');
 await assertVersion('2013-09-16',/Raspberry Pi OS 2013-09-16/);
 assert.match(await card.locator('.rel-facts').textContent(),/Fecha de la imagen.*ARMhf/);

 await select('ubuntu');
 await find('24.04');
 await openVersion('24.04');
 await click('profile:ubuntu');
 await page.locator('#modal [data-a="releases:ubuntu"]').click();
 assert.equal(await page.locator('#rel-system').inputValue(),'ubuntu');
 assert.equal(await page.locator('#modal').evaluate(dialog=>dialog.open),false);
 await click('home');
}
