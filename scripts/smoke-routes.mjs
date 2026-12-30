import { chromium } from 'playwright'

const base = process.env.BASE_URL ?? 'http://127.0.0.1:5173'
const browser = await chromium.launch({ headless: true })
const page = await browser.newPage()
const errors = []
page.on('pageerror', (err) => errors.push(err.message))

await page.goto(`${base}/roadmap`, { waitUntil: 'networkidle' })
const lessonHrefs = await page.locator('a[href^="/learn/"]').evaluateAll((els) => els.map((el) => el.getAttribute('href')))
await page.goto(`${base}/labs`, { waitUntil: 'networkidle' })
const labHrefs = await page.locator('a[href^="/labs/"]').evaluateAll((els) => els.map((el) => el.getAttribute('href')))

for (const href of [...lessonHrefs, ...labHrefs, '/glossary', '/cheatsheets', '/resources', '/progress']) {
  await page.goto(`${base}${href}`, { waitUntil: 'networkidle' })
  const heading = await page.locator('h1').first().innerText()
  if (!heading) errors.push(`no heading on ${href}`)
  const text = await page.locator('body').innerText()
  if (/lorem ipsum|Loading curriculum|Placeholder while full curriculum/i.test(text)) errors.push(`stub content on ${href}`)
}

await browser.close()
if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log(`smoked ${lessonHrefs.length} lessons and ${labHrefs.length} labs`)
