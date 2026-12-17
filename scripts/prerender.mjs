import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import React from 'react'
import { renderToString } from 'react-dom/server'
import { build } from 'vite'
import react from '@vitejs/plugin-react'

// Compile an ephemeral server entry for static HTML, with no runtime server.
// Keeping it under node_modules lets its external React imports resolve normally.
await mkdir('node_modules/.cache', { recursive: true })
const temporary = await mkdtemp('node_modules/.cache/portfolio-prerender-')
try {
  await build({
    configFile: false,
    publicDir: false,
    plugins: [react()],
    build: {
      ssr: 'src/App.tsx',
      outDir: temporary,
      rollupOptions: { output: { entryFileNames: 'App.mjs' } },
    },
  })
  const { default: App } = await import(
    pathToFileURL(resolve(temporary, 'App.mjs')).href
  )
  const html = await readFile('dist/index.html', 'utf8')
  await writeFile(
    'dist/index.html',
    html.replace(
      '<div id="root"></div>',
      `<div id="root">${renderToString(React.createElement(App))}</div>`,
    ),
  )
  console.log('Prerendered portfolio content into static HTML.')
} finally {
  await rm(temporary, { recursive: true, force: true })
}
