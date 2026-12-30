import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

const base = process.env.BASE_URL ?? 'http://127.0.0.1:5173'
const out = '/opt/cursor/artifacts'
mkdirSync(out, { recursive: true })

const browser = await chromium.launch({ headless: true })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const failures = []

async function check(name, fn) {
  try {
    await fn()
    console.log('ok', name)
  } catch (err) {
    failures.push(`${name}: ${err.message}`)
    console.error('fail', name, err.message)
  }
}

await check('home', async () => {
  await page.goto(base, { waitUntil: 'networkidle' })
  await page.getByRole('heading', { name: 'Learn to read the machine.' }).waitFor()
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
  if (bg !== 'rgb(7, 9, 13)') throw new Error(`unexpected body background ${bg}`)
  await page.screenshot({ path: `${out}/home.png`, fullPage: false })
})

await check('roadmap', async () => {
  await page.goto(`${base}/roadmap`, { waitUntil: 'networkidle' })
  await page.getByRole('heading', { name: 'Learning roadmap' }).waitFor()
  const lessons = await page.locator('a[href*="/learn/"]').count()
  if (lessons < 40) throw new Error(`expected 40+ lessons, got ${lessons}`)
  await page.screenshot({ path: `${out}/roadmap.png` })
})

await check('lesson-and-quiz', async () => {
  await page.goto(`${base}/learn/what-is-re`, { waitUntil: 'networkidle' })
  await page.getByRole('heading', { level: 1 }).waitFor()
  const fieldsets = page.locator('fieldset')
  const count = await fieldsets.count()
  for (let i = 0; i < count; i++) {
    await fieldsets.nth(i).locator('input[type="radio"]').first().check()
  }
  await page.getByRole('button', { name: 'Submit quiz' }).click()
  await page.getByRole('button', { name: 'Mark lesson complete' }).click()
  await page.screenshot({ path: `${out}/lesson.png` })
})

await check('search', async () => {
  await page.goto(base, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: /Search/ }).click()
  await page.getByPlaceholder('Search lessons, labs, glossary…').fill('Ghidra')
  await page.getByText('Ghidra', { exact: false }).first().waitFor()
  await page.keyboard.press('Escape')
  await page.getByPlaceholder('Search lessons, labs, glossary…').waitFor({ state: 'hidden' })
})

await check('x86-stepper', async () => {
  await page.goto(`${base}/labs/x86-stepper`, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Run' }).click()
  const body = await page.locator('body').innerText()
  if (!body.includes('0x000000000000000f')) {
    throw new Error('x86 stepper did not leave rax = 15')
  }
  await page.getByText('Lab complete').waitFor()
  await page.screenshot({ path: `${out}/x86_stepper.png` })
})

await check('stack-lab', async () => {
  await page.goto(`${base}/labs/stack`, { waitUntil: 'networkidle' })
  await page.getByText('add_one').first().waitFor()
  await page.getByRole('button', { name: 'Run' }).click()
  await page.getByText('Lab complete').waitFor()
  await page.screenshot({ path: `${out}/stack.png` })
})

await check('arm-stepper', async () => {
  await page.goto(`${base}/labs/arm-stepper`, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Run' }).click()
  await page.getByText('Lab complete').waitFor()
  await page.screenshot({ path: `${out}/arm_stepper.png` })
})

await check('pe-parser', async () => {
  await page.goto(`${base}/labs/pe-parser`, { waitUntil: 'networkidle' })
  await page.getByText('e_magic').waitFor()
  await page.screenshot({ path: `${out}/pe_parser.png` })
})

await check('elf-parser', async () => {
  await page.goto(`${base}/labs/elf-parser`, { waitUntil: 'networkidle' })
  await page.getByText('EI_MAG').waitFor()
})

await check('crackme', async () => {
  await page.goto(`${base}/labs/crackme-maze`, { waitUntil: 'networkidle' })
  await page.getByPlaceholder('Password, serial, patch, or flag').fill('nope')
  await page.getByRole('button', { name: 'Submit' }).click()
  await page.getByText('Not yet.').waitFor()
  await page.getByPlaceholder('Password, serial, patch, or flag').fill('RE7!')
  await page.getByRole('button', { name: 'Submit' }).click()
  await page.getByText('Accepted. Flag: REFORGE{finite_state_unlock}').waitFor()
  await page.screenshot({ path: `${out}/crackme.png` })
})

await check('hex-lab', async () => {
  await page.goto(`${base}/labs/hex`, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Write byte' }).click()
  await page.getByPlaceholder('offset').fill('0x200')
  await page.getByText('Lab complete').waitFor()
})

await check('yara-lab', async () => {
  await page.goto(`${base}/labs/yara`, { waitUntil: 'networkidle' })
  await page.locator('textarea').fill(`rule reforge_teaching {
  strings:
    $flag = "REFORGE{pe_headers_are_maps}"
  condition:
    $flag
}`)
  await page.getByText('Lab complete').waitFor()
})

await check('progress', async () => {
  await page.goto(`${base}/progress`, { waitUntil: 'networkidle' })
  await page.getByRole('heading', { name: 'Your progress' }).waitFor()
  await page.screenshot({ path: `${out}/progress.png` })
})

await check('mobile-home', async () => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(base, { waitUntil: 'networkidle' })
  await page.getByRole('heading', { name: 'Learn to read the machine.' }).waitFor()
  await page.screenshot({ path: `${out}/home_mobile.png` })
})

await check('pages-deep-link', async () => {
  if (!base.includes('reverse-engineering-academy')) return
  const response = await page.goto(`${base}/learn/pe-format`, { waitUntil: 'networkidle' })
  if (!response) throw new Error('no response for deep link')
  await page.getByRole('heading', { name: 'The PE File Format' }).waitFor()
})

await browser.close()
if (failures.length) {
  console.error(failures.join('\n'))
  process.exit(1)
}
console.log('all checks passed')
