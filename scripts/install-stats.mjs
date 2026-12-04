// Billwell install tracker — the honest "did anyone try the tool?" number.
//
// There is no app-side telemetry (Billwell is offline, local-only by design), so the
// best free proxy for installs is how many times the Windows installer was downloaded
// from GitHub Releases. This prints per-release, per-asset download counts and a total.
//
// Run:  node scripts/install-stats.mjs
// Weekly: jot down the total and compare — the delta is new installs that week.
// Pair it with Cloudflare visits (installs ÷ visits = your real conversion rate).

const REPO = 'zak-ship-it-57/billwell-site'
const API = `https://api.github.com/repos/${REPO}/releases?per_page=100`

const headers = { 'Accept': 'application/vnd.github+json', 'User-Agent': 'billwell-install-stats' }
// Use a token if present (higher rate limit), otherwise anonymous is fine for weekly checks.
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`

const res = await fetch(API, { headers })
if (!res.ok) {
  console.error(`GitHub API ${res.status} ${res.statusText}. ${res.status === 403 ? 'Rate-limited — set GITHUB_TOKEN or retry later.' : ''}`)
  process.exit(1)
}
const releases = await res.json()
if (!Array.isArray(releases) || releases.length === 0) {
  console.log('No releases found.')
  process.exit(0)
}

let grand = 0
console.log(`\n  Billwell installs (GitHub Releases · ${REPO})`)
console.log('  ' + '─'.repeat(52))
for (const rel of releases) {
  const assets = (rel.assets || []).filter((a) => /\.(exe|msi|zip|appx|dmg)$/i.test(a.name))
  if (assets.length === 0) continue
  const subtotal = assets.reduce((n, a) => n + (a.download_count || 0), 0)
  grand += subtotal
  console.log(`\n  ${rel.tag_name}${rel.name ? ' — ' + rel.name : ''}`)
  for (const a of assets) {
    console.log(`    ${String(a.download_count).padStart(6)}  ${a.name}`)
  }
}
console.log('\n  ' + '─'.repeat(52))
console.log(`  ${String(grand).padStart(6)}  TOTAL downloads (all installers)\n`)
