import { useCallback, useEffect, useState } from 'react';
import { Activity, ArrowRight, Check, ChevronRight, CircleAlert, CloudDownload, Github, Languages, RefreshCw, ShieldCheck, Wifi, WifiOff } from 'lucide-react';
import './mobile-launch.css';

type Language = 'cs' | 'en';
type Commit = { sha: string; commit: { message: string; author?: { date?: string } } };
type PullRequest = { number: number; title: string; merged_at: string | null };
type SyncState = {
  status: 'checking' | 'online' | 'offline';
  latestCommit?: Commit;
  latestMerge?: PullRequest;
  newCommit: boolean;
  newMerge: boolean;
  checkedAt?: string;
  error?: string;
};

const OWNER = 'patrikdjasnik-eng';
const REPOSITORY = 'scriptkiddies';
const API = 'https://api.github.com/repos/' + OWNER + '/' + REPOSITORY;
const SEEN_COMMIT_KEY = 'bh-launcher-last-seen-commit';
const SEEN_MERGE_KEY = 'bh-launcher-last-seen-merge';

const copy = {
  cs: {
    kicker: 'SECURITY RESEARCH ENVIRONMENT', boot: 'PROBOUZÍM RABBIT HOLLOW',
    scan: 'Kontroluji integritu prostředí', connect: 'Navazuji spojení s GitHubem',
    sync: 'Synchronizuji informace o projektu', ready: 'PROSTŘEDÍ PŘIPRAVENO',
    offline: 'GITHUB NENÍ DOSTUPNÝ', offlineText: 'Použiji poslední dostupný stav. Do trenažéru můžeš pokračovat i offline.',
    checking: 'KONTROLUJI AKTUALIZACE', online: 'GITHUB PŘIPOJEN',
    latestCommit: 'POSLEDNÍ COMMIT', latestMerge: 'POSLEDNÍ MERGE',
    newCommit: 'NOVÝ PŘÍSPĚVEK', newMerge: 'NOVÝ MERGE',
    noMerge: 'Zatím není dostupný žádný sloučený PR.', noCommit: 'Commit se nepodařilo načíst.',
    refresh: 'ZKONTROLOVAT ZNOVU', enter: 'VSTOUPIT DO TRENAŽÉRU',
    enterHint: 'Pokračuješ do svého uloženého prostředí RabbitOS.',
    secure: 'IZOLOVANÉ LABORATOŘE', pwa: 'MOBILNÍ REŽIM',
    version: 'GITHUB AKTIVITA', justNow: 'Právě teď',
    activityNew: 'Od poslední návštěvy přibyly změny.',
    activityNone: 'Projekt je zkontrolován. Žádné nové změny od poslední návštěvy.',
    updating: 'Aktualizace aplikace se načítají přes zabezpečený cache mechanismus prohlížeče.',
    language: 'Jazyk', source: 'Zdrojový repozitář',
    simulated: 'Laboratorní útoky zůstávají simulované a izolované.'
  },
  en: {
    kicker: 'SECURITY RESEARCH ENVIRONMENT', boot: 'AWAKENING RABBIT HOLLOW',
    scan: 'Checking environment integrity', connect: 'Connecting to GitHub',
    sync: 'Synchronizing project activity', ready: 'ENVIRONMENT READY',
    offline: 'GITHUB UNAVAILABLE', offlineText: 'Using the last available state. You can still enter the training environment offline.',
    checking: 'CHECKING FOR UPDATES', online: 'GITHUB CONNECTED',
    latestCommit: 'LATEST COMMIT', latestMerge: 'LATEST MERGE',
    newCommit: 'NEW CONTRIBUTION', newMerge: 'NEW MERGE',
    noMerge: 'No merged pull request is available yet.', noCommit: 'The latest commit could not be loaded.',
    refresh: 'CHECK AGAIN', enter: 'ENTER THE TRAINING LAB',
    enterHint: 'Continue to your saved RabbitOS environment.',
    secure: 'ISOLATED LABORATORIES', pwa: 'MOBILE MODE',
    version: 'GITHUB ACTIVITY', justNow: 'Just now',
    activityNew: 'New repository activity was found since your last visit.',
    activityNone: 'Repository checked. No new activity since your last visit.',
    updating: 'App updates are delivered through the browser secure cache mechanism.',
    language: 'Language', source: 'Source repository',
    simulated: 'Training attacks remain simulated and isolated.'
  }
};

