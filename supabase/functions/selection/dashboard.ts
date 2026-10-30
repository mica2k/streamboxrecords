import { z } from 'npm:zod@3'

const cell = z.union([z.string(), z.number(), z.boolean(), z.null()])
const rows = z.array(z.record(cell))
const schema = z.object({
  res_artistes: rows, res_genres: rows, res_investisseurs: rows, res_votes: rows,
  res_swipes: rows.optional(), updatedAt: z.string().nullable().optional(),
})
const requiredHeaders: Record<string, string[]> = {
  res_artistes: ['selection', 'id', 'artiste', 'famille', 'score', 'votes', 'swipes_droite', 'swipes_gauche'],
  res_genres: ['famille', 'artistes_montres', 'votes', 'swipes_droite', 'swipes_gauche'],
  res_investisseurs: ['investisseur', 'votes', 'swipes', 'swipes_droite', 'taux_droite', 'derniere_activite'],
  res_votes: ['date', 'selection', 'id_artiste', 'artiste', 'investisseur'],
}

/** GET only: this endpoint never sends events or changes either Sheet or database. */
let cache: { data: z.infer<typeof schema> & { fetchedAt: string }; time: number } | null = null
let pending: Promise<z.infer<typeof schema> & { fetchedAt: string }> | null = null

export async function readDashboard(force = false) {
  if (!force && cache && Date.now() - cache.time < 5 * 60 * 1000) return cache.data
  if (pending) return pending
  pending = fetchDashboard().then(data => { cache = { data, time: Date.now() }; return data }).finally(() => { pending = null })
  return pending
}

async function fetchDashboard() {
  const endpoint = Deno.env.get('DASHBOARD_URL')
  const token = Deno.env.get('DASHBOARD_TOKEN')
  if (!endpoint || !token) throw new Error('dashboard_not_configured')
  const url = new URL(endpoint)
  if (url.protocol !== 'https:' || url.hostname !== 'script.google.com') throw new Error('dashboard_not_configured')
  url.searchParams.set('token', token)
  const response = await fetch(url, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(8000) })
  if (!response.ok) throw new Error('dashboard_unavailable')
  const parsed = schema.safeParse(await response.json())
  if (!parsed.success) throw new Error('dashboard_invalid_data')
  for (const [tab, headers] of Object.entries(requiredHeaders)) {
    const table = parsed.data[tab as 'res_artistes' | 'res_genres' | 'res_investisseurs' | 'res_votes']
    if (table.some((row) => headers.some((header) => !(header in row)))) throw new Error('dashboard_invalid_data')
  }
  if (parsed.data.res_swipes?.some(row => ['date', 'selection', 'investisseur', 'id_artiste', 'artiste', 'direction'].some(header => !(header in row)))) throw new Error('dashboard_invalid_data')
  return { ...parsed.data, fetchedAt: new Date().toISOString() }
}