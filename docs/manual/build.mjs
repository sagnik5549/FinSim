// Rebuild docs/IB-Mode-How-To-Play.pdf.
//
// index.html holds the source for the pages that changed since the original layout. Each
// <section data-replace="N"> is rendered and replaces page N (1-based) of the existing PDF;
// every other page is copied across unchanged. Running it again is safe: it always starts
// from the current PDF and copies only the pages it keeps, so the file does not grow.
//
//   cd docs/manual && npm install && node build.mjs
//
// Needs Microsoft Edge (or set BROWSER_CHANNEL=chrome) and network access for Google Fonts.
import { chromium } from 'playwright-core'
import { PDFDocument } from 'pdf-lib'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'

const here = path.dirname(fileURLToPath(import.meta.url))
const target = path.resolve(here, '..', 'IB-Mode-How-To-Play.pdf')
const previewOnly = process.argv.includes('--preview') // write the rendered pages only

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge', headless: true })
const page = await browser.newPage()
await page.goto(pathToFileURL(path.join(here, 'index.html')).href, { waitUntil: 'networkidle' })
await page.evaluate(() => document.fonts.ready)
const replaces = await page.$$eval('section.page', (els) => els.map((e) => Number(e.dataset.replace)))
const rendered = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } })
await browser.close()

const fresh = await PDFDocument.load(rendered)
if (fresh.getPageCount() !== replaces.length) {
  throw new Error(`index.html rendered ${fresh.getPageCount()} pages for ${replaces.length} sections; a section overflowed its page.`)
}
if (previewOnly) {
  await writeFile(path.join(here, 'preview.pdf'), rendered)
  console.log(`preview.pdf: ${replaces.length} pages (${replaces.join(', ')})`)
  process.exit(0)
}

const base = await PDFDocument.load(await readFile(target))
const out = await PDFDocument.create()
out.setTitle('IB Mode Field Manual')
out.setAuthor('Apex Capital · Investment Banker Mode')
out.setSubject('The player\'s guide to Investment Banker Mode')
out.setCreator('docs/manual/build.mjs')
// Copy from each source in a single call: copying page by page would duplicate the fonts and
// images the pages share.
const byPage = new Map(replaces.map((n, i) => [n, i]))
const kept = []
for (let n = 1; n <= base.getPageCount(); n++) if (!byPage.has(n)) kept.push(n - 1)
const keptPages = await out.copyPages(base, kept)
const freshPages = await out.copyPages(fresh, replaces.map((_, i) => i))
for (let n = 1, k = 0; n <= base.getPageCount(); n++) {
  out.addPage(byPage.has(n) ? freshPages[byPage.get(n)] : keptPages[k++])
}
const bytes = await out.save()
await writeFile(target, bytes)
console.log(`${path.relative(process.cwd(), target)}: ${out.getPageCount()} pages, replaced ${replaces.join(', ')} (${(bytes.length / 1024 / 1024).toFixed(1)} MB)`)
