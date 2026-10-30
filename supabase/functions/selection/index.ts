import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { createClient } from 'npm:@supabase/supabase-js@2'
import { refreshSelection } from '../_shared/sheet.ts'
import { readDashboard } from './dashboard.ts'
import { votingTarget as closesAt, isSelectionOpen } from '../_shared/voting-period.ts'

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

const CACHE_MAX_AGE_MS = 5 * 60 * 1000
async function loadRows(admin: any) {
  const { data } = await admin.from('selection').select('semaine, rang, type, id, artiste, genre, ville, score, angle, lien_ecoute, embed_url, spotify, apple_music, instagram, youtube, tiktok, auditeurs_spotify, abonnes_instagram, dernier_titre, style, statut, faits_marquants, detecte_via, sbr_aide, image, photo, video, thumbnail_url').order('row_id')
  return ((data || []) as Record<string, string | null>[]).map((r) =>
    Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v ?? '']))) as Record<string, string>[]
}
async function getMeta(admin: any): Promise<string | null> {
  return (await getMetaFull(admin)).derniere_maj
}
async function getMetaFull(admin: any): Promise<{ derniere_maj: string | null; ouverte_le: string | null }> {
  const { data } = await admin.from('selection_meta').select('derniere_maj, ouverte_le').eq('id', 1).maybeSingle()
  return { derniere_maj: data?.derniere_maj ?? null, ouverte_le: data?.ouverte_le ?? null }
}
function isCacheStale(maj: string | null) {
  if (!maj) return true
  const updatedAt = new Date(maj).getTime()
  return !Number.isFinite(updatedAt) || Date.now() - updatedAt >= CACHE_MAX_AGE_MS
}

// Every page open re-reads the Sheet so the displayed week always comes from it.
// Waits up to 8 s; if the Sheet is slow, the refresh finishes in the background
// and the last synced week is served instead.
async function refreshBeforeLoad(admin: any, _maj: string | null) {
  const refresh = refreshSelection(admin).then((result) => {
    console.log('selection sync on open', result)
    return result
  })
  try { (globalThis as any).EdgeRuntime?.waitUntil(refresh) } catch { /* noop */ }
  await Promise.race([refresh, new Promise((r) => setTimeout(r, 8000))])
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
const sha256 = async (s: string) => b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))
const newCle = () => b64url(crypto.getRandomValues(new Uint8Array(24)).buffer)
const isPin = (p: unknown): p is string => typeof p === 'string' && /^\d{4}$/.test(p)

type Inv = { id: string; nom: string; email: string | null; cle: string; visits: number | null; pin_hash: string | null; pin_attempts: number; pin_locked_until: string | null; active: boolean }
const COLS = 'id, nom, email, cle, visits, pin_hash, pin_attempts, pin_locked_until, active'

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

