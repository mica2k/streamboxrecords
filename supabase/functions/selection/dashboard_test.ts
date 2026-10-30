import { readDashboard } from './dashboard.ts'

Deno.test('dashboard reads four live result tabs without writing', async () => {
  const data = await readDashboard().catch(() => { throw new Error('Dashboard read failed; upstream details withheld') })
  for (const tab of ['res_artistes', 'res_genres', 'res_investisseurs', 'res_votes'] as const) {
    if (!Array.isArray(data[tab])) throw new Error(`Missing result tab: ${tab}`)
    console.log(`${tab}: ${data[tab].length} rows`)
  }
})