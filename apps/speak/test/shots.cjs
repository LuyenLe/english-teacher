// node test/shots.cjs URL out lesson activity-index session w h n gap [real]: screenshots of one activity while the bot plays it
const { chromium } = require("playwright"); (async () => {
  const [, , url, out, c, k, i, w, h, n, gap] = process.argv, b = await chromium.launch({ executablePath: process.env.CHROMIUM }), p = await b.newPage({ viewport: { width: +w, height: +h } }); p.on("pageerror", e => console.log("PAGEERROR", e.message));
  await p.goto(url); await p.evaluate(s => window.BOTSP = s, +(process.env.SP || 4)); await p.addScriptTag({ path: __dirname + "/bot.js" }); await p.evaluate(() => botInit()); await p.waitForFunction(() => { try { return !!DB; } catch { return false; } }); await p.evaluate(() => { document.getElementById("start").remove(); ST.set.music = 0; ST.set.open = 1; home(); });
  await p.evaluate(([c, k, i]) => { ST.cur = { c, k, i, n: plan(k).length }; A.play0 = A.play; const pl = A.play; A.play = async (q, o) => { const r = await pl(q, o); await new Promise(z => setTimeout(z, 700)); return r; }; playS(c, k); }, [c, +k, +i]);
  for (let j = 0; j < +n; j++) { await p.waitForTimeout(+gap); await p.screenshot({ path: `${out}-${j}.png` }); } await b.close();
})();
