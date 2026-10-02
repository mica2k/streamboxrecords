import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { createClient } from 'npm:@supabase/supabase-js@2'

const CSV_URL =
  'https://docs.google.com/spreadsheets/d/1uTCKfoB-AsF4tK4C27fMBwjeSa-EratBvV8v6156RMg/export?format=csv'

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

function parseCsv(text: string): string[][] {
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

async function loadRows() {
  const res = await fetch(CSV_URL)
  const text = await res.text()
  if (!res.ok || text.trim().startsWith('<')) throw new Error('sheet_unavailable')
  const [head, ...data] = parseCsv(text)
  const keys = head.map((h) => h.trim().toLowerCase())
  return data.map((d) => Object.fromEntries(keys.map((k, i) => [k, (d[i] || '').trim()]))) as Record<string, string>[]
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false
  let r = 0
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return r === 0
}

const b64url = (buf: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

// Signed token: investor id + HMAC(id:cle). Changing the investor's cle revokes it.
async function sign(id: string, cle: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')! + ':sbr-token'),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return `${id}.${b64url(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${id}:${cle}`)))}`
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405)

  let body: any
  try { body = await req.json() } catch { return json({ error: 'invalid_json' }, 400) }
  const action = body?.action
  const k = typeof body?.k === 'string' ? body.k.trim().slice(0, 128) : ''
  const t = typeof body?.t === 'string' ? body.t.trim().slice(0, 200) : ''
  const code = typeof body?.code === 'string' ? body.code.slice(0, 200) : ''
  const name = typeof body?.name === 'string' ? body.name.trim().replace(/\s+/g, ' ') : ''

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

  if (action === 'admin') {
    const adminCode = typeof body?.adminCode === 'string' ? body.adminCode.slice(0, 200) : ''
    const expected = Deno.env.get('ADMIN_CODE') || ''
    if (!expected || !safeEqual(adminCode, expected)) return json({ error: 'unauthorized' }, 401)
    const [{ data: investors }, { data: votes }] = await Promise.all([
      admin.from('investors').select('id, nom, email, cle, last_seen, visits, created_at').order('nom'),
      admin.from('votes').select('semaine, artist_id, artiste, investisseur, investor_id, voted_at').order('voted_at', { ascending: false }).limit(5000),
    ])
    let current = ''
    try { current = (await loadRows()).find((r) => r.semaine)?.semaine || '' } catch { /* sheet private */ }
    return json({ investors: investors || [], votes: votes || [], current })
  }

  // Authorization: personal key, or shared code
  let investor: { id: string | null; nom: string; email?: string | null } | null = null
  let mode: 'key' | 'code' | null = null
  let token: string | null = null
  let found: { id: string; nom: string; email: string | null; cle: string; visits: number | null } | null = null
  if (k) {
    const { data } = await admin.from('investors').select('id, nom, email, cle, visits').eq('cle', k).maybeSingle()
    found = data
    if (data) token = await sign(data.id, data.cle)
  } else if (t && /^[0-9a-f-]{36}\./.test(t)) {
    const { data } = await admin.from('investors').select('id, nom, email, cle, visits').eq('id', t.slice(0, 36)).maybeSingle()
    if (data && safeEqual(t, await sign(data.id, data.cle))) found = data
  }
  if (found) {
    investor = { id: found.id, nom: found.nom, email: found.email }; mode = 'key'
    if (action === 'load') {
      await admin.from('investors').update({ last_seen: new Date().toISOString(), visits: (found.visits || 0) + 1 }).eq('id', found.id)
    }
  }
  if (k || t) {
    // personal access only
  } else if (code) {
    const expected = Deno.env.get('SELECTION_CODE') || ''
    if (expected && safeEqual(code, expected)) mode = 'code'
  }
  if (!mode) return json({ error: 'unauthorized' }, 401)

  if (action === 'load') {
    try {
      const rows = await loadRows()
      const semaine = rows.find((r) => r.semaine)?.semaine || ''
      let voted: string[] = []
      const voter = investor?.nom || (name.length >= 2 ? name : '')
      if (voter && semaine) {
        const { data } = await admin.from('votes').select('artist_id').eq('semaine', semaine).ilike('investisseur', voter.replace(/[%_\\]/g, '\\$&'))
        voted = (data || []).map((v) => v.artist_id)
      }
      let winner: { semaine: string; artiste: string; votes: number } | null = null
      const m = semaine.match(/^(.*?)(\d+)$/)
      if (m && Number(m[2]) > 1) {
        const prev = m[1] + String(Number(m[2]) - 1).padStart(m[2].length, '0')
        const { data: pv } = await admin.from('votes').select('artist_id, artiste').eq('semaine', prev)
        const counts = new Map<string, { artiste: string; n: number }>()
        for (const v of pv || []) {
          const c = counts.get(v.artist_id) || { artiste: v.artiste || v.artist_id, n: 0 }
          c.n++; counts.set(v.artist_id, c)
        }
        let best: { artiste: string; n: number } | null = null
        for (const c of counts.values()) if (!best || c.n > best.n) best = c
        if (best) winner = { semaine: prev, artiste: best.artiste, votes: best.n }
      }
      return json({ investor: investor?.nom || null, token, rows, voted, winner })
    } catch {
      return json({ error: 'sheet_unavailable', investor: investor?.nom || null, token }, 502)
    }
  }

  if (action === 'vote') {
    const voter = investor?.nom || name
    if (voter.length < 2 || voter.length > 120) return json({ error: 'name_required' }, 400)
    const artistId = typeof body?.id === 'string' ? body.id.trim() : ''
    if (!artistId) return json({ error: 'invalid_artist' }, 400)

    let rows: Record<string, string>[]
    try { rows = await loadRows() } catch { return json({ error: 'sheet_unavailable' }, 502) }
    const row = rows.find((r) => r.id === artistId && (r.type || '').toLowerCase() === 'selection')
    if (!row) return json({ error: 'invalid_artist' }, 400)

    const { error } = await admin.from('votes').insert({
      semaine: row.semaine, artist_id: row.id, artiste: row.artiste, investisseur: voter, investor_id: investor?.id ?? null,
    })
    if (error && error.code !== '23505') {
      console.error('vote insert failed', error)
      return json({ error: 'vote_failed' }, 500)
    }
    if (!error) {
      const { error: mailErr } = await admin.functions.invoke('send-transactional-email', {
        body: {
          templateName: 'vote-notification',
          idempotencyKey: `vote-${row.semaine}-${row.id}-${voter.toLowerCase()}`,
          templateData: { semaine: row.semaine, id: row.id, investisseur: voter },
        },
      })
      if (mailErr) console.error('vote email failed', mailErr)

      const sheetUrl = Deno.env.get('VOTES_SHEET_URL')
      if (sheetUrl) {
        try {
          const sheetRes = await fetch(sheetUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            redirect: 'follow',
            body: JSON.stringify({
              secret: 'sbrVote-7Qm2x9',
              semaine: row.semaine,
              id: row.id,
              artiste: row.artiste,
              investisseur: voter,
              email: investor?.email ?? null,
            }),
          })
          if (!sheetRes.ok) console.error('vote sheet webhook failed', sheetRes.status, await sheetRes.text())
        } catch (e) {
          console.error('vote sheet webhook error', e)
        }
      }
    }
    return json({ ok: true, already: !!error })
  }

  return json({ error: 'invalid_action' }, 400)
})
