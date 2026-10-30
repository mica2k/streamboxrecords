import { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { callSelection, TOKEN_KEY } from './SelectionPage';
import { useRemaining, fmtRemaining } from '@/lib/countdown';
import { Pencil, Check, X } from 'lucide-react';
import { votingDateLabel } from '../../supabase/functions/_shared/voting-period';

type Investor = { id: string; nom: string; last_seen: string | null; visits: number; pin_locked_until: string | null; phone: string | null };
type Vote = { semaine: string; artist_id: string; artiste: string | null; investisseur: string; investor_id: string | null; voted_at: string };
type Data = {
  meId: string;
  investors: Investor[]; votes: Vote[]; current: string; derniere_maj: string | null;
  closesAt: string | null; selection: { id: string; artiste: string }[];
  propositions: { created_at: string; investisseur: string; artiste: string; lien: string; commentaire: string | null }[];
  avis: { semaine: string; investisseur: string; artiste: string | null; texte: string; updated_at: string }[];
};

const fmt = (d: string | null) => (d ? new Date(d).toLocaleString('fr-BE', { dateStyle: 'short', timeStyle: 'short' }) : '—');
const toWa = (p: string) => {
  let n = p.replace(/[^\d+]/g, '');
  if (n.startsWith('00')) n = '+' + n.slice(2);
  else if (n.startsWith('0')) n = '+32' + n.slice(1);
  return n.replace('+', '');
};
const csvCell = (v: string) => `"${(v ?? '').replace(/"/g, '""')}"`;

const SelectionAdminPage = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem(TOKEN_KEY) || '';
  const [data, setData] = useState<Data | null>(null);
  const [newPins, setNewPins] = useState<Record<string, string>>({});
  const [phones, setPhones] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const remaining = useRemaining(data?.closesAt);
  const [adding, setAdding] = useState(false);
  const [newNom, setNewNom] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [addErr, setAddErr] = useState<string | null>(null);
  const [created, setCreated] = useState<{ nom: string; pin: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [editingName, setEditingName] = useState<string | null>(null);
  const [nameDraft, setNameDraft] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);

  const renameInvestor = async (e: React.FormEvent, inv: Investor) => {
    e.preventDefault();
    const nom = nameDraft.trim().replace(/\s+/g, ' ');
    if (nom.length < 2 || nom.length > 80) { setNameError('Nom : 2 à 80 caractères.'); return; }
    setBusy(inv.id); setNameError(null);
    try {
      const result = await callSelection({ action: 'admin_rename', t: token, investorId: inv.id, nom });
      if (!result.ok) {
        setNameError(result.data?.error === 'duplicate' ? 'Un investisseur porte déjà ce nom.' : 'Le nom n’a pas pu être modifié. Réessayez.');
        return;
      }
      const refreshed = await callSelection({ action: 'admin', t: token });
      if (refreshed.ok) setData(refreshed.data);
      else setData((d) => d ? { ...d, investors: d.investors.map((i) => i.id === inv.id ? { ...i, nom: result.data.nom } : i), votes: d.votes.map((v) => v.investor_id === inv.id ? { ...v, investisseur: result.data.nom } : v) } : d);
      setEditingName(null);
    } catch {
      setNameError('Le nom n’a pas pu être modifié. Réessayez.');
    } finally { setBusy(null); }
  };

  const welcome = (nom: string, code: string) =>
    `Salut ${nom}, toutes les deux semaines SBR sélectionne 3 artistes belges à écouter, et tu votes pour celui que tu signerais. Page : https://streambox-records.com/selection. Choisis ton nom et entre ton code ${code} (tu peux le changer ensuite).`;

  const addInvestor = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddErr(null);
    const nom = newNom.trim(), email = newEmail.trim();
    if (nom.length < 2 || nom.length > 80) { setAddErr('Nom : 2 à 80 caractères.'); return; }
    if (email && (email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) { setAddErr('E-mail invalide.'); return; }
    setBusy('add');
    const r = await callSelection({ action: 'admin_add', t: token, nom, email });
    setBusy(null);
    if (!r.ok) { setAddErr(r.data?.error === 'duplicate' ? 'Un investisseur porte déjà ce nom.' : 'Échec de la création.'); return; }
    setCreated({ nom: r.data.nom, pin: r.data.pin }); setCopied(false);
    setNewNom(''); setNewEmail(''); setAdding(false);
    setData((d) => d ? { ...d, investors: [...d.investors, { id: r.data.id, nom: r.data.nom, last_seen: null, visits: 0, pin_locked_until: null, phone: null }] } : d);
  };

  const revoke = async (inv: Investor) => {
    if (!confirm(`Retirer l'accès de ${inv.nom} ? Il ne pourra plus se connecter. Ses votes sont conservés.`)) return;
    setBusy(inv.id);
    const r = await callSelection({ action: 'admin_revoke', t: token, investorId: inv.id });
    setBusy(null);
    if (!r.ok) { alert('Échec.'); return; }
    setData((d) => d ? { ...d, investors: d.investors.filter((i) => i.id !== inv.id) } : d);
  };

  useEffect(() => {
    if (!token) { navigate('/selection', { replace: true }); return; }
    callSelection({ action: 'admin', t: token }).then((r) => {
      if (!r.ok) { navigate('/selection', { replace: true }); return; }
      setData(r.data);
      setPhones(Object.fromEntries((r.data.investors as Investor[]).map((i) => [i.id, i.phone || ''])));
    });
  }, [token, navigate]);

  const week = data?.current || data?.votes[0]?.semaine || '';

  const tally = useMemo(() => {
    const m = new Map<string, { artiste: string; n: number }>();
    for (const s of data?.selection || []) m.set(s.id, { artiste: s.artiste || s.id, n: 0 });
    for (const v of data?.votes || []) {
      if (v.semaine !== week) continue;
      const a = m.get(v.artist_id) || { artiste: v.artiste || v.artist_id, n: 0 };
      a.n++; m.set(v.artist_id, a);
    }
    return [...m.values()].sort((a, b) => b.n - a.n);
  }, [data, week]);
  const max = Math.max(1, ...tally.map((t) => t.n));
  const leader = tally[0]?.n ? tally.filter((t) => t.n === tally[0].n) : [];

  const votesOf = (inv: Investor) =>
    (data?.votes || []).filter((v) => v.semaine === week && (v.investor_id === inv.id || v.investisseur.toLowerCase() === inv.nom.toLowerCase()));
  const totalVotes = (inv: Investor) =>
    (data?.votes || []).filter((v) => v.investor_id === inv.id || v.investisseur.toLowerCase() === inv.nom.toLowerCase()).length;
  const investors = useMemo(() => {
    if (!data) return [];
    const statusRank = (inv: Investor) => !inv.last_seen ? 0 : votesOf(inv).length === 0 ? 1 : 2;
    return [...data.investors].sort((a, b) => statusRank(a) - statusRank(b) || a.nom.localeCompare(b.nom));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, week]);
  const voters = investors.filter((i) => votesOf(i).length > 0).length;
  const connectedWithoutVote = investors.filter((i) => i.last_seen && votesOf(i).length === 0).length;
  const neverConnected = investors.filter((i) => !i.last_seen).length;

  const history = useMemo(() => {
    const map = new Map<string, Map<string, { artiste: string; n: number }>>();
    for (const v of data?.votes || []) {
      if (v.semaine === week) continue;
      const w = map.get(v.semaine) || new Map();
      const a = w.get(v.artist_id) || { artiste: v.artiste || v.artist_id, n: 0 };
      a.n++; w.set(v.artist_id, a); map.set(v.semaine, w);
    }
    return [...map.entries()]
      .sort((a, b) => b[0].localeCompare(a[0], undefined, { numeric: true }))
      .map(([semaine, arts]) => ({ semaine, best: [...arts.values()].sort((a, b) => b.n - a.n)[0] }));
  }, [data, week]);

  const reset = async (inv: Investor) => {
    if (!confirm(`Réinitialiser le code de ${inv.nom} ? Ses appareils seront déconnectés.`)) return;
    setBusy(inv.id);
    const r = await callSelection({ action: 'admin_reset', t: token, investorId: inv.id });
    setBusy(null);
    if (!r.ok || !r.data?.pin) { alert('Échec de la réinitialisation.'); return; }
    setNewPins((p) => ({ ...p, [inv.id]: r.data.pin }));
  };

  const remind = (inv: Investor) => {
    const phone = (phones[inv.id] || '').trim();
    if (!phone) { alert('Ajoutez d’abord un numéro de téléphone.'); return; }
    if (phone !== (inv.phone || '')) callSelection({ action: 'admin_phone', t: token, investorId: inv.id, phone });
    const left = remaining && remaining > 0 ? ` Il reste ${fmtRemaining(remaining)} pour voter.` : '';
    const msg = `Bonjour ${inv.nom}, la sélection SBR de la semaine ${week} attend ton vote !${left} ${window.location.origin}/selection`;
    window.open(`https://wa.me/${toWa(phone)}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  };

  const exportCsv = () => {
    const lines = [['semaine', 'artist_id', 'artiste', 'investisseur', 'date'].join(',')];
    for (const v of data?.votes || []) lines.push([v.semaine, v.artist_id, v.artiste || '', v.investisseur, v.voted_at].map(csvCell).join(','));
    const url = URL.createObjectURL(new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `votes-sbr-${new Date().toISOString().slice(0, 10)}.csv` });
    a.click(); URL.revokeObjectURL(url);
  };

  const head = (
    <Helmet>
      <title>Streambox Records</title>
      <meta name="robots" content="noindex, nofollow" />
    </Helmet>
  );

  if (!data) {
    return (
      <main id="main-content" className="flex min-h-screen items-center justify-center bg-background p-4 text-foreground">
        {head}<p className="font-ui text-muted-foreground">Chargement…</p>
      </main>
    );
  }

  const card = 'rounded-[10px] border border-border bg-card p-4 md:p-5 font-ui text-sm';
  const label = 'text-xs uppercase tracking-[0.2em] text-muted-foreground';

  return (
    <main id="main-content" className="min-h-screen bg-background text-foreground">
      {head}
      <div className="mx-auto max-w-3xl space-y-10 px-4 py-8 md:py-14">
        <header className="flex items-center justify-between gap-4">
          <p className={label}>SBR · Admin</p>
          <span className="flex flex-wrap justify-end gap-4">
            <Link to="/selection/admin/dashboard" className="font-ui text-sm text-muted-foreground underline underline-offset-4 hover:text-primary">Dashboard</Link>
            <Link to="/selection" className="font-ui text-sm text-muted-foreground underline underline-offset-4 hover:text-primary">← Sélection</Link>
            <a href="/selection?liste=1" className="font-ui text-sm text-muted-foreground underline underline-offset-4 hover:text-primary">Affichage en liste</a>
          </span>
        </header>

        {/* Overview */}
        <section className="space-y-4">
          <h1 className="font-editorial text-3xl md:text-4xl">Semaine {week || '—'}</h1>
          <div className="grid grid-cols-2 gap-3">
            <div className={card}>
              <p className={label}>Clôture</p>
              <p className="mt-2 text-lg font-semibold">
                {remaining === null ? '—' : remaining <= 0 ? 'Vote ouvert' : fmtRemaining(remaining)}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">{remaining !== null && remaining <= 0 ? 'Ouvert jusqu’au changement de sélection' : data?.closesAt ? `Vote ouvert jusqu'au ${votingDateLabel(data.closesAt)}` : ''}</p>
            </div>
            <div className={card}>
              <p className={label}>Votants</p>
              <p className="mt-2 text-lg font-semibold"><span className="text-primary">{voters}</span>/{investors.length}</p>
            </div>
          </div>
          <div className={card}>
            <p className={label}>Gagnant provisoire</p>
            <p className="mt-2 text-lg font-semibold text-primary">
              {leader.length ? `${leader.map((l) => l.artiste).join(' / ')} (${leader[0].n} vote${leader[0].n > 1 ? 's' : ''})` : 'Aucun vote'}
            </p>
            <ul className="mt-4 space-y-3">
              {tally.map((t) => (
                <li key={t.artiste}>
                  <div className="mb-1 flex justify-between gap-3"><span>{t.artiste}</span><span className="text-muted-foreground">{t.n}</span></div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(t.n / max) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Actions */}
        <section className={`${card} space-y-3`}>
          <p className="text-muted-foreground">Dernière mise à jour de la sélection : <span className="text-foreground">{fmt(data.derniere_maj)}</span></p>
          <p className="text-muted-foreground">Mise à jour automatique à l’ouverture si le cache dépasse 5 minutes, et toutes les heures.</p>
          <Button variant="outline" className="h-12 rounded-[10px]" onClick={exportCsv}>Exporter les votes (CSV)</Button>
        </section>

        {/* Investors */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-editorial text-2xl md:text-3xl">Investisseurs</h2>
            {!adding && <Button variant="outline" className="h-11 rounded-[10px]" onClick={() => { setAdding(true); setAddErr(null); }}>Ajouter un investisseur</Button>}
          </div>
          <p className="font-ui text-sm text-muted-foreground">
            <span className="text-primary">{voters} ont voté</span> · {connectedWithoutVote} connecté{connectedWithoutVote > 1 ? 's' : ''} · <span className="text-[hsl(var(--status-never))]">{neverConnected} jamais connecté{neverConnected > 1 ? 's' : ''}</span>
          </p>
          {adding && (
            <form onSubmit={addInvestor} className={`${card} space-y-3`}>
              <Input className="h-11 rounded-[10px]" placeholder="Nom" aria-label="Nom" maxLength={80} value={newNom} onChange={(e) => setNewNom(e.target.value)} autoFocus required />
              <Input className="h-11 rounded-[10px]" type="email" placeholder="E-mail (facultatif)" aria-label="E-mail" maxLength={255} value={newEmail} onChange={(e) => setNewEmail(e.target.value)} />
              {addErr && <p role="alert" className="text-destructive">{addErr}</p>}
              <div className="flex gap-2">
                <Button type="button" variant="outline" className="h-11 flex-1 rounded-[10px]" onClick={() => setAdding(false)}>Annuler</Button>
                <Button type="submit" className="h-11 flex-1 rounded-[10px]" disabled={busy === 'add'}>{busy === 'add' ? '…' : 'Créer'}</Button>
              </div>
            </form>
          )}
          {created && (
            <div className="rounded-[10px] border border-primary/40 bg-primary/10 p-4 font-ui text-sm space-y-3">
              <p>{created.nom} ajouté. Code : <span className="font-mono text-lg font-semibold tracking-[0.3em] text-primary">{created.pin}</span> <span className="text-xs text-muted-foreground">(affiché une seule fois)</span></p>
              <p className="text-muted-foreground">{welcome(created.nom, created.pin)}</p>
              <div className="flex gap-2">
                <Button className="h-11 flex-1 rounded-[10px]" onClick={async () => { await navigator.clipboard.writeText(welcome(created.nom, created.pin)); setCopied(true); }}>
                  {copied ? 'Copié ✓' : 'Copier le message'}
                </Button>
                <Button variant="outline" className="h-11 rounded-[10px]" onClick={() => setCreated(null)}>Fermer</Button>
              </div>
            </div>
          )}
          {investors.map((inv) => {
            const wv = votesOf(inv);
            const has = wv.length > 0;
            const never = !inv.last_seen;
            const locked = inv.pin_locked_until && new Date(inv.pin_locked_until) > new Date();
            const statusStyle = has
              ? 'border-primary bg-primary/5'
              : never
                ? 'border-[hsl(var(--status-never))] bg-[hsl(var(--status-never)/0.06)]'
                : 'border-primary bg-transparent';
            const badgeStyle = has
              ? 'border-primary bg-primary text-primary-foreground'
              : never
                ? 'border-[hsl(var(--status-never))] bg-[hsl(var(--status-never)/0.14)] text-[hsl(var(--status-never))]'
                : 'border-primary bg-transparent text-primary';
            return (
              <article key={inv.id} className={`rounded-[10px] border p-4 font-ui text-sm md:p-5 ${statusStyle}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <p className="break-words text-base font-semibold">{inv.nom}</p>
                    <Button type="button" variant="ghost" size="icon" className="h-9 w-9 shrink-0" title="Modifier le nom" aria-label={`Modifier le nom de ${inv.nom}`} disabled={busy !== null} onClick={() => { setEditingName(inv.id); setNameDraft(inv.nom); setNameError(null); }}><Pencil className="h-4 w-4" /></Button>
                  </div>
                  <span className={`shrink-0 rounded-[10px] border px-2 py-1 text-xs ${badgeStyle}`}>
                    {has ? 'A voté' : never ? 'Jamais connecté' : 'Connecté, pas voté'}
                  </span>
                </div>
                {editingName === inv.id && (
                  <form onSubmit={(e) => renameInvestor(e, inv)} className="mt-3 space-y-2">
                    <div className="flex items-center gap-2">
                      <Input aria-label={`Nouveau nom de ${inv.nom}`} value={nameDraft} onChange={(e) => setNameDraft(e.target.value)} maxLength={80} autoFocus required disabled={busy === inv.id} className="h-11 min-w-0 rounded-[10px]" />
                      <Button type="submit" size="icon" className="h-11 w-11 shrink-0" title="Enregistrer le nom" aria-label="Enregistrer le nom" disabled={busy === inv.id}><Check className="h-4 w-4" /></Button>
                      <Button type="button" variant="outline" size="icon" className="h-11 w-11 shrink-0" title="Annuler" aria-label="Annuler la modification du nom" disabled={busy === inv.id} onClick={() => { setEditingName(null); setNameError(null); }}><X className="h-4 w-4" /></Button>
                    </div>
                    {nameError && <p role="alert" className="text-destructive">{nameError}</p>}
                  </form>
                )}
                <p className="mt-1 text-muted-foreground">
                  Pour : <span className="text-foreground">{has ? wv.map((v) => v.artiste || v.artist_id).join(', ') : '—'}</span>
                </p>
                <p className="text-muted-foreground">
                  Dernière connexion : {inv.last_seen ? fmt(inv.last_seen) : <span className="text-[hsl(var(--status-never))]">jamais connecté</span>}
                  {' · '}{totalVotes(inv)} vote{totalVotes(inv) > 1 ? 's' : ''} au total
                  {locked && <span className="text-destructive"> · bloqué</span>}
                </p>
                {newPins[inv.id] && (
                  <p className="mt-3 rounded-[10px] border border-primary/40 bg-primary/10 px-3 py-2">
                    Nouveau code : <span className="font-mono text-lg font-semibold tracking-[0.3em] text-primary">{newPins[inv.id]}</span>
                    <span className="ml-2 text-xs text-muted-foreground">(affiché une seule fois)</span>
                  </p>
                )}
                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  <Input type="tel" inputMode="tel" placeholder="Téléphone (0475…)" aria-label={`Téléphone de ${inv.nom}`}
                    className="h-11 rounded-[10px] sm:max-w-[180px]" value={phones[inv.id] || ''}
                    onChange={(e) => setPhones((p) => ({ ...p, [inv.id]: e.target.value }))} />
                  {!has && (
                    <Button className="h-11 rounded-[10px]" onClick={() => remind(inv)}>Relancer sur WhatsApp</Button>
                  )}
                  <Button variant="outline" className="h-11 rounded-[10px]" disabled={busy === inv.id} onClick={() => reset(inv)}>
                    {busy === inv.id ? '…' : 'Réinitialiser le code'}
                  </Button>
                  {inv.id !== data.meId && (
                    <Button variant="ghost" className="h-11 rounded-[10px] text-destructive hover:text-destructive" disabled={busy === inv.id} onClick={() => revoke(inv)}>
                      Retirer l'accès
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
        </section>

        {/* Propositions */}
        <section className="space-y-3">
          <h2 className="font-editorial text-2xl md:text-3xl">Propositions</h2>
          {!data.propositions?.length ? <p className="font-ui text-sm text-muted-foreground">Aucune proposition.</p> : (
            <ul className="space-y-3">
              {data.propositions.map((p, i) => (
                <li key={i} className={card}>
                  <div className="flex justify-between gap-3"><span className="font-semibold">{p.artiste}</span><span className="text-xs text-muted-foreground">{fmt(p.created_at)}</span></div>
                  <a href={p.lien} target="_blank" rel="noopener noreferrer" className="break-all text-primary underline underline-offset-4">{p.lien}</a>
                  {p.commentaire && <p className="mt-1 text-foreground/85">{p.commentaire}</p>}
                  <p className="mt-1 text-xs text-muted-foreground">par {p.investisseur}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Avis */}
        <section className="space-y-3">
          <h2 className="font-editorial text-2xl md:text-3xl">Avis</h2>
          {!data.avis?.length ? <p className="font-ui text-sm text-muted-foreground">Aucun avis.</p> : (
            <ul className="space-y-3">
              {data.avis.map((a, i) => (
                <li key={i} className={card}>
                  <div className="flex justify-between gap-3"><span><span className="font-semibold">{a.artiste}</span> <span className="text-muted-foreground">· S{a.semaine}</span></span><span className="text-xs text-muted-foreground">{fmt(a.updated_at)}</span></div>
                  <p className="mt-1 whitespace-pre-line text-foreground/85">{a.texte}</p>
                  <p className="mt-1 text-xs text-muted-foreground">par {a.investisseur}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* History */}
        <section className="space-y-3">
          <h2 className="font-editorial text-2xl md:text-3xl">Historique</h2>
          {history.length === 0 && <p className="font-ui text-sm text-muted-foreground">Aucune semaine passée.</p>}
          {history.length > 0 && <ul className={`${card} divide-y divide-border p-0 md:p-0`}>
            {history.map((h) => (
              <li key={h.semaine} className="flex justify-between gap-3 px-4 py-3">
                <span className="text-muted-foreground">Semaine {h.semaine}</span>
                <span><span className="font-semibold text-primary">{h.best.artiste}</span> · {h.best.n} vote{h.best.n > 1 ? 's' : ''}</span>
              </li>
            ))}
          </ul>}
        </section>
      </div>
    </main>
  );
};

export default SelectionAdminPage;
