// Usage: npm run draft:build && npm run draft:preview   then   node tools/draft-import/journey.mjs [SCREENSHOT_DIR]
// One new learner, whole pathway in one browser: always follows the app's own next step, stops half-way in some lessons, reloads, comes back.
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const dir = process.argv[2];
const b=JSON.parse(readFileSync(new URL('../../dist/draft-import/bundle.json', import.meta.url), 'utf8'));
const br=await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] } : {});const c=await br.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});/* the short pause that guards against double taps is tested in walk.mjs; here it would only make the run four minutes long */await c.addInitScript(()=>addEventListener('DOMContentLoaded',()=>{const x=document.createElement('style');x.textContent='.stepfoot button, .finish a.primary { animation: none !important; }';document.head.append(x);}));const p=await c.newPage();p.setDefaultTimeout(5000);const url=(process.env.BASE_URL ?? 'http://127.0.0.1:4188')+'/';
const errs=[];p.on('pageerror',e=>errs.push(e.message));const log=[];
const order=b.lessons.slice().sort((x,y)=>x.stage_id.localeCompare(y.stage_id)||x.order-y.order).map(l=>l.lesson_id);
async function skipTo(n){for(let i=0;i<n;i++){const btn=p.locator('.stepfoot .ghostbtn',{hasText:'Bỏ qua'});if(await btn.count())await btn.click();else await p.locator('.stepfoot .primary').click();}}
for(let i=0;i<order.length;i++){
 await p.goto(url+'#/');await p.reload();await p.locator('.continue .primary').waitFor();
 const h=await p.locator('.continue .primary').getAttribute('href');if(!h.endsWith(order[i]))log.push(`home sends to ${h}, expected ${order[i]}`);
 await p.locator('.continue .primary').click();await p.locator('.cover .primary').click();
 const steps=b.lessons.find(l=>l.lesson_id===order[i]).blocks.length;
 if(i%4===1){await skipTo(5);await p.goto(url+'#/');await p.reload();const t=await p.locator('.continue .primary').textContent();if(t!=='Học tiếp')log.push(order[i]+' no resume label: '+t);await p.locator('.continue .primary').click();const r=await p.locator('.cover .primary').textContent();if(!/6/.test(r))log.push(order[i]+' resume says '+r);await p.locator('.cover .primary').click();await skipTo(steps-1-5);}
 else await skipTo(steps-1);
 await p.locator('.finish .primary').click();await p.getByTestId('lesson-completed').waitFor();
 const nx=p.locator('.finish a.primary');if(await nx.count()){const nh=await nx.getAttribute('href');if(!nh.endsWith(order[i+1]))log.push(`${order[i]} next -> ${nh}`);}else if(order[i+1])log.push(order[i]+' has no next');if(order[i+1]?.slice(0,3)!==order[i].slice(0,3))log.push('note: '+order[i]+' is last of its stage; buttons: '+(await p.locator('.finish a').allTextContents()).join('|'));
}
await p.goto(url+'#/');await p.reload();await p.waitForTimeout(400);if (dir) await p.screenshot({ path: `${dir}/j-home.png`, fullPage: true });await p.goto(url+'#/stage/s00');await p.waitForTimeout(300);if (dir) await p.screenshot({ path: `${dir}/j-stage.png`, fullPage: true });
await p.goto(url+'#/lesson/l00-11');await p.waitForTimeout(300);if (dir) await p.screenshot({ path: `${dir}/j-cover.png`, fullPage: true });
await p.goto(url+'#/review');await p.waitForTimeout(300);if (dir) await p.screenshot({ path: `${dir}/j-rev.png`, fullPage: true });
const bad = log.filter((x) => !x.startsWith('note')).concat(errs);
console.log(log.join('\n'));
console.log(JSON.stringify({ lessons: order.length, problems: bad.length }));
await br.close();
process.exit(bad.length ? 1 : 0);