async function loadRepositoryActivity(): Promise<SyncState> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 10000);
  try {
    const headers = { Accept: 'application/vnd.github+json' };
    const [commitResponse, pullResponse] = await Promise.all([
      fetch(API + '/commits?per_page=5', { headers, signal: controller.signal, cache: 'no-store' }),
      fetch(API + '/pulls?state=closed&per_page=20&sort=updated&direction=desc', { headers, signal: controller.signal, cache: 'no-store' })
    ]);
    if (!commitResponse.ok) throw new Error('GitHub API ' + commitResponse.status);
    if (!pullResponse.ok) throw new Error('GitHub API ' + pullResponse.status);
    const commits = await commitResponse.json() as Commit[];
    const pulls = await pullResponse.json() as PullRequest[];
    const latestCommit = commits[0];
    const latestMerge = pulls.filter(item => item.merged_at).sort((a, b) => Date.parse(b.merged_at!) - Date.parse(a.merged_at!))[0];
    if (!latestCommit) throw new Error('Repository returned no commits.');

    let previousCommit = '';
    let previousMerge = '';
    try {
      previousCommit = localStorage.getItem(SEEN_COMMIT_KEY) ?? '';
      previousMerge = localStorage.getItem(SEEN_MERGE_KEY) ?? '';
    } catch { /* Continue without persistent browser storage. */ }

    const newCommit = Boolean(previousCommit && previousCommit !== latestCommit.sha);
    const mergeStamp = latestMerge?.merged_at ?? '';
    const newMerge = Boolean(previousMerge && mergeStamp && previousMerge !== mergeStamp);

    try {
      localStorage.setItem(SEEN_COMMIT_KEY, latestCommit.sha);
      if (mergeStamp) localStorage.setItem(SEEN_MERGE_KEY, mergeStamp);
    } catch { /* The launcher remains usable when storage is disabled. */ }

    return { status: 'online', latestCommit, latestMerge, newCommit, newMerge, checkedAt: new Date().toISOString() };
  } catch (error) {
    return { status: 'offline', newCommit: false, newMerge: false, error: error instanceof Error ? error.message : 'Unknown network error' };
  } finally {
    window.clearTimeout(timeout);
  }
}

