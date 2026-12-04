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
const defaultDescription = 'Plan your next Marvel watch, prepare for Avengers: Doomsday, and explore how the MCU and other Marvel film franchises connect.'
const companionJson = async (name) => JSON.parse(await readFile(resolve(root, 'src/companion/catalog', `${name}.json`), 'utf8'))
const [productions, destinations, franchises, connections, doomsdayCatalog, screenings] = await Promise.all([
  companionJson('productions'), companionJson('destinations'), companionJson('franchises'), companionJson('connections'),
  readFile(resolve(root, 'src/doomsday/catalog.json'), 'utf8').then(JSON.parse),
  readFile(resolve(root, 'src/doomsday/screenings.json'), 'utf8').then(JSON.parse),
])
const productionById = new Map(productions.map((production) => [production.id, production]))
const franchiseById = new Map(franchises.map((franchise) => [franchise.id, franchise]))

const pages = [
  { path: '/', name: 'For All Time. Always.', description: defaultDescription, content: homeContent() },
  { path: '/doomsday', name: 'Road to Doomsday', description: 'Count down to Avengers: Doomsday, choose a watchlist, and build a viewing schedule before your screening.', content: doomsdayContent() },
  { path: '/watch', name: 'Marvel Watch Companion', description: 'Plan a Marvel watchlist, budget your time, and track viewing progress saved on this device.', content: watchIndex() },
  { path: '/multiverse', name: 'Marvel Multiverse Explained', description: 'Explore how the MCU, X-Men, Deadpool, Fantastic Four, and Spider-Man films connect, with viewing orders and crossover guides.', content: multiverseIndex() },
  { path: '/timeline', name: 'Sacred Timeline', description: 'Explore the MCU timeline, move through the years, and follow branched realities into their source records.' },
  { path: '/events', name: 'Event Archives', description: 'Browse the MCU events tracked by TVA Archives, with chronology, connected records, and primary sources.' },
  { path: '/variants', name: 'Variant Database', description: 'Browse source-linked MCU character dossiers and follow variants across realities.' },
  { path: '/universes', name: 'Universe Registry', description: 'Explore the main MCU reality, alternate timelines, and locations outside conventional time.' },
  { path: '/settings', name: 'System Settings', description: 'Configure the local TVA Archives terminal.', noindex: true },
  { path: '/emblems', name: 'Emblem Gallery', description: 'Inspect the character and team emblem illustrations used in TVA Archives.', noindex: true },
]

for (const destination of destinations) {
  pages.push({ path: `/watch/${destination.id}`, name: destination.pageTitle, description: destination.summary, content: destinationContent(destination) })
}

for (const franchise of franchises) {
  pages.push({ path: `/multiverse/${franchise.id}`, name: franchise.pageTitle, description: franchise.summary, content: franchiseContent(franchise) })
}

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
  return (directoryRoutes || path === '/doomsday') && path !== '/' ? `${path}/` : path
}

function link(path, label, fragment = '') {
  return `<a href="${escape(`${siteUrl?.pathname.replace(/\/+$/, '') ?? ''}${publicPath(path)}${fragment}`)}">${escape(label)}</a>`
}

function sourceLink(source) {
  return `<a href="${escape(source.url)}">${escape(source.title)}</a>`
}

function list(tags, ordered = false) {
  const tag = ordered ? 'ol' : 'ul'
  return `<${tag}>${tags.map((entry) => `<li>${entry}</li>`).join('')}</${tag}>`
}

function watchIndex() {
  return `<h2>Choose a viewing destination</h2>${list(destinations.map(({ id, name, summary }) => `${link(`/watch/${id}`, name)}. ${escape(summary)}`))}
    <p>Each guide offers Essential, Recommended, and Completionist paths. Open the interactive guide to set a time budget and track what you’ve watched.</p>
    <p>${link('/doomsday', 'Open the full Doomsday watchlist', '#watchlists')}.</p>
    <p>${link('/multiverse', 'Explore the franchise and crossover guides')}.</p>`
}

function multiverseIndex() {
  return `<h2>Franchises, realities, and timelines</h2>${list(franchises.map(({ id, pageTitle, summary }) => `${link(`/multiverse/${id}`, pageTitle)}. ${escape(summary)}`))}
    <p>${link('/watch', 'Find out what to watch before an upcoming Marvel film')}.</p>`
}

function homeContent() {
  return `${list([link('/watch', 'Plan your next Marvel adventure'), link('/multiverse', 'Explore the multiverse')])}
    <h2>${link('/doomsday', 'Road to Doomsday')}</h2><p>Choose a watchlist and plan what to watch before Avengers: Doomsday.</p>
    <p>Explore the ${link('/timeline', 'Sacred Timeline')}, ${link('/variants', 'Variant Database')}, and ${link('/events', 'Event Archives')}.</p>`
}

