const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');

const target = process.argv[2] || path.join(__dirname, 'index.html');
const remote = /^https?:\/\//.test(target);
const url = remote ? target : pathToFileURL(path.resolve(target)).href;
const locales = {
  es: ['Genealogía', 'Núcleo'],
  en: ['Genealogy', 'Kernel'],
  fr: ['Généalogie', 'Noyau'],
  ca: ['Genealogia', 'Nucli'],
  ja: ['系統図', 'カーネル'],
  'qu-EC': ['Aylluyura', 'Shunku'],
};

async function verify() {
  const browser = await chromium.launch({
    channel: process.env.ATLAS_BROWSER_CHANNEL || 'chrome',
  });
  try {
    const context = await browser.newContext({ offline: !remote, viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    const errors = [];
    const requests = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
      if (message.text().startsWith('Missing translation')) errors.push(message.text());
    });
    page.on('request', request => {
      if (/^https?:/.test(request.url())) requests.push(request.url());
    });
    const response = await page.goto(url);
    if (remote) assert.equal(response.status(), 200);
    assert.equal(await page.title(), 'Linux Atlas');
    const typography = await page.evaluate(async () => {
      const mono = await document.fonts.load('16px AtlasMono', 'Généalogie · Peça · Ñukanchik');
      return {
        preferred: getComputedStyle(document.body).fontFamily.split(',')[0].trim(),
        fallback: mono.map(face => face.status),
      };
    });
    assert.deepEqual(typography, { preferred: 'Consolas', fallback: ['loaded'] });
    const control = key => page.locator(`[data-a="${key}"]:visible`).first();
    const click = key => control(key).click();
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    assert.equal(await page.locator('.launch').count(), 36);
    const traced = () => page.locator('.traced').evaluateAll(edges => edges.map(edge => edge.dataset.branch).sort());
    await control('node:mint').hover();
    assert.deepEqual(await traced(), ['debian', 'mint', 'ubuntu']);
    await page.mouse.move(0, 0);
    await control('node:ubuntu').focus();
    assert.deepEqual(await traced(), ['debian', 'ubuntu']);
    await page.keyboard.press('Tab');
    assert.deepEqual(await traced(), ['debian', 'mint', 'ubuntu']);
    await click('theme');
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
    await click('theme');
    await click('year:2004');
    assert.equal(await page.locator('output').textContent(), '2004');
    await click('year:2026');
    await require('./studio-check.cjs')(page);
    await require('./screens-check.cjs')(page);
    await require('./explore-check.cjs')(page);
    await require('./releases-check.cjs')(page);
    await require('./requirements-check.cjs')(page);
    await click('families');
    await click('family:deb');
    await click('year:2020');

    const profiles = new Set();
    for (const [locale, [treeLabel, glossaryQuery]] of Object.entries(locales)) {
      await click('language');
      assert.equal(await page.locator('.toptools .menu button:visible').count(), 6);
      await click('lang:' + locale);
      assert.equal(await page.locator('html').getAttribute('lang'), locale);
      assert.equal((await control('tab:tree').textContent()).trim(), treeLabel);
      assert.equal(await page.locator('output').textContent(), '2020');
      assert.match(await control('families').textContent(), /Debian/);

      await click('catalog');
      assert.equal(await page.locator('dialog .result').count(), 456);
      await click('close');
      await click('search');
      await page.fill('#query', 'Ubuntu');
      assert.ok(await page.locator('dialog .result').count() > 0);
      await click('close');
      await click('catalog');
      await page.fill('#query', 'Ubuntu');
      await page.locator('dialog [data-a="profile:ubuntu"]').click();
      profiles.add(await page.locator('dialog .desc > p').textContent());
      await click('close');
      await click('tab:kernel');
      await click('version:6.12');
      await click('core:nt');
      await click('process:3');
      await click('tab:compare');
      await click('compView:story');
      await click('compView:table');
      await click('tab:world');
      await click('worldView:map');
      await page.selectOption('#location', 'AR');
      await click('profile:a501');
      await click('close');
      await click('worldView:stats');
      await click('worldView:map');
      await click('tab:study');
      await click('learn:quiz');
      if (await control('restart').isVisible()) await click('restart');
      await click('answer:0');
      await click('nextQuestion');
      await click('learn:gloss');
      await page.fill('#gloss', glossaryQuery);
      assert.ok(await page.locator('#definitions h3').count() > 0);
      await click('tab:time');
      await click('tab:tree');
    }
    assert.equal(profiles.size, 6);
    await page.reload();
    assert.equal(await page.locator('html').getAttribute('lang'), 'qu-EC');
    await click('language');
    await click('lang:ja');
    const fonts = await page.evaluate(async () => {
      const loaded = await document.fonts.load('16px AtlasJapanese', '系統図');
      return loaded.map(font => font.status);
    });
    assert.deepEqual(fonts, ['loaded']);

    await click('profile:ubuntu');
    await click('save:ubuntu');
    for (const format of ['SVG', 'PNG']) {
      const [file] = await Promise.all([
        page.waitForEvent('download'),
        click('format:' + format),
      ]);
      assert.equal(file.suggestedFilename(), 'Linux-Atlas-ubuntu.' + format.toLowerCase());
      assert.equal(await file.failure(), null);
      if (format === 'SVG') {
        const svg = await readFile(await file.path(), 'utf8');
        assert.match(svg, /font-family="Consolas,AtlasMono,AtlasJapanese,monospace"/);
        assert.match(svg, /@font-face\{font-family:AtlasMono;/);
        assert.match(svg, /@font-face\{font-family:AtlasJapanese;/);
      }
    }
    await click('close');

    for (const width of [320, 390, 768, 1024, 1191, 1280, 1440]) {
      await page.setViewportSize({ width, height: 850 });
      const layoutProblems = await page.evaluate(() => {
        const problems = [];
        const views = {
          tree: ['overview', 'branches', 'radial', 'universal'],
          time: [''],
          kernel: [''],
          compare: ['table', 'story', 'lineage'],
          world: ['map', 'stats', 'globe'],
          terminal: [''], museum: [''], releases: [''], requirements: [''], anatomy: [''],
          study: ['tour', 'quiz', 'gloss', 'finder'],
        };
        for (const [locale] of languages) {
          lang = locale;
          for (const [pane, variants] of Object.entries(views)) {
            page = pane;
            for (const variant of variants) {
              if (pane === 'tree') mode = variant;
              if (pane === 'compare') compView = variant;
              if (pane === 'world') worldView = variant;
              if (pane === 'study') learning = variant;
              render();
              if (document.documentElement.scrollWidth > innerWidth + 1) {
                problems.push([locale, pane, variant, document.documentElement.scrollWidth]);
              }
              if (pane === 'tree' && variant === 'branches') {
                const bottom = $('.board').getBoundingClientRect().bottom;
                if ($('.legend').getBoundingClientRect().bottom > bottom + 1) {
                  problems.push([locale, pane, variant, 'family filters clipped']);
                }
              }
              const header = $('.topbar');
              if (header.scrollWidth > header.clientWidth + 1) problems.push([locale, pane, variant, 'header overflow']);
              if ($('main').innerHTML.includes('undefined')) problems.push([locale, pane, variant, 'undefined']);
            }
          }
        }
        return problems;
      });
      assert.deepEqual(layoutProblems, [], `Layout at ${width}px`);
    }

    await page.emulateMedia({reducedMotion:'reduce'});
    assert.equal(await page.evaluate(()=>{
      lang='es';mode='overview';fam='';year=2026;selected='ubuntu';navigate('tree');
      document.querySelector('[data-a="node:debian"]').click();
      return document.getAnimations().length;
    }),0);
    await page.emulateMedia({reducedMotion:'no-preference'});
    const editionProblems = await page.evaluate(() => {
      const problems = [];
      const select = (key, value) => {
        const control = $(`select[data-ed-control="${key}"]`);
        control.value = value;
        control.dispatchEvent(new Event('change', { bubbles: true }));
      };
      lang = 'es';
      for (const [i,row] of EDITIONS.editions.entries()) {
        editionAtlas.launch(row.system);
        $(`[data-ed-control="type"][data-ed-value="${row.type}"]`).click();
        select('release', row.release);
        select('edition', String(i));
        const result = $('.ed-result');
        const source = $('.ed-source a');
        if (result?.dataset.edCurrent !== String(i) || result.innerHTML.includes('undefined') ||
            source?.getAttribute('href') !== 'https://' + row.source) {
          problems.push([row.system,row.release,row.edition]);
        }
        const requirements = EDITIONS.requirements[row.requirements];
        if (requirements && $('.ed-req a')?.getAttribute('href') !== 'https://' + requirements.source) {
          problems.push([row.system,row.release,row.edition,'requirements source']);
        }
      }
      return problems;
    });
    assert.deepEqual(editionProblems, []);

    const badProfiles = await page.evaluate(() => {
      const problems = [];
      for (const [locale] of languages) {
        lang = locale;
        for (const record of all) {
          if (detail(record.id).includes('undefined')) problems.push([locale, record.id]);
        }
        for (const id of Object.keys(platforms)) platformDetails(id);
        for (const item of KERNELS) {
          version = item[1];
          kernels();
        }
        for (let question = 0; question < questions.length; question++) {
          qIdx = question;
          responses[question] = 0;
          quiz();
        }
        for (let step = 0; step < tours.length; step++) {
          chapter = step;
          tour();
        }
        sources();
        yearBook();
      }
      return problems;
    });
    assert.deepEqual(badProfiles, []);
    await require('./kichwa-check.cjs')(page);
    assert.deepEqual([...new Set(errors)], []);
    if (!remote) assert.deepEqual(requests, []);
    console.log('Verified interactive views, hardware histories, reviewed desktop captures, the release browser, six languages, 456 catalog entries, editions and their sources, seven widths and Japanese SVG/PNG exports.');
  } finally {
    await browser.close();
  }
}

verify().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
