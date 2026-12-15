const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
 const browser = await chromium.launch();
 try {
 for (const width of [390, 1280]) {
 const page = await browser.newPage({viewport:{width,height:900}});
 const errors = [];
 page.on('pageerror', e => errors.push(e.message));
 await page.goto('http://127.0.0.1:8000/writing/');
 await page.waitForFunction(() => document.querySelector('#search-status').textContent.includes('10 articles'));
 await page.selectOption('#topic','CTF');
 assert.equal(await page.locator('[data-post]:visible').count(),2);
 await page.fill('#search','Dreamhack');
 assert.equal(await page.locator('[data-post]:visible').count(),1);
 await page.locator('[data-post]:visible a').click();
 await page.waitForSelector('#toc a');
 const img = page.locator('article .article-body img[role=button]').first();
 if (await img.count()) { await img.click(); await page.waitForSelector('dialog[open]'); await page.keyboard.press('Escape'); }
 const copy = page.locator('article button.copy').first();
 if (await copy.count()) { await page.context().grantPermissions(['clipboard-read','clipboard-write']); await copy.click(); await page.waitForFunction(() => [...document.querySelectorAll('button.copy')].some(b=>b.textContent==='Copied')); }
 for (const route of ['/','/about/','/writing/']) {
 await page.goto('http://127.0.0.1:8000'+route);
 assert(await page.locator('h1').count()===1);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1), 'Horizontal overflow: '+route+' '+width);
 }
 assert.deepEqual(errors,[]);
 await page.close();
 console.log('Browser checks passed at '+width+'px');
 }
 } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exit(1)});
