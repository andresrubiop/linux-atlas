const assert=require('node:assert/strict');

module.exports=async function checkRequirements(page){
 const click=s=>page.locator(s).first().click();
 const select=(s,v)=>page.selectOption('#hw-'+s,v);
 const details=()=>page.locator('.hw-grid .hw-profile').innerText();
 await click('[data-a="explore"]:visible');
 await click('[data-a="experience:requirements"]:visible');
 await page.waitForSelector('#hardware');
 assert.equal(await page.locator('#hw-system option').count(),460);
 assert.equal(await page.locator('[data-hw-point]').count(),8);
 assert.match(await details(),/6 GB/);
 assert.match(await details(),/\+50%/);
 await select('version','24.04');
 assert.match(await details(),/4 GB/);
 assert.equal(await page.locator('.hw-profile .ed-req a').count(),2);
 await click('[data-hw-metric=Disk]');
 assert.match(page.url(),/#requirements\/ubuntu\/desktop\/Disk\/24.04$/);
 await click('[data-hw-point="0"]');
 await page.keyboard.press('ArrowRight');
 assert.equal(await page.locator('#hw-version').inputValue(),'14.04');
 await select('group','iso');
 assert.equal(await page.locator('[data-hw-metric=Disk]').isDisabled(),true);
 assert.match(await details(),/1024 MiB/);
 await select('group','server');
 assert.match(await details(),/1.5 GB/);
 await page.evaluate(()=>editionAtlas.openEdition(EDITIONS.editions.find(e=>e.system==='ubuntu'&&e.edition==='Ubuntu Unity'&&e.release==='24.04 LTS')));
 await click('.ed-req .hw-link');
 await page.waitForSelector('#hardware');
 assert.equal(await page.locator('.hw-chart').count(),0);
 assert.match(await page.locator('.hw-profile').innerText(),/Ubuntu Unity/);
 await click('[data-hw-id=debian]');
 assert.equal(await page.locator('[data-hw-point]').count(),10);
 await select('group','server');
 await select('version','11.0');
 assert.match(await details(),/256 MB/);
 assert.match(await page.locator('.hw-profile a').getAttribute('href'),/deb11u1_all\.deb/);
 await click('.hw-profile [data-a^="releaseEdition:"]');
 await page.waitForSelector('#release-card[data-release="11.0"]');
 assert.match(await page.locator('.ed-req').innerText(),/256 MB/);
 await click('.ed-req .hw-link');
 await page.waitForSelector('#hardware');
 assert.equal(await page.locator('#hw-group').inputValue(),'server');
 assert.equal(await page.locator('#hw-version').inputValue(),'11.0');
 const hash=page.url();
 await page.reload({timeout:60000});
 assert.equal(page.url(),hash);
 await click('[data-hw-id=mint]');
 await select('group','desktop-MATE');
 await select('version','22.2');
 await click('#hw-all');
 assert.ok(await page.locator('.hw-table tbody tr').count()>29);
 await click('.hw-profile [data-a^="releaseEdition:"]');
 await page.waitForSelector('#release-card[data-release="22.2"]');
 assert.match(page.url(),/22\.2\/MATE$/);
 await page.goBack();
 await page.waitForSelector('#hardware');
 assert.equal(await page.locator('#hw-group').inputValue(),'desktop-MATE');
 await click('[data-hw-id=windows]');
 await select('version','10 1809');
 assert.match(await details(),/20 GB/);
 await select('version','10 1903');
 assert.match(await details(),/32 GB/);
 await select('group','server');
 assert.match(await details(),/Server Core/);
 await click('[data-hw-id=mac]');
 await select('version','11');
 assert.match(await details(),/35.5 GB/);
 await click('[data-hw-id=android]');
 assert.match(await details(),/1280 MB/);
 assert.match(await details(),/\/data/);
 await click('[data-hw-id=ios]');
 assert.equal(await page.locator('.hw-device').count(),20);
 assert.equal(await page.locator('.hw-bars').count(),0);
 await select('system','a578');
 assert.equal(await page.locator('.hw-empty').count(),1);
 assert.equal(await page.locator('.hw-table,.hw-chart').count(),0);
 const problems=await page.evaluate(()=>{
  const errors=[];
  for(const o of releaseCatalog){
   for(const g of hardwareAtlas.groups(o.id)){
    if(new Set(g.points.map(p=>p.row.key)).size!==g.points.length)errors.push([o.id,g.name,'duplicate']);
    for(const p of g.points){
     if(p.spec.scope==='product'||!p.spec.source||p.editions.some(e=>EDITIONS.requirements[e.requirements]!==p.spec))errors.push([o.id,g.name,p.row.key]);
    }
    hardwareAtlas.restore([o.id,g.name]);
    if(/undefined|NaN|Infinity/.test(hardwareAtlas.render()))errors.push([o.id,g.name,'markup']);
   }
  }
  hardwareAtlas.restore(['ubuntu']);
  return errors;
 });
 assert.deepEqual(problems,[]);
 await click('[data-a="home"]:visible');
};
