import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { createClient } from 'npm:@supabase/supabase-js@2'

const SHEET_SECRET = 'sbrVote-7Qm2x9'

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
  const sheetUrl = Deno.env.get('VOTES_SHEET_URL')
  if (!sheetUrl) throw new Error('sheet_unavailable')
  const url = `${sheetUrl}${sheetUrl.includes('?') ? '&' : '?'}secret=${SHEET_SECRET}`
  const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(8000) })
  const text = await res.text()
  const t = text.trim()
  if (!res.ok || t.startsWith('<') || t.startsWith('{') || t.startsWith('[') || !t.includes(',')) {
    console.error('sheet: not a CSV', { status: res.status, statusText: res.statusText, finalUrl: res.url.split('?')[0], body: t.slice(0, 200) })
    throw new Error('sheet_unavailable')
  }
  const [head, ...data] = parseCsv(text)
  const keys = head.map((h) => h.trim().toLowerCase())
  const rows = data.map((d) => Object.fromEntries(keys.map((k, i) => [k, (d[i] || '').trim()]))) as Record<string, string>[]

  // Keep only the most recent week. Semaine values like "S40": compare by numeric suffix.
  const semaines = [...new Set(rows.map((r) => (r.semaine || '').trim()).filter(Boolean))]
  if (!semaines.length) return []
  const num = (s: string) => { const m = s.match(/(\d+)\s*$/); return m ? Number(m[1]) : -1 }
  let latest = semaines[0]
  for (const s of semaines) {
    if (num(s) > num(latest) || (num(s) === num(latest) && s > latest)) latest = s
  }
  return rows.filter((r) => (r.semaine || '').trim() === latest)
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false
  let r = 0
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return r === 0
}

const b64url = (buf: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

const YEAR = 365 * 24 * 3600 * 1000
async function hmac(msg: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')! + ':sbr-session'),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return b64url(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(msg)))
}
// Session token: id.expiry.HMAC(id:expiry:cle). Rotating cle revokes all devices.
async function sign(id: string, cle: string) {
  const exp = Date.now() + YEAR
  return `${id}.${exp}.${await hmac(`${id}:${exp}:${cle}`)}`
}
async function hashPin(pin: string, saltB64?: string) {
  const salt = saltB64 ? Uint8Array.from(atob(saltB64), (c) => c.charCodeAt(0)) : crypto.getRandomValues(new Uint8Array(16))
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, key, 256)
  return `${btoa(String.fromCharCode(...salt))}:${btoa(String.fromCharCode(...new Uint8Array(bits)))}`
}
const verifyPin = async (pin: string, stored: string) => safeEqual(await hashPin(pin, stored.split(':')[0]), stored)
const newCle = () => b64url(crypto.getRandomValues(new Uint8Array(24)).buffer)
const isPin = (p: unknown): p is string => typeof p === 'string' && /^\d{4}$/.test(p)

type Inv = { id: string; nom: string; email: string | null; cle: string; visits: number | null; pin_hash: string | null; pin_attempts: number; pin_locked_until: string | null }
const COLS = 'id, nom, email, cle, visits, pin_hash, pin_attempts, pin_locked_until'