function shortSha(value: string) { return value.slice(0, 7); }
function relativeDate(value?: string, lang: Language = 'cs') {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(lang === 'cs' ? 'cs-CZ' : 'en-US', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(date);
}

type Props = { lang: Language; onLanguageChange: (language: Language) => void; onContinue: () => void };

export default function MobileLauncher({ lang, onLanguageChange, onContinue }: Props) {
  const t = copy[lang];
  const [phase, setPhase] = useState<'boot' | 'checking' | 'ready'>('boot');
  const [sync, setSync] = useState<SyncState>({ status: 'checking', newCommit: false, newMerge: false });
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    setSync(current => ({ ...current, status: 'checking', error: undefined }));
    const result = await loadRepositoryActivity();
    setSync(result);
    setRefreshing(false);
    setPhase('ready');
  }, []);

  useEffect(() => {
    const boot = window.setTimeout(() => setPhase('checking'), 900);
    const start = window.setTimeout(() => { void refresh(); }, 1150);
    return () => { window.clearTimeout(boot); window.clearTimeout(start); };
  }, [refresh]);

  const hasNewActivity = sync.newCommit || sync.newMerge;
  const message = sync.status === 'checking' ? t.checking : sync.status === 'offline' ? t.offline : hasNewActivity ? t.activityNew : t.activityNone;

  return (
    <main className="rh-launcher" aria-label="RabbitHollow Mobile Launcher">
      <div className="rh-launcher-grid" aria-hidden="true"/>
      <div className="rh-launcher-noise" aria-hidden="true"/>
      <header className="rh-launcher-top">
        <div className="rh-launcher-brand">
          <span className="rh-brand-mark">R<span>H</span></span>
          <span><b>RABBIT<span>HOLLOW</span></b><small> SCRIPT KIDDIES // MOBILE CORE</small></span>
        </div>
        <button className="rh-language" onClick={() => onLanguageChange(lang === 'cs' ? 'en' : 'cs')} aria-label={t.language}>
          <Languages size={15}/>{lang.toUpperCase()}
        </button>
      </header>

      <section className={'rh-launcher-center phase-' + phase}>
        <div className="rh-core-wrap" aria-hidden="true">
          <div className="rh-orbit rh-orbit-one"/><div className="rh-orbit rh-orbit-two"/><div className="rh-orbit rh-orbit-three"/>
          <div className="rh-core-halo"/><div className="rh-core"><span>RH</span><i/></div><div className="rh-core-scan"/>
        </div>
        <div className="rh-launcher-copy">
          <div className="rh-launcher-kicker"><span/> {t.kicker}</div>
          <h1>RABBIT<span>HOLLOW</span></h1>
          <p className="rh-launcher-subtitle">{phase === 'boot' ? t.boot : phase === 'checking' ? t.connect : t.ready}</p>
          <div className="rh-progress-track"><i className={phase === 'ready' ? 'complete' : ''}/></div>
          <div className="rh-boot-lines" aria-live="polite">
            <span className={phase !== 'boot' ? 'done' : 'active'}><Check size={12}/>{t.scan}</span>
            <span className={sync.status === 'online' ? 'done' : phase === 'checking' ? 'active' : ''}><Check size={12}/>{t.connect}</span>
            <span className={phase === 'ready' ? 'done' : 'active'}><Check size={12}/>{t.sync}</span>
          </div>
        </div>
      </section>

      <section className="rh-sync-panel">
        <div className="rh-sync-head">
          <div className="rh-sync-title"><Github size={17}/><span>{t.version}<small>{OWNER}/{REPOSITORY}</small></span></div>
          <span className={'rh-sync-status ' + sync.status}>
            {sync.status === 'online' ? <Wifi size={13}/> : sync.status === 'offline' ? <WifiOff size={13}/> : <Activity size={13}/>}
            {sync.status === 'online' ? t.online : sync.status === 'offline' ? t.offline : t.checking}
          </span>
        </div>
        {sync.status === 'checking' ? (
          <div className="rh-sync-loading"><span/><span/><span/>{t.sync}</div>
        ) : sync.status === 'offline' ? (
          <div className="rh-sync-offline"><CircleAlert size={18}/><div><b>{t.offline}</b><p>{t.offlineText}</p><small>{sync.error}</small></div></div>
        ) : (
          <div className="rh-sync-details">
            <article><small>{t.latestCommit}</small><b>{sync.latestCommit?.commit.message.split('\n')[0] ?? t.noCommit}</b><code>{sync.latestCommit ? shortSha(sync.latestCommit.sha) : '—'} · {relativeDate(sync.latestCommit?.commit.author?.date, lang)}</code></article>
            <article><small>{t.latestMerge}</small><b>{sync.latestMerge ? '#' + sync.latestMerge.number + ' · ' + sync.latestMerge.title : t.noMerge}</b><code>{relativeDate(sync.latestMerge?.merged_at ?? undefined, lang)}</code></article>
          </div>
        )}
        {sync.status === 'online' && (
          <div className={'rh-activity-note ' + (hasNewActivity ? 'has-new' : '')}>
            <span>{hasNewActivity ? <CloudDownload size={14}/> : <ShieldCheck size={14}/>}</span>
            <p>{message}</p>
            {(sync.newCommit || sync.newMerge) && <b>{[sync.newCommit ? t.newCommit : '', sync.newMerge ? t.newMerge : ''].filter(Boolean).join(' · ')}</b>}
          </div>
        )}
        <div className="rh-sync-foot">
          <span><span className="rh-live-dot"/> {sync.checkedAt ? relativeDate(sync.checkedAt, lang) : t.justNow}</span>
          <button onClick={() => void refresh()} disabled={refreshing}><RefreshCw size={13} className={refreshing ? 'rh-spin' : ''}/>{t.refresh}</button>
        </div>
      </section>

      <footer className="rh-launcher-footer">
        <div className="rh-launcher-flags"><span><ShieldCheck size={13}/>{t.secure}</span><span><Wifi size={13}/>{t.pwa}</span></div>
        <p>{t.simulated}</p>
        <button className="rh-enter-button" onClick={onContinue}>
          <span>{t.enter}<small>{t.enterHint}</small></span><ArrowRight size={19}/>
        </button>
        <div className="rh-launcher-source"><span>{t.source}</span><a href="https://github.com/patrikdjasnik-eng/scriptkiddies" target="_blank" rel="noreferrer">github.com/patrikdjasnik-eng/scriptkiddies <ChevronRight size={12}/></a></div>
      </footer>
    </main>
  );
}
