const SHEET_SECRET = 'sbrVote-7Qm2x9'
const COLS = [
  'semaine', 'rang', 'type', 'id', 'artiste', 'genre', 'ville', 'score', 'angle',
  'lien_ecoute', 'embed_url', 'spotify', 'apple_music', 'instagram', 'youtube', 'tiktok',
  'auditeurs_spotify', 'abonnes_instagram', 'dernier_titre', 'style', 'statut',
  'faits_marquants', 'detecte_via', 'sbr_aide', 'image', 'photo', 'video',
]

const thumbnailMemory = new Map<string, string>()

function youtubeThumbnail(...urls: string[]) {
  for (const url of urls) {
    const id = url.match(/(?:youtube\.com\/(?:embed\/|watch\?(?:.*&)?v=|shorts\/)|youtu\.be\/)([\w-]{11})/)?.[1]
    if (id) return `https://img.youtube.com/vi/${id}/hqdefault.jpg`
  }
  return ''
}

async function resolveThumbnail(row: Record<string, string>) {
  const spotify = row.spotify?.trim() || ''
  if (spotify) {
    const cached = thumbnailMemory.get(spotify)
    if (cached !== undefined) return cached || youtubeThumbnail(row.youtube, row.embed_url, row.lien_ecoute)
    try {
      const res = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(spotify)}`, {
        redirect: 'follow', signal: AbortSignal.timeout(5000),
      })
      const data = res.ok ? await res.json() : null
      const thumbnail = typeof data?.thumbnail_url === 'string' && /^https:\/\//.test(data.thumbnail_url) ? data.thumbnail_url : ''
      thumbnailMemory.set(spotify, thumbnail)
      if (thumbnail) return thumbnail
    } catch (error) {
      console.error('spotify oembed thumbnail failed', { artiste: row.artiste, error: String(error) })
      thumbnailMemory.set(spotify, '')
    }
  }
  return youtubeThumbnail(row.youtube, row.embed_url, row.lien_ecoute)
}

export function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = [], field = '', q = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (q) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++ }
      else if (c === '"') q = false
      else field += c
    } else if (c === '"') q = true
    else if (c === ',') { row.push(field); field = '' }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++
      row.push(field); rows.push(row); row = []; field = ''
    } else field += c
  }
  if (field || row.length) { row.push(field); rows.push(row) }
  return rows.filter((r) => r.some((v) => v.trim()))
}

async function fetchSheet(): Promise<Record<string, string>[]> {
  const sheetUrl = Deno.env.get('VOTES_SHEET_URL')
  if (!sheetUrl) throw new Error('no_sheet_url')
  const url = `${sheetUrl}${sheetUrl.includes('?') ? '&' : '?'}secret=${SHEET_SECRET}`
  let lastErr: unknown
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(15000) })
      const text = await res.text()
      const t = text.trim()
      if (!res.ok || t.startsWith('<') || t.startsWith('{') || !t.includes(',')) {
        console.error('sheet: not a CSV', { attempt, status: res.status, body: t.slice(0, 200) })
        throw new Error('not_csv')
      }
      const parsed = parseCsv(text)
      const head = parsed[0]
      if (!head) throw new Error('empty')
      // Ignore exactly the header row. Strip a possible UTF-8 BOM so the first
      // data row keeps its `semaine` value instead of being silently discarded.
      const data = parsed.slice(1)
      const keys = head.map((h, index) => (index === 0 ? h.replace(/^\uFEFF/, '') : h).trim().toLowerCase())
      const rows = data.map((d) => Object.fromEntries(COLS.map((k) => [k, (d[keys.indexOf(k)] || '').trim()])))
      const num = (s: string) => { const m = s.match(/(\d+)\s*$/); return m ? Number(m[1]) : -1 }
      const sems = [...new Set(rows.map((r) => r.semaine).filter(Boolean))]
      if (!sems.length) throw new Error('empty')
      let latest = sems[0]
      for (const s of sems) if (num(s) > num(latest) || (num(s) === num(latest) && s > latest)) latest = s
      return rows.filter((r) => r.semaine === latest)
    } catch (e) {
      lastErr = e
      console.error('sheet fetch failed', { attempt, error: String(e) })
      if (attempt < 3) await new Promise((r) => setTimeout(r, 2000))
    }
  }
  throw lastErr
}

/** Fetch the sheet and replace the selection table. Keeps old data on failure. */
export async function refreshSelection(admin: any): Promise<{ ok: boolean; count?: number; error?: string }> {
  try {
    const rows = await fetchSheet()
    const thumbnails = await Promise.all(rows.map(resolveThumbnail))
    rows.forEach((row, index) => { row.thumbnail_url = thumbnails[index] || '' })
    // Preserve the currently cached artists before replacing the live week.
    // Results can then keep their names and covers after the Sheet advances.
    const { data: current, error: currentError } = await admin.from('selection')
      .select('semaine, id, rang, type, artiste, genre, ville, thumbnail_url, image, photo, video')
    if (currentError) console.error('selection history read failed', currentError)
    else if (current?.length) {
      const archived = current.filter((row: Record<string, string>) => row.semaine && row.id).map((row: Record<string, string>) => ({
        semaine: row.semaine, artist_id: row.id, rang: row.rang, type: row.type,
        artiste: row.artiste, genre: row.genre, ville: row.ville, thumbnail_url: row.thumbnail_url,
        image: row.image, photo: row.photo, video: row.video,
      }))
      const { error: historyError } = await admin.from('selection_history').upsert(archived, { onConflict: 'semaine,artist_id' })
      if (historyError) console.error('selection history archive failed', historyError)
    }
    const { error } = await admin.rpc('replace_selection', { _rows: rows })
    if (error) { console.error('replace_selection failed', error); return { ok: false, error: 'db' } }
    return { ok: true, count: rows.length }
  } catch (e) {
    return { ok: false, error: String(e) }
  }
}
