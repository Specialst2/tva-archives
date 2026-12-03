import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve, dirname } from 'node:path'
import { loadEnv } from 'vite'

const root = resolve(import.meta.dirname, '..')
const dist = resolve(root, 'dist')
const env = loadEnv('production', root, '')
const siteValue = env.VITE_SITE_URL || env.CF_PAGES_URL
const siteUrl = siteValue ? new URL(siteValue) : null
if (siteUrl && (!['https:', 'http:'].includes(siteUrl.protocol)
  || siteUrl.search || siteUrl.hash || siteUrl.username || siteUrl.password)) {
  throw new Error('VITE_SITE_URL must be a public site URL without credentials, a query, or a fragment.')
}
const site = siteUrl ? siteUrl.origin + siteUrl.pathname.replace(/\/+$/, '') : ''
const directoryRoutes = env.VITE_DIRECTORY_ROUTES === '1'
const isPagesPreview = env.CF_PAGES === '1' && !env.VITE_SITE_URL
const html = await readFile(resolve(dist, 'index.html'), 'utf8')
const defaultDescription = 'Explore the Sacred Timeline, character variants, and alternate realities in an unofficial, source-linked MCU archive.'

const pages = [
  { path: '/', name: 'For All Time. Always.', description: defaultDescription },
  { path: '/timeline', name: 'Sacred Timeline', description: 'Explore the MCU timeline, move through the years, and follow branched realities into their source records.' },
  { path: '/events', name: 'Event Archives', description: 'Browse the MCU events tracked by TVA Archives, with chronology, connected records, and primary sources.' },
  { path: '/variants', name: 'Variant Database', description: 'Browse source-linked MCU character dossiers and follow variants across realities.' },
  { path: '/universes', name: 'Universe Registry', description: 'Explore the main MCU reality, alternate timelines, and locations outside conventional time.' },
  { path: '/settings', name: 'System Settings', description: 'Configure the local TVA Archives terminal.', noindex: true },
  { path: '/emblems', name: 'Emblem Gallery', description: 'Inspect the character and team emblem illustrations used in TVA Archives.', noindex: true },
]

for (const [dataset, prefix] of [['events', 'events'], ['characters', 'variants'], ['universes', 'universes']]) {
  const entries = JSON.parse(await readFile(resolve(root, 'src/data', `${dataset}.json`), 'utf8'))
  for (const entry of entries) {
    const name = entry.title ?? entry.name
    const description = entry.spoiler ? `View the source-linked TVA Archives record for ${name}. Contains MCU spoilers.` : entry.summary
    pages.push({ path: `/${prefix}/${entry.id}`, name, description })
  }
}

function escape(value) {
  const entity = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
  return value.replace(/[&<>"']/g, (symbol) => entity[symbol])
}

function publicPath(path) {
  return directoryRoutes && path !== '/' ? `${path}/` : path
}

function outputFile(path) {
  if (path === '/') return 'index.html'
  return directoryRoutes ? `${path.slice(1)}/index.html` : `${path.slice(1)}.html`
}

async function render(page, file) {
  const title = escape(`${page.name} | TVA Archives`)
  const description = escape(page.description)
  const address = escape(`${site}${publicPath(page.path)}`)
  const additions = [
    `<meta property="og:image" content="${escape(`${site}/assets/field-guide-social.jpg`)}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta property="og:image:alt" content="TVA Archives comic cover with a fractured hourglass and the words For All Time. Always." />',
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${escape(`${site}/assets/field-guide-social.jpg`)}" />`,
  ]
  if (site && !page.noindex && !isPagesPreview) additions.push(
    `<link rel="canonical" href="${address}" />`,
    `<meta property="og:url" content="${address}" />`,
  )
  if (page.noindex || isPagesPreview) additions.push('<meta name="robots" content="noindex" />')
  const pageHtml = html
    .replace(/<title>[^<]*<\/title>/, () => `<title>${title}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?\s*>/, () => `<meta name="description" content="${description}" />`)
    .replace(/<meta property="og:title" content="[^"]*"\s*\/?\s*>/, () => `<meta property="og:title" content="${title}" />`)
    .replace(/<meta property="og:description" content="[^"]*"\s*\/?\s*>/, () => `<meta property="og:description" content="${description}" />`)
    .replace('</head>', () => `  ${additions.join('\n    ')}\n  </head>`)
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, pageHtml)
}

await Promise.all(pages.map((page) => render(page,
  resolve(dist, outputFile(page.path)))))
await render({ path: '/404', name: 'Record not found', description: 'No archive record matched this address.', noindex: true }, resolve(dist, '404.html'))

if (site && !isPagesPreview) {
  const urls = pages.filter((page) => !page.noindex)
    .map((page) => `  <url><loc>${escape(`${site}${publicPath(page.path)}`)}</loc></url>`)
  await writeFile(resolve(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`)
}

const robots = isPagesPreview ? 'User-agent: *\nDisallow: /\n' : 'User-agent: *\nAllow: /\n'
await writeFile(resolve(dist, 'robots.txt'),
  `${robots}${site && !isPagesPreview ? `Sitemap: ${site}/sitemap.xml\n` : ''}`)
console.log(`Prepared ${pages.length} static pages${site && !isPagesPreview ? ' and a sitemap' : ''}.`)

const fontNotices = resolve(dist, 'font-licenses')
await mkdir(fontNotices, { recursive: true })
for (const [pkg, name] of [
  ['@fontsource/barlow-condensed', 'barlow-condensed'],
  ['@fontsource-variable/inter', 'inter'],
  ['@fontsource/ibm-plex-mono', 'ibm-plex-mono'],
]) {
  await copyFile(resolve(root, 'node_modules', pkg, 'LICENSE'), resolve(fontNotices, `${name}.txt`))
}
