import puppeteer from 'puppeteer-core';

const base = process.argv[2] ?? 'http://localhost:5199';
const paths = (process.argv[3] ?? '/').split(',');

const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: 'new',
});

let hadError = false;
for (const path of paths) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });
  try {
    await page.goto(base + path, { waitUntil: 'networkidle0', timeout: 20000 });
    await new Promise((r) => setTimeout(r, 1200));
    const text = await page.evaluate(() => document.body.innerText.slice(0, 200).replace(/\n+/g, ' | '));
    const rootChildren = await page.evaluate(() => document.getElementById('root')?.children.length ?? -1);
    console.log(`\n=== ${path} === rootChildren=${rootChildren}`);
    console.log(`text: ${text || '(EMPTY BODY)'}`);
    if (errors.length) {
      hadError = true;
      errors.slice(0, 6).forEach((e) => console.log('  !!', e.slice(0, 500)));
    } else {
      console.log('  no console errors');
    }
  } catch (e) {
    hadError = true;
    console.log(`\n=== ${path} === NAVIGATION FAILED: ${e.message}`);
  }
  await page.close();
}
await browser.close();
process.exit(hadError ? 1 : 0);
