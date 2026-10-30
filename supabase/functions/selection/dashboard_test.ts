import { readDashboard } from './dashboard.ts'

Deno.test('dashboard reads four live result tabs without writing', async () => {
  const data = await readDashboard().catch(() => { throw new Error('Dashboard read failed; upstream details withheld') })
  for (const tab of ['res_artistes', 'res_genres', 'res_investisseurs', 'res_votes'] as const) {
    if (!Array.isArray(data[tab])) throw new Error(`Missing result tab: ${tab}`)
    console.log(`${tab}: ${data[tab].length} rows`)
  }
  if (data.res_swipes !== undefined && !Array.isArray(data.res_swipes)) throw new Error('Invalid swipe result tab')
  console.log(`res_swipes: ${data.res_swipes?.length ?? 0} rows`)
})

Deno.test('dashboard caches for five minutes and force refresh bypasses cache', async () => {
  const originalFetch = globalThis.fetch
  const originalNow = Date.now
  let calls = 0
  let time = originalNow() + 6 * 60 * 1000
  Date.now = () => time
  globalThis.fetch = async () => {
    calls++
    return new Response(JSON.stringify({ res_artistes: [], res_genres: [], res_investisseurs: [], res_votes: [], res_swipes: [], updatedAt: '2026-10-30T12:00:00Z' }), { status: 200 })
  }
  try {
    await readDashboard(true)
    time += 5 * 60 * 1000 - 1
    await readDashboard()
    if (Number(calls) !== 1) throw new Error('Cache expired before five minutes')
    time += 1
    await readDashboard()
    if (Number(calls) !== 2) throw new Error('Cache did not expire at five minutes')
    await readDashboard(true)
    if (Number(calls) !== 3) throw new Error('Forced refresh did not reload')
  } finally { globalThis.fetch = originalFetch; Date.now = originalNow }
})