function doomsdayContent() {
  const titles = new Map(doomsdayCatalog.productions.map((production) => [production.id, production]))
  const paths = [
    ['essentials', 'Doomsday Essentials', `Based on the ${sourceLink({ title: 'Disney+ editorial collection', url: doomsdayCatalog.officialSource })}.`],
    ['mcu', 'The MCU Journey', 'Fan-curated viewing path.'],
    ['beyond', 'Beyond the MCU', 'Fan-curated viewing path.'],
  ]
  return `<p>Default countdown date <time datetime="${escape(screenings.default.date)}">${escape(screenings.default.name)}</time>.</p>
    <p>U.S. theatrical release <time datetime="${escape(screenings.us.date)}">${escape(screenings.us.name)}</time>.</p>
    <section id="watchlists">${paths.map(([id, name, description]) => `<h2>${name}</h2><p>${description}</p>${list(doomsdayCatalog.watchlists[id].map((productionId) => {
      const production = titles.get(productionId)
      const runtime = production.runtimeMinutes === null ? 'Runtime unavailable' : `${production.runtimeMinutes} min${production.runtimeKind === 'estimate' ? ' estimated' : ''}`
      return `${escape(production.title)} (${production.year}) · ${runtime}`
    }), true)}`).join('')}</section>
    <p>${link('/', 'Return to TVA Archives')}.</p>`
}

function destinationContent(destination) {
  const tiers = ['essential', 'recommended', 'completionist']
  const checklists = tiers.map((tier) => {
    const titles = destination.recommendations.filter((item) => item.tier === tier)
    const label = `${tier[0].toUpperCase()}${tier.slice(1)}${tier === 'essential' ? ' path' : ' additions'}`
    return titles.length ? `<h3>${label}</h3>${list(titles.map((item) => {
      const production = productionById.get(item.productionId)
      return `<strong>${escape(production.title)}</strong> · ${production.runtimeMinutes} min${production.runtimeKind === 'estimate' ? ' estimated' : ''}. ${escape(item.reason)}${item.officialPrerequisite ? ` ${sourceLink(item.officialPrerequisite)}` : ''}`
    }), true)}` : ''
  }).join('')
  const fullWatchlist = destination.id === 'avengers-doomsday' ? `<p>${link('/doomsday', 'Open the full Doomsday watchlist', '#watchlists')}.</p>` : ''
  return `<p>Scheduled US release <time datetime="${escape(destination.releaseDate)}">${escape(destination.releaseDate)}</time>. ${sourceLink(destination.source)}.</p>
    ${fullWatchlist}
    <h2>What to watch first</h2><p>TVA Archives recommends these titles for context. Any official prerequisite links to its source.</p>
    ${checklists}<h2>Connected branches</h2>${list(destination.franchiseIds.map((id) => link(`/multiverse/${id}`, franchiseById.get(id).pageTitle)))}`
}

function franchiseContent(franchise) {
  const crossovers = connections.filter(({ from, to }) => from === franchise.id || to === franchise.id)
  return `<h2>Viewing order</h2><p>${escape(franchise.watchOrderNote)}</p>`
    + list(franchise.productionIds.map((id) => {
      const production = productionById.get(id)
      return `${escape(production.title)} (${escape(production.releaseDate.slice(0, 4))}) · ${production.runtimeMinutes} min${production.runtimeKind === 'estimate' ? ' estimated' : ''}`
    }), true)
    + (franchise.faq?.length ? `<h2>Common questions</h2>${franchise.faq.map(({ question, answer }) => `<h3>${escape(question)}</h3><p>${escape(answer)}</p>`).join('')}` : '')
    + (crossovers.length ? `<h2>Branch connections</h2>${list(crossovers.map(({ from, to, title, summary }) => {
      const other = franchiseById.get(from === franchise.id ? to : from)
      return `<strong>${escape(title)}</strong>. ${escape(summary)} ${link(`/multiverse/${other.id}`, other.name)}.`
    }))}` : '')
    + `<p>${sourceLink(franchise.source)}.</p><p>${link('/multiverse', 'Back to the Multiverse Guide')} · ${link('/watch', 'Open the Marvel Watch Companion')}</p>`
}

function outputFile(path) {
  if (path === '/') return 'index.html'
  return publicPath(path).endsWith('/') ? `${path.slice(1)}/index.html` : `${path.slice(1)}.html`
}

async function render(page, file) {
  const title = escape(`${page.name} | TVA Archives`)
  const description = escape(page.description)
  const address = escape(`${site}${publicPath(page.path)}`)
  const additions = page.path === '/doomsday' ? [] : [
    `<meta property="og:image" content="${escape(`${site}/assets/field-guide-social.jpg`)}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta property="og:image:alt" content="TVA Archives comic cover with a fractured hourglass and the words For All Time. Always." />',
    `<meta name="twitter:image" content="${escape(`${site}/assets/field-guide-social.jpg`)}" />`,
  ]
  additions.push(`<meta name="twitter:title" content="${title}" />`, `<meta name="twitter:description" content="${description}" />`)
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
    .replace('<div id="root"></div>', () => page.content ? `<div id="root"><main class="archive-workspace archive-static">
      <p>TVA Archives · Unofficial Marvel fan project</p><h1>${escape(page.name)}</h1><p>${description}</p>${page.content}
      </main></div>` : '<div id="root"></div>')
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