async function loadWinner(admin: any, semaine: string) {
  const m = semaine.match(/^(.*?)(\d+)$/)
  if (!m || Number(m[2]) <= 1) return null
  const prev = m[1] + String(Number(m[2]) - 1).padStart(m[2].length, '0')
  const { data: pv } = await admin.from('votes').select('artist_id, artiste').eq('semaine', prev)
  const counts = new Map<string, { artiste: string; n: number }>()
  for (const v of pv || []) {
    const c = counts.get(v.artist_id) || { artiste: v.artiste || v.artist_id, n: 0 }
    c.n++; counts.set(v.artist_id, c)
  }
  let best: { artiste: string; n: number } | null = null
  for (const c of counts.values()) if (!best || c.n > best.n) best = c
  return best ? { semaine: prev, artiste: best.artiste, votes: best.n } : null
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405)

  let body: any
  try { body = await req.json() } catch { return json({ error: 'invalid_json' }, 400) }
  const action = body?.action
  const t = typeof body?.t === 'string' ? body.t.trim().slice(0, 200) : ''
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

  if (action === 'names') {
    const { data } = await admin.from('investors').select('id, nom').order('nom')
    return json({ names: data || [] })
  }

  if (action === 'login') {
    const investorId = typeof body?.investorId === 'string' ? body.investorId : ''
    if (!/^[0-9a-f-]{36}$/.test(investorId) || !isPin(body?.pin)) return json({ error: 'invalid' }, 400)
    const { data: inv } = await admin.from('investors').select(COLS).eq('id', investorId).maybeSingle() as { data: Inv | null }
    if (!inv || !inv.pin_hash) return json({ error: 'wrong_pin' }, 403)
    if (inv.pin_locked_until && new Date(inv.pin_locked_until) > new Date()) return json({ error: 'locked' }, 429)
    if (!(await verifyPin(body.pin, inv.pin_hash))) {
      const attempts = (inv.pin_attempts || 0) + 1
      const lock = attempts >= 5
      await admin.from('investors').update(lock
        ? { pin_attempts: 0, pin_locked_until: new Date(Date.now() + 15 * 60000).toISOString() }
        : { pin_attempts: attempts }).eq('id', inv.id)
      return json({ error: lock ? 'locked' : 'wrong_pin', remaining: lock ? 0 : 5 - attempts }, lock ? 429 : 403)
    }
    await admin.from('investors').update({ pin_attempts: 0, pin_locked_until: null }).eq('id', inv.id)
    return json({ token: await sign(inv.id, inv.cle) })
  }

  // Everything else requires a valid session
  const parts = t.split('.')
  if (parts.length !== 3 || !/^[0-9a-f-]{36}$/.test(parts[0]) || !(Number(parts[1]) > Date.now())) return json({ error: 'unauthorized' }, 401)
  const { data: me } = await admin.from('investors').select(COLS).eq('id', parts[0]).maybeSingle() as { data: Inv | null }
  if (!me || !safeEqual(parts[2], await hmac(`${me.id}:${parts[1]}:${me.cle}`))) return json({ error: 'unauthorized' }, 401)
  const { data: adm } = await admin.from('investor_admins').select('investor_id').eq('investor_id', me.id).maybeSingle()
  const isAdmin = !!adm

  if (action === 'change_pin') {
    if (!isPin(body?.current) || !isPin(body?.pin)) return json({ error: 'invalid_pin' }, 400)
    if (me.pin_locked_until && new Date(me.pin_locked_until) > new Date()) return json({ error: 'locked' }, 429)
    if (!me.pin_hash || !(await verifyPin(body.current, me.pin_hash))) return json({ error: 'wrong_pin' }, 403)
    const cle = newCle()
    await admin.from('investors').update({ pin_hash: await hashPin(body.pin), cle, pin_attempts: 0 }).eq('id', me.id)
    return json({ ok: true, token: await sign(me.id, cle) })
  }

  if (action === 'admin' || action === 'admin_reset') {
    if (!isAdmin) return json({ error: 'forbidden' }, 403)
    if (action === 'admin_reset') {
      const investorId = typeof body?.investorId === 'string' ? body.investorId : ''
      const pin = String(crypto.getRandomValues(new Uint32Array(1))[0] % 10000).padStart(4, '0')
      const { error } = await admin.from('investors').update({
        pin_hash: await hashPin(pin), cle: newCle(), pin_attempts: 0, pin_locked_until: null,
      }).eq('id', investorId)
      if (error) return json({ error: 'failed' }, 500)
      return json({ pin })
    }
    const [{ data: investors }, { data: votes }] = await Promise.all([
      admin.from('investors').select('id, nom, last_seen, visits, pin_locked_until').order('nom'),
      admin.from('votes').select('semaine, artist_id, artiste, investisseur, investor_id, voted_at').order('voted_at', { ascending: false }).limit(5000),
    ])
    let current = ''
    try { current = (await loadRows()).find((r) => r.semaine)?.semaine || '' } catch { /* sheet private */ }
    return json({ investors: investors || [], votes: votes || [], current })
  }

  if (action === 'load') {
    await admin.from('investors').update({ last_seen: new Date().toISOString(), visits: (me.visits || 0) + 1 }).eq('id', me.id)
    try {
      const rows = await loadRows()
      const semaine = rows.find((r) => r.semaine)?.semaine || ''
      let voted: string[] = []
      if (semaine) {
        const { data } = await admin.from('votes').select('artist_id').eq('semaine', semaine).eq('investor_id', me.id)
        voted = (data || []).map((v) => v.artist_id)
      }
      return json({ investor: me.nom, isAdmin, rows, voted, winner: await loadWinner(admin, semaine) })
    } catch {
      return json({ error: 'sheet_unavailable', investor: me.nom, isAdmin }, 502)
    }
  }

  if (action === 'vote') {
    const voter = me.nom
    const investor = { id: me.id, email: me.email }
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
