import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  return (
    await Promise.all(
      entries.map((entry) =>
        entry.isDirectory()
          ? walk(`${directory}/${entry.name}`)
          : `${directory}/${entry.name}`,
      ),
    )
  ).flat()
}
const files = await walk('dist')
// The current résumé is the only PDF allowed in the deploy.
assert.deepEqual(
  files.filter((file) => /\.pdf$/i.test(file)),
  ['dist/Praneel_Magapu_Resume.pdf'],
  'Only the current résumé PDF may be published; no source CV or legacy resume.',
)
const html = await readFile('dist/index.html', 'utf8')
assert(html.includes('Praneel Magapu'))
assert(
  html.includes('Fine-tuned TerraMind'),
  'Professional content must be prerendered.',
)
assert.equal(
  (html.match(/<h1\b/g) || []).length,
  2,
  'One screen heading and one print-only résumé heading.',
)
for (const asset of [
  'CNAME',
  'favicon.svg',
  'og.png',
  'robots.txt',
  'sitemap.xml',
  'fonts/geist-latin.woff2',
  'fonts/geist-mono-latin.woff2',
]) {
  assert(files.includes(`dist/${asset}`), `Missing deployment asset: ${asset}`)
}
for (const file of [
  'public/Praneel_Magapu_CV(1).pdf',
  'public/Praneel_Magapu_CV_Grad.pdf',
]) {
  execFileSync('git', ['check-ignore', '--quiet', file])
  assert.equal(
    execFileSync('git', ['ls-files', '--', file], { encoding: 'utf8' }).trim(),
    '',
    `${file} must never be tracked`,
  )
}
console.log(
  'Build verified: prerendered content, deployment assets, and private CV exclusion.',
)
