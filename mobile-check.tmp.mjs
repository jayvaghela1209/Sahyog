import puppeteer from 'puppeteer-core';

const base = 'http://localhost:5199';
const session = {
  state: {
    session: {
      user: { id: 'usr_0001', email: 'volunteer@sahayog.com', name: 'Aarav Sharma', role: 'volunteer', profileId: 'vol_0001' },
      role: 'volunteer', demoMode: true, loginAt: new Date().toISOString(),
    },
  },
  version: 0,
};
const adminSession = JSON.parse(JSON.stringify(session));
adminSession.state.session.user = { id: 'usr_0176', email: 'admin@sahayog.com', name: 'Priya Nair', role: 'admin', profileId: null };
adminSession.state.session.role = 'admin';

const CHECKS = [
  { path: '/', auth: null },
  { path: '/explore', auth: null },
  { path: '/pricing', auth: null },
  { path: '/app/volunteer', auth: session },
  { path: '/app/volunteer/events', auth: session },
  { path: '/app/admin/users', auth: adminSession },
  { path: '/app/admin', auth: adminSession },
];

const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: 'new',
});

let failures = 0;
for (const check of CHECKS) {
  const page = await browser.newPage();
  await page.setViewport({ width: 375, height: 812, isMobile: true, hasTouch: true });
  if (check.auth) {
    await page.evaluateOnNewDocument((raw) => localStorage.setItem('sahayog.auth', raw), JSON.stringify(check.auth));
  }
  await page.goto(base + check.path, { waitUntil: 'networkidle0', timeout: 25000 });
  await new Promise((r) => setTimeout(r, 900));
  const overflow = await page.evaluate(() => {
    const el = document.documentElement;
    return { scrollWidth: el.scrollWidth, clientWidth: el.clientWidth };
  });
  const ok = overflow.scrollWidth <= overflow.clientWidth + 1;
  if (!ok) failures += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} 375px ${check.path} scrollWidth=${overflow.scrollWidth} clientWidth=${overflow.clientWidth}`);
  await page.close();
}
await browser.close();
console.log(failures ? `${failures} page(s) overflow horizontally` : 'No horizontal overflow at 375px');
process.exit(failures ? 1 : 0);
