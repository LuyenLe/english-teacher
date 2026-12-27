// node test/menu.cjs OUTDIR — opens the menu in each app on the local copy of the site (port 8140) and follows its links
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROMIUM }), B = 'http://localhost:8140/english-teacher/', S = process.argv[2];
 await Promise.all(['chu-cai','tieu-hoc','trung-hoc','luyen-thi','nguoi-lon'].map(async (u, i) => {
  const c = await b.newContext({ viewport: { width: 375, height: 700 } }), p = await c.newPage(), bad = []; p.on('pageerror', e => bad.push('ERR ' + e.message)); p.on('response', r => r.status() > 399 && bad.push(r.status() + ' ' + r.url()));
  await p.goto(B + 'app/' + u + '/'); await p.waitForTimeout(1200); await p.screenshot({ path: `${S}/${u}0.png` }); await p.click('#start .mnu'); await p.waitForTimeout(500); await p.screenshot({ path: `${S}/${u}1.png` }); await p.click('#sheet [data-x]');
  await p.click('#go'); await p.waitForTimeout(3500); await p.screenshot({ path: `${S}/${u}2.png` }); await p.click('#top .mnu'); await p.waitForTimeout(400); const n = await p.locator('.mlk').count(); await p.click('.mlk.on'); const hid = await p.evaluate(() => document.getElementById('sheet').hidden);
  await p.click('#top .mnu'); await p.locator('.mlk:not(.on):not(.hm)').first().click(); await p.waitForTimeout(900); const to = p.url(); await p.click('#start .mnu'); await p.click('.mlk.hm'); await p.waitForTimeout(700); console.log(u, 'mục', n, 'đóng', hid, to.split('app/')[1], p.url().slice(21), bad.join('|') || 'ok'); })); await b.close(); })();
