// Our story page to PDF pages. Serve prototype/ first (python3 -m http.server 8765 --bind 127.0.0.1 in prototype/), needs Playwright.
// usage: node capture.js outdir width height   (desktop: 1440 900, mobile: 390 844), then: python3 make_pdf.py outdir out.pdf "Title"
// Captures the Our story page as PDF pages: sections as they stand (split at block boundaries when tall),
// and the discovery scroll story as one screen per stop, the way a reader sees it.
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [out, w, h] = process.argv.slice(2), W = +w, H = +h;
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  await p.goto('http://127.0.0.1:8765/site/about.html', { waitUntil: 'networkidle' });
  const total = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += 300) { await p.evaluate(y => window.scrollTo(0, y), y); await p.waitForTimeout(40); }
  await p.evaluate(() => { document.querySelectorAll('.rv').forEach(e => e.classList.add('is-in')); document.querySelectorAll('img').forEach(i => i.loading = 'eager'); });
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(1500);
  await p.waitForLoadState('networkidle');
  // turn off transitions so captures are not mid-fade
  await p.addStyleTag({ content: '.rv{transition:none!important;opacity:1!important;transform:none!important} .os-step,.os-win__i,.os-route *{transition:none!important}' });

  // page plan from the layout: blocks that are not split, packed into pages of about one to one and a half screens
  await p.addStyleTag({ content: '.proto { display: none !important; }' }); await p.waitForTimeout(300);
  const plan = await p.evaluate((H) => {
    const top = el => Math.round(el.getBoundingClientRect().top + window.scrollY);
    const secs = [...document.querySelectorAll('main > section, main > .os-dawn, footer')];
    const disc = document.querySelector('.os-disc');
    const maxH = Math.round(H * 1.5);
    const atoms = [];
    secs.forEach((s, i) => {
      if (s === disc) { atoms.push({ disc: true }); return; }
      const next = secs[i + 1];
      let y0 = i === 0 ? 0 : top(s), y1 = next && next !== disc ? Math.min(top(next), top(s) + s.offsetHeight) : top(s) + s.offsetHeight;
      if (atoms.length && !atoms[atoms.length - 1].disc && atoms[atoms.length - 1].y1 < y0) y0 = atoms[atoms.length - 1].y1;
      const cands = [...s.querySelectorAll(':scope > *, :scope > .wrap > *, :scope > .wrap > * > *')]
        .map(top).filter(y => y > y0 + 200 && y < y1 - 120).sort((a, b) => a - b);
      const cuts = [y0];
      while (y1 - cuts[cuts.length - 1] > maxH) {
        const a = cuts[cuts.length - 1];
        const ok = cands.filter(y => y <= a + maxH && y > a + H * 0.5);
        cuts.push(ok.length ? ok[ok.length - 1] : a + maxH);
      }
      cuts.push(y1);
      for (let k = 0; k < cuts.length - 1; k++) atoms.push({ y0: cuts[k], y1: cuts[k + 1], first: i === 0 });
    });
    // pack: the hero stays alone; neighbours join while the page stays under maxH
    const pages = [];
    atoms.forEach(a => {
      const last = pages[pages.length - 1];
      if (!a.disc && last && !last.disc && !last.first && last.y1 === a.y0 && a.y1 - last.y0 <= maxH) last.y1 = a.y1;
      else pages.push(Object.assign({}, a));
    });
    return pages;
  }, H);

  // hide the header after the first page
  let n = 0;
  const shot = async (opts) => { n++; const f = out + '/' + String(n).padStart(2, '0') + '.png'; await p.screenshot(Object.assign({ path: f }, opts)); return f; };
  let first = true;
  for (const pg of plan) {
    if (pg.disc) {
      await p.addStyleTag({ content: 'header, .hdr, .site-header, .announce { visibility: hidden !important; }' });
      const steps = await p.$$('.os-step');
      // the heading and the first stop
      await p.evaluate(() => { const d = document.querySelector('.os-disc'); window.scrollTo(0, d.getBoundingClientRect().top + window.scrollY - (window.innerWidth < 990 ? 24 : 56)); });
      await p.waitForTimeout(700); await shot({});
      for (let j = 1; j < steps.length; j++) {
        await p.evaluate((j) => {
          const s = document.querySelectorAll('.os-step')[j], st = document.querySelector('.os-stage');
          const r = s.getBoundingClientRect();
          const mobile = window.innerWidth < 990;
          const stageH = mobile ? st.offsetHeight + parseFloat(getComputedStyle(st).top) : 0;
          const line = stageH + (window.innerHeight - stageH) / 2;
          window.scrollBy(0, r.top + r.height / 2 - line);
        }, j);
        await p.waitForTimeout(700); await shot({});
      }
      continue;
    }
    if (!first) await p.addStyleTag({ content: 'header, .hdr, .site-header, .announce { visibility: hidden !important; }' });
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(300);
    await shot({ fullPage: true, clip: { x: 0, y: pg.y0, width: W, height: pg.y1 - pg.y0 } });
    first = false;
  }
  console.log(JSON.stringify(plan));
  await b.close();
})();