// Sheet sync runs in the background so a slow or failing Apps Script never blocks or fails the user's action.
function postSheet(payload: Record<string, unknown>) {
  const task = postSheetNow(payload)
  try { (globalThis as any).EdgeRuntime?.waitUntil(task) } catch { /* noop */ }
  return Promise.resolve()
}
const prevWeek = (semaine: string) => {
  const m = semaine.match(/^(.*?)(\d+)$/)
  if (!m || Number(m[2]) <= 1) return null
  return m[1] + String(Number(m[2]) - 1).padStart(m[2].length, '0')
}
// Weekly group stats: stars = signing votes, hearts = right swipes; a "match" is liked (heart or star) by 4+ investors.
async function weekStats(admin: any, semaine: string, meId: string) {
  const [{ data: vs }, { data: sw }] = await Promise.all([
    admin.from('votes').select('artist_id, artiste, investor_id').eq('semaine', semaine),
    admin.from('swipes').select('artist_id, artiste, investor_id').eq('semaine', semaine).eq('direction', 'droite'),
  ])
  const by = new Map<string, { artist_id: string; artiste: string; stars: number; hearts: number; fans: Set<string> }>()
  const get = (id: string, name: string) => { let c = by.get(id); if (!c) { c = { artist_id: id, artiste: name || id, stars: 0, hearts: 0, fans: new Set() }; by.set(id, c) } return c }
  let myStar: string | null = null
  for (const v of vs || []) { const c = get(v.artist_id, v.artiste); c.stars++; c.fans.add(v.investor_id); if (v.investor_id === meId) myStar = v.artist_id }
  for (const h of sw || []) { const c = get(h.artist_id, h.artiste); c.hearts++; c.fans.add(h.investor_id) }
  let winner: { artist_id: string; artiste: string; stars: number } | null = null
  for (const c of by.values()) if (c.stars > 0 && (!winner || c.stars > winner.stars)) winner = { artist_id: c.artist_id, artiste: c.artiste, stars: c.stars }
  const matches = [...by.values()].filter((c) => c.fans.size >= 4).map(({ artist_id, artiste, stars, hearts }) => ({ artist_id, artiste, stars, hearts }))
    .sort((a, b) => b.stars - a.stars || b.hearts - a.hearts)
  const voterIds = new Set((vs || []).map((v: { investor_id: string }) => v.investor_id).filter(Boolean))
  const { data: archived } = await admin.from('selection_history')
    .select('artist_id, rang, type, artiste, genre, ville, thumbnail_url, image, photo, video')
    .eq('semaine', semaine)
  let artists = (archived || []).filter((r: Record<string, string>) => ['selection', 'bonus'].includes((r.type || '').toLowerCase()))
  if (!artists.length) {
    const live = await loadRows(admin)
    artists = live.filter((r) => r.semaine === semaine && ['selection', 'bonus'].includes((r.type || '').toLowerCase()))
  }
  const ranking = artists.map((artist: Record<string, string>) => ({
    ...artist,
    stars: by.get(artist.artist_id || artist.id)?.stars || 0,
  })).filter((a: Record<string, string | number>) => (String(a.type || '').toLowerCase() === 'selection') || Number(a.stars) > 0)
    .sort((a: Record<string, string | number>, b: Record<string, string | number>) =>
    Number(b.stars) - Number(a.stars) || Number(a.rang || 999) - Number(b.rang || 999))
  const winnerArtist = winner ? ranking.find((a: Record<string, string>) => (a.artist_id || a.id) === winner?.artist_id) : null
  if (winner && winnerArtist) winner = { ...winner, ...winnerArtist }
  return { semaine, winner, ranking, totalVoters: voterIds.size, matches, myStar }
}
async function myStreak(admin: any, meId: string, semaine: string) {
  const { data } = await admin.from('votes').select('semaine').eq('investor_id', meId)
  const weeks = new Set((data || []).map((v: { semaine: string }) => v.semaine))
  let w: string | null = weeks.has(semaine) ? semaine : prevWeek(semaine)
  let n = 0
  while (w && weeks.has(w)) { n++; w = prevWeek(w) }
  return n
}
async function postSheetNow(payload: Record<string, unknown>) {
  const sheetUrl = Deno.env.get('VOTES_SHEET_URL')
  if (!sheetUrl) return
  try {
    const r = await fetch(sheetUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, redirect: 'follow',
      body: JSON.stringify({ secret: 'sbrVote-7Qm2x9', ...payload }) })
    if (!r.ok) console.error('sheet post failed', payload.type, r.status, (await r.text()).slice(0, 200))
  } catch (e) { console.error('sheet post error', payload.type, e) }
}
const str = (v: unknown, max: number) => typeof v === 'string' ? v.trim().slice(0, max) : ''

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405)

  let body: any
  try { body = await req.json() } catch { return json({ error: 'invalid_json' }, 400) }
  const action = body?.action
  const t = typeof body?.t === 'string' ? body.t.trim().slice(0, 200) : ''
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

  if (action === 'forgot_admin') {
    const { data: adms } = await admin.from('investor_admins').select('investor_id, investors(id, nom, email)')
    const target = (adms || []).map((a: any) => a.investors).find((i: any) => i?.email)
    if (target) {
      const { data: recent } = await admin.from('admin_login_tokens').select('id').eq('investor_id', target.id)
        .gt('created_at', new Date(Date.now() - 60000).toISOString()).limit(1)
      if (!recent?.length) {
        const raw = newCle()
        await admin.from('admin_login_tokens').insert({
          investor_id: target.id, token_hash: await sha256(raw), expires_at: new Date(Date.now() + 15 * 60000).toISOString(),
        })
        const origin = req.headers.get('origin') || ''
        const base = /^https:\/\/((www\.)?streambox-records\.(com|be)|[a-z0-9-]+\.lovable\.app)$/.test(origin) ? origin : 'https://streambox-records.com'
        const { error } = await admin.functions.invoke('send-transactional-email', {
          body: { templateName: 'admin-login-link', recipientEmail: target.email, idempotencyKey: `admin-link-${raw.slice(0, 12)}`,
            templateData: { url: `${base}/selection?magic=${raw}`, nom: target.nom } },
        })
        if (error) console.error('admin link email failed', error)
      }
    }
    return json({ ok: true })
  }

  if (action === 'forgot' || action === 'recover') {
    const investorId = typeof body?.investorId === 'string' ? body.investorId : ''
    if (!/^[0-9a-f-]{36}$/.test(investorId)) return json({ error: 'invalid' }, 400)
    const { data: inv } = await admin.from('investors').select('id, nom, email, active').eq('id', investorId).maybeSingle()
    if (inv && !inv.active) return json({ error: 'no_email' }, 404)
    const email = (inv?.email || '').trim()
    if (!inv || !email) return json({ error: 'no_email' }, 404)

    if (action === 'forgot') {
      const { count } = await admin.from('admin_login_tokens').select('id', { count: 'exact', head: true })
        .eq('investor_id', inv.id).eq('kind', 'code').gt('created_at', new Date(Date.now() - 3600000).toISOString())
      if ((count || 0) >= 3) return json({ error: 'limit' }, 429)
      const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0')
      // invalidate previous codes
      await admin.from('admin_login_tokens').update({ used_at: new Date().toISOString() }).eq('investor_id', inv.id).eq('kind', 'code').is('used_at', null)
      const { data: row } = await admin.from('admin_login_tokens').insert({
        investor_id: inv.id, kind: 'code', token_hash: await sha256(`${inv.id}:${code}:${newCle()}`), expires_at: new Date(Date.now() + 10 * 60000).toISOString(),
      }).select('id').single()
      // store hash bound to row id (unique) so equal codes never collide
      await admin.from('admin_login_tokens').update({ token_hash: await sha256(`${row!.id}:${code}`) }).eq('id', row!.id)
      const { error } = await admin.functions.invoke('send-transactional-email', {
        body: { templateName: 'recovery-code', recipientEmail: email, idempotencyKey: `recovery-${row!.id}`, templateData: { code, nom: inv.nom } },
      })
      if (error) { console.error('recovery email failed', error); return json({ error: 'send_failed' }, 500) }
      const [u, d] = email.split('@')
      return json({ ok: true, hint: `${u.slice(0, 2)}…@${d}` })
    }

    // recover
    const code = typeof body?.code === 'string' ? body.code : ''
    if (!/^\d{6}$/.test(code) || !isPin(body?.pin)) return json({ error: 'invalid' }, 400)
    const { data: tok } = await admin.from('admin_login_tokens').select('id, token_hash, expires_at, attempts')
      .eq('investor_id', inv.id).eq('kind', 'code').is('used_at', null).order('created_at', { ascending: false }).limit(1).maybeSingle()
    if (!tok || new Date(tok.expires_at) < new Date() || tok.attempts >= 5) return json({ error: 'expired' }, 410)
    if (!safeEqual(await sha256(`${tok.id}:${code}`), tok.token_hash)) {
      await admin.from('admin_login_tokens').update({ attempts: tok.attempts + 1, ...(tok.attempts + 1 >= 5 ? { used_at: new Date().toISOString() } : {}) }).eq('id', tok.id)
      return json({ error: 'wrong_code', remaining: Math.max(0, 4 - tok.attempts) }, 403)
    }
    const { data: upd } = await admin.from('admin_login_tokens').update({ used_at: new Date().toISOString() }).eq('id', tok.id).is('used_at', null).select('id')
    if (!upd?.length) return json({ error: 'expired' }, 410)
    const cle = newCle()
    await admin.from('investors').update({ pin_hash: await hashPin(body.pin), cle, pin_attempts: 0, pin_locked_until: null }).eq('id', inv.id)
    return json({ token: await sign(inv.id, cle) })
  }

  if (action === 'magic_login') {
    const raw = typeof body?.magic === 'string' ? body.magic.slice(0, 100) : ''
    if (!raw) return json({ error: 'invalid' }, 400)
    const { data: tok } = await admin.from('admin_login_tokens').select('id, investor_id, expires_at, used_at').eq('token_hash', await sha256(raw)).maybeSingle()
    if (!tok || tok.used_at || new Date(tok.expires_at) < new Date()) return json({ error: 'expired' }, 410)
    const { data: upd } = await admin.from('admin_login_tokens')
      .update({ used_at: new Date().toISOString(), reset_until: new Date(Date.now() + 15 * 60000).toISOString() })
      .eq('id', tok.id).is('used_at', null).select('id')
    if (!upd?.length) return json({ error: 'expired' }, 410)
    const { data: inv } = await admin.from('investors').select('id, cle').eq('id', tok.investor_id).maybeSingle()
    if (!inv) return json({ error: 'expired' }, 410)
    await admin.from('investors').update({ pin_attempts: 0, pin_locked_until: null }).eq('id', inv.id)
    return json({ token: await sign(inv.id, inv.cle), reset: raw })
  }

  if (action === 'names') {
    const { data } = await admin.from('investors').select('id, nom').eq('active', true).order('nom')
    return json({ names: data || [] })
  }

  if (action === 'login') {
    const investorId = typeof body?.investorId === 'string' ? body.investorId : ''
    if (!/^[0-9a-f-]{36}$/.test(investorId) || !isPin(body?.pin)) return json({ error: 'invalid' }, 400)
    const { data: inv } = await admin.from('investors').select(COLS).eq('id', investorId).maybeSingle() as { data: Inv | null }
    if (!inv || !inv.pin_hash || !inv.active) return json({ error: 'wrong_pin' }, 403)
    if (inv.pin_locked_until && new Date(inv.pin_locked_until) > new Date()) return json({ error: 'locked' }, 429)
    if (!(await verifyPin(body.pin, inv.pin_hash))) {
      const attempts = (inv.pin_attempts || 0) + 1
      const lock = attempts >= 5
      await admin.from('investors').update(lock
        ? { pin_attempts: 0, pin_locked_until: new Date(Date.now() + 15 * 60000).toISOString() }
        : { pin_attempts: attempts }).eq('id', inv.id)
      return json({ error: lock ? 'locked' : 'wrong_pin', remaining: lock ? 0 : 5 - attempts }, lock ? 429 : 403)
    }
    await admin.from('investors').update({ pin_attempts: 0, pin_locked_until: null, last_seen: new Date().toISOString() }).eq('id', inv.id)
    return json({ token: await sign(inv.id, inv.cle) })
  }

  // Everything else requires a valid session
  const parts = t.split('.')
  if (parts.length !== 3 || !/^[0-9a-f-]{36}$/.test(parts[0]) || !(Number(parts[1]) > Date.now())) return json({ error: 'unauthorized' }, 401)
  const { data: me } = await admin.from('investors').select(COLS).eq('id', parts[0]).maybeSingle() as { data: Inv | null }
  if (!me || !me.active || !safeEqual(parts[2], await hmac(`${me.id}:${parts[1]}:${me.cle}`))) return json({ error: 'unauthorized' }, 401)
  const { data: adm } = await admin.from('investor_admins').select('investor_id').eq('investor_id', me.id).maybeSingle()
  const isAdmin = !!adm

  // Mutations belong only to the currently synced Sheet selection, never to a time window.
  if (['avis', 'reset_week', 'swipe', 'unswipe', 'follow', 'vote'].includes(action)) {
    const meta = await getMetaFull(admin)
    if (isCacheStale(meta.derniere_maj)) await refreshBeforeLoad(admin, meta.derniere_maj)
    const rows = await loadRows(admin)
    const currentWeek = rows.find((row) => row.semaine)?.semaine || ''
    if (!isSelectionOpen(str(body?.semaine, 100), currentWeek)) return json({ error: 'selection_changed' }, 409)
  }

  if (action === 'admin_dashboard') {
    if (!isAdmin) return json({ error: 'forbidden' }, 403)
    if (body?.force !== undefined && typeof body.force !== 'boolean') return json({ error: 'invalid' }, 400)
    try {
      return json(await readDashboard(body?.force === true))
    } catch (error) {
      const known = ['dashboard_not_configured', 'dashboard_invalid_data']
      const code = error instanceof Error && known.includes(error.message) ? error.message : 'dashboard_unavailable'
      // Never log fetch errors: their URL may contain the dashboard token.
      return json({ error: code }, 502)
    }
  }

  if (action === 'change_pin') {
    if (!isPin(body?.pin)) return json({ error: 'invalid_pin' }, 400)
    if (typeof body?.reset === 'string' && body.reset) {
      const { data: tok } = await admin.from('admin_login_tokens').select('id, reset_until')
        .eq('token_hash', await sha256(body.reset.slice(0, 100))).eq('investor_id', me.id).maybeSingle()
      if (!tok?.reset_until || new Date(tok.reset_until) < new Date()) return json({ error: 'expired' }, 410)
      await admin.from('admin_login_tokens').update({ reset_until: null }).eq('id', tok.id)
    } else {
      if (!isPin(body?.current)) return json({ error: 'invalid_pin' }, 400)
      if (me.pin_locked_until && new Date(me.pin_locked_until) > new Date()) return json({ error: 'locked' }, 429)
      if (!me.pin_hash || !(await verifyPin(body.current, me.pin_hash))) return json({ error: 'wrong_pin' }, 403)
    }
    const cle = newCle()
    await admin.from('investors').update({ pin_hash: await hashPin(body.pin), cle, pin_attempts: 0 }).eq('id', me.id)
    return json({ ok: true, token: await sign(me.id, cle) })
  }

  if (action === 'propose') {
    const artiste = str(body?.artiste, 120), lien = str(body?.lien, 500), commentaire = str(body?.commentaire, 1000)
    if (artiste.length < 1 || !/^https?:\/\/\S+$/.test(lien)) return json({ error: 'invalid' }, 400)
    const { error } = await admin.from('propositions').insert({ investor_id: me.id, investisseur: me.nom, artiste, lien, commentaire: commentaire || null })
    if (error) { console.error('proposition failed', error); return json({ error: 'failed' }, 500) }
    await postSheet({ type: 'proposition', date: new Date().toISOString(), investisseur: me.nom, email: me.email, artiste, lien, commentaire })
    return json({ ok: true })
  }

  if (action === 'avis') {
    const artistId = str(body?.id, 100), texte = str(body?.texte, 2000)
    const rows = await loadRows(admin)
    const row = rows.find((r) => r.id === artistId && ['selection', 'bonus'].includes((r.type || '').toLowerCase()))
    if (!row) return json({ error: 'invalid_artist' }, 400)
    if (!texte) await admin.from('avis').delete().eq('semaine', row.semaine).eq('investor_id', me.id).eq('artist_id', row.id)
    else {
      const { error } = await admin.from('avis').upsert({ semaine: row.semaine, investor_id: me.id, investisseur: me.nom, artist_id: row.id, artiste: row.artiste, texte, updated_at: new Date().toISOString() }, { onConflict: 'semaine,investor_id,artist_id' })
      if (error) { console.error('avis failed', error); return json({ error: 'failed' }, 500) }
    }
    await postSheet({ type: 'avis', semaine: row.semaine, id: row.id, artiste: row.artiste, investisseur: me.nom, email: me.email, texte })
    return json({ ok: true })
  }

  if (action === 'reset_week') {
    const rows = await loadRows(admin)
    const semaine = rows.find((row) => row.semaine)?.semaine || ''
    if (!semaine) return json({ error: 'selection_unavailable' }, 503)
    const { error } = await admin.rpc('reset_investor_week', { _semaine: semaine, _investor_id: me.id })
    if (error) { console.error('reset week failed', error); return json({ error: 'failed' }, 500) }
    await postSheet({ type: 'swipe', semaine, id: '*', artiste: '*', investisseur: me.nom, email: me.email,
      direction: 'reset', secondes: 0, secondes_ecoutees: 0, commentaire: '' })
    return json({ ok: true })
  }

  if (action === 'admin' || action === 'admin_reset' || action === 'admin_refresh' || action === 'admin_phone' || action === 'admin_add' || action === 'admin_revoke' || action === 'admin_rename') {
    if (!isAdmin) return json({ error: 'forbidden' }, 403)
    if (action === 'admin_rename') {
      const investorId = typeof body?.investorId === 'string' ? body.investorId : ''
      const nom = typeof body?.nom === 'string' ? body.nom.trim().replace(/\s+/g, ' ') : ''
      if (!/^[0-9a-f-]{36}$/.test(investorId) || nom.length < 2 || nom.length > 80) return json({ error: 'invalid_name' }, 400)
      const { data: renamed, error } = await admin.rpc('rename_investor', { _investor_id: investorId, _nom: nom })
      if (error) {
        const known = ['duplicate', 'not_found', 'invalid_name'].find((code) => error.message.includes(code))
        return json({ error: known || 'failed' }, known === 'duplicate' ? 409 : known === 'not_found' ? 404 : known ? 400 : 500)
      }
      return json({ ok: true, nom: renamed })
    }
    if (action === 'admin_add') {
      const nom = typeof body?.nom === 'string' ? body.nom.trim().replace(/\s+/g, ' ').slice(0, 80) : ''
      const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase().slice(0, 255) : ''
      if (nom.length < 2) return json({ error: 'invalid_name' }, 400)
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'invalid_email' }, 400)
      const { data: dup } = await admin.from('investors').select('id').ilike('nom', nom).eq('active', true).limit(1)
      if (dup?.length) return json({ error: 'duplicate' }, 409)
      const pin = String(crypto.getRandomValues(new Uint32Array(1))[0] % 10000).padStart(4, '0')
      // Never inserted into investor_admins: new investors are voters only.
      const { data: created, error } = await admin.from('investors')
        .insert({ nom, email: email || null, cle: newCle(), pin_hash: await hashPin(pin) }).select('id, nom').single()
      if (error) { console.error('add investor failed', error); return json({ error: 'failed' }, 500) }
      return json({ id: created.id, nom: created.nom, pin })
    }
    if (action === 'admin_revoke') {
      const investorId = typeof body?.investorId === 'string' ? body.investorId : ''
      if (investorId === me.id) return json({ error: 'self' }, 400)
      const { data: isAdm } = await admin.from('investor_admins').select('investor_id').eq('investor_id', investorId).maybeSingle()
      if (isAdm) return json({ error: 'admin' }, 400)
      // Rotating cle invalidates every existing session; votes are kept.
      const { error } = await admin.from('investors').update({ active: false, cle: newCle(), pin_hash: null }).eq('id', investorId)
      return json({ ok: !error }, error ? 500 : 200)
    }
    if (action === 'admin_phone') {
      const investorId = typeof body?.investorId === 'string' ? body.investorId : ''
      const phone = typeof body?.phone === 'string' ? body.phone.replace(/[^\d+]/g, '').slice(0, 20) : ''
      const { error } = await admin.from('investors').update({ phone: phone || null }).eq('id', investorId)
      return json({ ok: !error, phone }, error ? 500 : 200)
    }
    if (action === 'admin_refresh') {
      const r = await refreshSelection(admin)
      return json({ ...r, derniere_maj: await getMeta(admin) }, r.ok ? 200 : 502)
    }
    if (action === 'admin_reset') {
      const investorId = typeof body?.investorId === 'string' ? body.investorId : ''
      const pin = String(crypto.getRandomValues(new Uint32Array(1))[0] % 10000).padStart(4, '0')
      const { error } = await admin.from('investors').update({
        pin_hash: await hashPin(pin), cle: newCle(), pin_attempts: 0, pin_locked_until: null,
      }).eq('id', investorId)
      if (error) return json({ error: 'failed' }, 500)
      return json({ pin })
    }
    const [{ data: investors }, { data: votes }, { data: propositions }, { data: avis }] = await Promise.all([
      admin.from('investors').select('id, nom, last_seen, visits, pin_locked_until, phone').eq('active', true).order('nom'),
      admin.from('votes').select('semaine, artist_id, artiste, investisseur, investor_id, voted_at').order('voted_at', { ascending: false }).limit(5000),
      admin.from('propositions').select('created_at, investisseur, artiste, lien, commentaire').order('created_at', { ascending: false }).limit(500),
      admin.from('avis').select('semaine, investisseur, artiste, texte, updated_at').order('updated_at', { ascending: false }).limit(1000),
    ])
    await refreshBeforeLoad(admin, null)
    const rows = await loadRows(admin)
    const current = rows.find((r) => r.semaine)?.semaine || ''
    const meta = await getMetaFull(admin)
    const selection = rows.filter((r) => ['selection', 'bonus'].includes((r.type || '').toLowerCase())).map((r) => ({ id: r.id, artiste: r.artiste }))
    return json({ meId: me.id, investors: investors || [], votes: votes || [], propositions: propositions || [], avis: avis || [], current, selection, derniere_maj: meta.derniere_maj, closesAt: closesAt(meta.ouverte_le) })
  }

  if (action === 'load') {
    await admin.from('investors').update({ last_seen: new Date().toISOString(), visits: (me.visits || 0) + 1 }).eq('id', me.id)
    try {
      const previousMeta = await getMetaFull(admin)
      await refreshBeforeLoad(admin, previousMeta.derniere_maj)
      const [rows, meta] = await Promise.all([loadRows(admin), getMetaFull(admin)])
      const closes = closesAt(meta.ouverte_le)
      const semaine = rows.find((r) => r.semaine)?.semaine || ''
      let voted: string[] = []
      let followed: string[] = []
      let swipes: unknown[] = []
      let duels: string[] = []
      const counts: Record<string, number> = {}
      const myAvis: Record<string, string> = {}
      if (semaine) {
        const [{ data }, { data: av }, { data: sf }, { data: sw }, { data: du }] = await Promise.all([
          admin.from('votes').select('artist_id, investor_id').eq('semaine', semaine),
          admin.from('avis').select('artist_id, texte').eq('semaine', semaine).eq('investor_id', me.id),
          admin.from('suivis').select('artist_id').eq('semaine', semaine).eq('investor_id', me.id),
          admin.from('swipes').select('artist_id, artiste, direction, secondes_ecoutees, commentaire').eq('semaine', semaine).eq('investor_id', me.id),
          admin.from('duels').select('pair_key').eq('semaine', semaine).eq('investor_id', me.id),
        ])
        duels = (du || []).map((d: { pair_key: string }) => d.pair_key)
        for (const v of data || []) { counts[v.artist_id] = (counts[v.artist_id] || 0) + 1; if (v.investor_id === me.id) voted.push(v.artist_id) }
        for (const a of av || []) myAvis[a.artist_id] = a.texte
        followed = (sf || []).map((s: { artist_id: string }) => s.artist_id)
        swipes = sw || []
      }
      // The current Sheet selection is always open; its live totals stay private.
      for (const k of Object.keys(counts)) delete counts[k]
      const prev = semaine ? prevWeek(semaine) : null
      const [results, streak] = await Promise.all([
        prev ? weekStats(admin, prev, me.id) : null,
        semaine ? myStreak(admin, me.id, semaine) : 0,
      ])
      // Only historical selections can be shown as final results.
      const shown = results?.winner ? results : null
      return json({ investor: me.nom, isAdmin, rows, voted, followed, swipes, duels, streak,
        matches: [], results: shown, counts, avis: myAvis, winner: await loadWinner(admin, semaine), closesAt: closes, votingOpen: true })
    } catch {
      return json({ error: 'sheet_unavailable', investor: me.nom, isAdmin }, 502)
    }
  }

  if (action === 'swipe' || action === 'unswipe') {
    const artistId = str(body?.id, 100)
    const rows = await loadRows(admin)
    const row = rows.find((r) => r.id === artistId && ['selection', 'bonus'].includes((r.type || '').toLowerCase()))
    if (!row) return json({ error: 'invalid_artist' }, 400)
    if (action === 'unswipe') {
      await admin.from('swipes').delete().eq('semaine', row.semaine).eq('investor_id', me.id).eq('artist_id', row.id)
      await postSheet({ type: 'swipe', semaine: row.semaine, id: row.id, artiste: row.artiste, investisseur: me.nom, email: me.email,
        direction: 'annule', secondes: 0, secondes_ecoutees: 0, commentaire: '', categorie: row.type })
      return json({ ok: true })
    }
    const direction = body?.direction === 'droite' ? 'droite' : body?.direction === 'gauche' ? 'gauche' : ''
    if (!direction) return json({ error: 'invalid_direction' }, 400)
    const secondes = Math.max(0, Math.min(3600, Math.round(Number(body?.secondes) || 0)))
    const commentaire = str(body?.commentaire, 2000)
    const ecoute_s = Math.max(0, Math.min(3600, Math.round(Number(body?.ecoute_s) || 0)))
    const { error } = await admin.from('swipes').upsert({
      semaine: row.semaine, investor_id: me.id, investisseur: me.nom, artist_id: row.id, artiste: row.artiste,
      direction, secondes_ecoutees: secondes, ecoute_s, commentaire: commentaire || null, updated_at: new Date().toISOString(),
    }, { onConflict: 'semaine,investor_id,artist_id' })
    if (error) { console.error('swipe failed', error); return json({ error: 'failed' }, 500) }
    const isSel = ['selection', 'bonus'].includes((row.type || '').toLowerCase())
    if (isSel && direction === 'droite') {
      await admin.from('suivis').upsert({ semaine: row.semaine, investor_id: me.id, investisseur: me.nom, artist_id: row.id, artiste: row.artiste },
        { onConflict: 'semaine,investor_id,artist_id', ignoreDuplicates: true }).then(({ error: e }: any) => e && console.error('suivi from swipe', e))
    }
    if (isSel && commentaire) {
      await admin.from('avis').upsert({ semaine: row.semaine, investor_id: me.id, investisseur: me.nom, artist_id: row.id, artiste: row.artiste, texte: commentaire, updated_at: new Date().toISOString() }, { onConflict: 'semaine,investor_id,artist_id' })
    }
    await postSheet({ type: 'swipe', semaine: row.semaine, id: row.id, artiste: row.artiste, investisseur: me.nom, email: me.email,
      direction, secondes, secondes_ecoutees: secondes, commentaire, categorie: row.type, ecoute_s })
    return json({ ok: true })
  }

  // Duels: up to 10 distinct pairs per investor and selection; appended to the Sheet "duels" tab.
  if (action === 'duel') {
    const a = str(body?.a, 100), b = str(body?.b, 100)
    const winnerId = str(body?.gagnant_id, 100)
    const rows = await loadRows(admin)
    const ok = (id: string) => rows.some((r) => r.id === id && ['selection', 'bonus'].includes((r.type || '').toLowerCase()))
    if (!a || !b || a === b || !ok(a) || !ok(b)) return json({ error: 'invalid_artist' }, 400)
    if (winnerId && winnerId !== a && winnerId !== b) return json({ error: 'invalid_winner' }, 400)
    const semaine = rows.find((r) => r.semaine)?.semaine || ''
    const pair_key = [a, b].sort().join('|')
    const { count } = await admin.from('duels').select('id', { count: 'exact', head: true }).eq('semaine', semaine).eq('investor_id', me.id)
    if ((count || 0) >= 10) return json({ error: 'duel_limit' }, 409)
    const perdant = winnerId ? (winnerId === a ? b : a) : null
    const { error } = await admin.from('duels').insert({ semaine, investor_id: me.id, investisseur: me.nom, pair_key, gagnant_id: winnerId || null, perdant_id: perdant })
    if (error) {
      if (error.code === '23505') return json({ error: 'duel_done' }, 409)
      console.error('duel failed', error); return json({ error: 'failed' }, 500)
    }
    if (winnerId) await postSheet({ type: 'duel', onglet: 'duels', date: new Date().toISOString(), selection: semaine, semaine,
      investisseur: me.nom, gagnant_id: winnerId, perdant_id: perdant })
    return json({ ok: true })
  }

  if (action === 'follow') {
    const artistId = str(body?.id, 100)
    const rows = await loadRows(admin)
    const row = rows.find((r) => r.id === artistId && ['selection', 'bonus'].includes((r.type || '').toLowerCase()))
    if (!row) return json({ error: 'invalid_artist' }, 400)

    const { data: existing } = await admin.from('suivis').select('id')
      .eq('semaine', row.semaine).eq('investor_id', me.id).eq('artist_id', row.id).maybeSingle()
    if (existing) {
      return json({ ok: true, followed: true, already: true })
    }

    const { error } = await admin.from('suivis').insert({
      semaine: row.semaine, investor_id: me.id, investisseur: me.nom, artist_id: row.id, artiste: row.artiste,
    })
    if (error) { console.error('follow insert failed', error); return json({ error: 'failed' }, 500) }
    await postSheet({ type: 'suivi', semaine: row.semaine, id: row.id, artiste: row.artiste, investisseur: me.nom, email: me.email })
    return json({ ok: true, followed: true })
  }

  if (action === 'vote') {
    const voter = me.nom
    const investor = { id: me.id, email: me.email }
    const artistId = typeof body?.id === 'string' ? body.id.trim() : ''
    if (!artistId) return json({ error: 'invalid_artist' }, 400)

    let rows: Record<string, string>[]
    try { rows = await loadRows(admin) } catch { return json({ error: 'sheet_unavailable' }, 502) }
    const row = rows.find((r) => r.id === artistId && ['selection', 'bonus'].includes((r.type || '').toLowerCase()))
    if (!row) return json({ error: 'invalid_artist' }, 400)

    const { data: replaced, error } = await admin.rpc('replace_weekly_vote', {
      _semaine: row.semaine, _investor_id: me.id, _investisseur: voter, _artist_id: row.id, _artiste: row.artiste,
    }).single()
    if (error) {
      console.error('vote insert failed', error)
      return json({ error: 'vote_failed' }, 500)
    }
    const changed = replaced?.previous_artist_id !== row.id
    if (changed) {
      const { error: mailErr } = await admin.functions.invoke('send-transactional-email', {
        body: {
          templateName: 'vote-notification',
          idempotencyKey: `vote-${row.semaine}-${row.id}-${me.id}-${crypto.randomUUID()}`,
          templateData: { semaine: row.semaine, id: row.id, investisseur: voter },
        },
      })
      if (mailErr) console.error('vote email failed', mailErr)

      const { data: sw } = await admin.from('swipes').select('secondes_ecoutees').eq('semaine', row.semaine).eq('investor_id', me.id).eq('artist_id', row.id).maybeSingle()
      await postSheet({ type: 'vote', semaine: row.semaine, id: row.id, artiste: row.artiste, investisseur: voter, email: investor?.email ?? null,
        secondes: sw?.secondes_ecoutees ?? 0, precedent: replaced?.previous_artist_id ?? null })
    }
    return json({ ok: true, changed, previous: replaced?.previous_artist_id ?? null })
  }

  return json({ error: 'invalid_action' }, 400)
})
