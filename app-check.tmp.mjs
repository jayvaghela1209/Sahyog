import puppeteer from 'puppeteer-core';

const base = 'http://localhost:5199';

const SESSIONS = {
  volunteer: { id: 'usr_0001', email: 'volunteer@sahayog.com', name: 'Aarav Sharma', profileId: 'vol_0001' },
  ngo: { id: 'usr_0101', email: 'ngo@sahayog.com', name: 'Meera Krishnan', profileId: 'ngo_0001' },
  corporate: { id: 'usr_0151', email: 'corporate@sahayog.com', name: 'Rohan Mehta', profileId: 'com_0001' },
  admin: { id: 'usr_0176', email: 'admin@sahayog.com', name: 'Priya Nair', profileId: null },
};

const ROUTES = {
  volunteer: ['', '/profile', '/ngos', '/events', '/applications', '/attendance', '/certificates', '/leaderboard', '/calendar', '/bookmarks', '/analytics', '/messages', '/notifications', '/settings'],
  ngo: ['', '/profile', '/verification', '/events', '/requirements/new', '/requirements', '/applicants', '/attendance', '/volunteers', '/reviews', '/certificates', '/donations', '/analytics', '/messages', '/notifications', '/settings'],
  corporate: ['', '/csr', '/ngos', '/employees', '/campaigns', '/funding', '/reports', '/downloads', '/analytics', '/notifications', '/settings'],
  admin: ['', '/metrics', '/users', '/ngos', '/companies', '/events', '/certificates', '/reports', '/moderation', '/flags', '/logs', '/analytics', '/settings'],
};

const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: 'new',
});

let failures = 0;
for (const [role, user] of Object.entries(SESSIONS)) {
  const page = await browser.newPage();
  const session = {
    state: { session: { user: { ...user, role }, role, demoMode: true, loginAt: new Date().toISOString() } },
    version: 0,
  };
  await page.evaluateOnNewDocument((raw) => {
    localStorage.setItem('sahayog.auth', raw);
  }, JSON.stringify(session));

  for (const route of ROUTES[role]) {
    const url = `${base}/app/${role}${route}`;
    const errors = [];
    const onPageError = (err) => errors.push(err.message.split('\n')[0]);
    const onConsole = (msg) => { if (msg.type() === 'error') errors.push(msg.text().split('\n')[0]); };
    page.on('pageerror', onPageError);
    page.on('console', onConsole);
    try {
      await page.goto(url, { waitUntil: 'networkidle0', timeout: 25000 });
      await new Promise((r) => setTimeout(r, 900));
      const state = await page.evaluate(() => {
        const text = document.body.innerText;
        return {
          hasContent: (document.getElementById('root')?.children.length ?? 0) > 0 && text.length > 40,
          brokenPage: /This page is being assembled|Something broke on this page/.test(text),
          onLogin: /Welcome back/.test(text) && /Sign in to continue/.test(text),
        };
      });
      const realErrors = errors.filter((e) => !e.includes('favicon'));
      if (!state.hasContent || state.brokenPage || state.onLogin || realErrors.length) {
        failures += 1;
        console.log(`FAIL ${role}${route || '/'} content=${state.hasContent} broken=${state.brokenPage} bounced=${state.onLogin}`);
        realErrors.slice(0, 3).forEach((e) => console.log('    !!', e.slice(0, 300)));
      } else {
        console.log(`ok   ${role}${route || '/'}`);
      }
    } catch (e) {
      failures += 1;
      console.log(`FAIL ${role}${route || '/'} navigation: ${e.message.slice(0, 120)}`);
    }
    page.off('pageerror', onPageError);
    page.off('console', onConsole);
  }
  await page.close();
}
await browser.close();
console.log(failures ? `\n${failures} route(s) failing` : '\nAll app routes render clean');
process.exit(failures ? 1 : 0);
