import { useEffect, useMemo, useState } from 'react';
import { Award, BookOpen, CheckCircle2, Clock3, GraduationCap, LockKeyhole, Medal, ShieldCheck, Sparkles } from 'lucide-react';
import './academy-hub.css';

type Question = { prompt: string; choices: string[]; answer: number; explanation: string };
type Course = { id: string; title: string; category: string; level: string; hours: number; description: string; lessons: { title: string; body: string }[]; questions: Question[]; credential: string };
type RecordState = { passed: boolean; score: number; attempts: number; completedAt?: string };
const courses: Course[] = [
  { id: 'osint-foundations', title: 'OSINT Field Researcher', category: 'OSINT', level: 'FOUNDATION', hours: 3, credential: 'RH-OSINT-01', description: 'Legální sběr a ověřování veřejně dostupných informací, práce se zdroji, ochrana soukromí a analytická jistota.', lessons: [
    { title: 'Scope, zákonnost a minimalizace', body: 'OSINT není licence ke sledování lidí. Před zahájením stanov účel, oprávnění, rozsah a dobu uchování. Sbírej pouze informace nutné pro legitimní cíl. Nepřekonávej přístupová omezení a neobcházej soukromí.' },
    { title: 'Pasivní a aktivní zdroje', body: 'Pasivní rešerše využívá již publikované zdroje bez přímého kontaktování cílové infrastruktury. Aktivní ověřování může zanechat síťové stopy a musí být výslovně povolené. DNS, certifikátové logy, veřejné repozitáře a firemní dokumenty mají odlišnou spolehlivost.' },
    { title: 'Verifikace a analytická disciplína', body: 'Odděluj pozorování, interpretaci a hypotézu. Hledej nezávislé potvrzení, sleduj datum a původ dat. Stejná informace z pěti webů může pocházet z jednoho původního zdroje. Zaznamenej míru jistoty a alternativní vysvětlení.' },
    { title: 'Evidence a report', body: 'U každého artefaktu ulož URL nebo identifikátor zdroje, čas získání, kontext, kontrolní součet souboru a důvod relevance. Rediguj osobní údaje, které nejsou nutné k doložení závěru.' }
  ], questions: [
    { prompt: 'Co má analytik udělat před zahájením OSINT rešerše?', choices: ['Získat co nejvíce dat bez omezení', 'Stanovit účel, oprávnění a rozsah', 'Kontaktovat všechny nalezené osoby', 'Zveřejnit nalezené identity'], answer: 1, explanation: 'Účel, oprávnění a minimalizace určují legitimní a bezpečný rozsah práce.' },
    { prompt: 'Co nejlépe popisuje pasivní OSINT?', choices: ['Skenování portů cílového serveru', 'Pokus o přihlášení do účtu', 'Analýza již veřejně dostupných zdrojů bez přímého kontaktu cíle', 'Obcházení autentizace'], answer: 2, explanation: 'Pasivní rešerše pracuje s již publikovanými daty; přímé ověřování infrastruktury už může být aktivní.' },
    { prompt: 'Pět webů uvádí stejný údaj. Co je správný závěr?', choices: ['Pět nezávislých potvrzení', 'Údaj je automaticky pravdivý', 'Je nutné dohledat původní zdroj a nezávislost kopií', 'Zdroj není třeba citovat'], answer: 2, explanation: 'Více kopií může přebírat jeden chybný původní zdroj.' },
    { prompt: 'Jak zacházet s osobními údaji, které nejsou nutné pro závěr?', choices: ['Uložit všechny pro pozdější použití', 'Minimalizovat je a redigovat', 'Sdílet je s komunitou', 'Připojit je do veřejného reportu'], answer: 1, explanation: 'Minimalizace snižuje riziko zásahu do soukromí a omezuje nepotřebná data.' },
    { prompt: 'Co patří do kvalitní evidence?', choices: ['Jen screenshot bez kontextu', 'Zdroj, čas, kontext a integrita artefaktu', 'Pouze osobní názor', 'Nepotvrzená domněnka'], answer: 1, explanation: 'Evidence musí být dohledatelná, časově ukotvená a ověřitelná.' }
  ] },
  { id: 'nis2-practitioner', title: 'NIS2 Security Practitioner', category: 'NIS2', level: 'PRACTITIONER', hours: 4, credential: 'RH-NIS2-02', description: 'Řízení kybernetických rizik, odpovědnosti vedení, incidenty, kontinuita a dodavatelský řetězec.', lessons: [
    { title: 'Rozsah a odpovědnost', body: 'NIS2 je evropská směrnice, jejíž povinnosti se uplatňují prostřednictvím národní transpozice. Nejdříve ověř, zda organizace spadá do působnosti a jaká národní pravidla se na ni vztahují. Odpovědnost vedení nelze nahradit pouhým nákupem nástroje.' },
    { title: 'Řízení rizik', body: 'Opatření zahrnují analýzu rizik, incident handling, kontinuitu, krizové řízení, bezpečnost dodavatelského řetězce, bezpečný vývoj, řízení zranitelností, kryptografii, přístupová pravidla a vícefaktorovou autentizaci.' },
    { title: 'Incident reporting', body: 'NIS2 zavádí stupňované oznamování významných incidentů. V obecné směrnici se počítá s včasným varováním do 24 hodin, oznámením do 72 hodin a závěrečnou zprávou zpravidla do jednoho měsíce; konkrétní postup vždy ověř v platné národní úpravě a pokynech příslušného orgánu.' },
    { title: 'Důkazy a auditovatelnost', body: 'Bezpečnostní opatření musí být doložitelná. Uchovávej rozhodnutí, vlastníky rizik, záznamy o incidentech, výsledky testů, nápravná opatření a ověření jejich účinnosti.' }
  ], questions: [
    { prompt: 'Jaký je správný první krok při posuzování NIS2?', choices: ['Automaticky předpokládat, že směrnice platí pro každou firmu', 'Ověřit působnost a příslušnou národní transpozici', 'Koupit SIEM', 'Přesunout odpovědnost na dodavatele'], answer: 1, explanation: 'Působnost závisí na kritériích směrnice a národní právní úpravě.' },
    { prompt: 'Která oblast patří mezi řízení kybernetických rizik?', choices: ['Pouze antivirový software', 'Dodavatelský řetězec a kontinuita činností', 'Jen školení vývojářů', 'Pouze fyzická ostraha'], answer: 1, explanation: 'NIS2 zahrnuje komplexní soubor organizačních a technických opatření.' },
    { prompt: 'Jaký je obecný časový rámec stupňovaného hlášení významného incidentu v NIS2?', choices: ['24h varování, 72h oznámení, závěrečná zpráva zpravidla do měsíce', 'Vždy 30 dnů na první hlášení', 'Pouze roční report', 'Žádné oznamování'], answer: 0, explanation: 'Jde o obecný rámec směrnice; konkrétní povinnosti ověř v aktuální národní transpozici.' },
    { prompt: 'Kdo nese odpovědnost za schvalování a dohled nad opatřeními?', choices: ['Jen externí pentester', 'Pouze helpdesk', 'Vedení / řídicí orgán v rozsahu právní úpravy', 'Náhodný zaměstnanec'], answer: 2, explanation: 'NIS2 klade povinnosti také na řídicí orgány; odpovědnost nelze delegovat na samotný nástroj.' },
    { prompt: 'Co dělá bezpečnostní opatření auditovatelným?', choices: ['Ústní tvrzení', 'Doložený vlastník, rozhodnutí, důkazy a ověření účinnosti', 'Pouhý marketingový certifikát', 'Nezaznamenaná změna'], answer: 1, explanation: 'Auditovatelnost vyžaduje dohledatelné záznamy a prokazatelné výsledky.' }
  ] },
  { id: 'eu-ai-act', title: 'EU AI Act Risk & Governance', category: 'AI ACT', level: 'PRACTITIONER', hours: 4, credential: 'RH-AIACT-03', description: 'Rizikové kategorie AI, zakázané praktiky, povinnosti poskytovatelů a nasazujících subjektů, AI literacy.', lessons: [
    { title: 'Rizikový přístup', body: 'AI Act používá rizikově orientovaný rámec. Některé praktiky jsou zakázané, vysoce rizikové systémy podléhají souboru požadavků a existují také povinnosti transparentnosti pro vybrané systémy. Ne každá aplikace s AI je automaticky vysoce riziková.' },
    { title: 'Role v dodavatelském řetězci', body: 'Povinnosti se liší podle role: provider, deployer, importer, distributor nebo product manufacturer. Firma, která systém pouze používá, může mít jiné povinnosti než subjekt, který jej uvádí na trh nebo podstatně mění jeho určení.' },
    { title: 'AI literacy a governance', body: 'Organizace mají přijmout opatření k zajištění dostatečné AI gramotnosti osob, které s AI pracují. Zaveď inventář systémů, vlastníky, účel, datové toky, lidský dohled, řízení změn a proces eskalace incidentů.' },
    { title: 'Časová působnost', body: 'K 14. 12. 2026 se nařízení obecně použije od 2. 8. 2026; AI literacy a kapitoly I–II se uplatňují od 2. 2. 2025 s výjimkami. Vybrané povinnosti platí od 2. 8. 2025. Podle konsolidovaného znění k 27. 7. 2026 se požadavky na high-risk systémy podle Annex III uplatní od 2. 12. 2027 a podle Annex I od 2. 8. 2028. Přechodná pravidla a novely ověřuj v aktuálním právním textu.' }
  ], questions: [
    { prompt: 'Jaký přístup používá EU AI Act?', choices: ['Všechny AI systémy jsou zakázané', 'Rizikově orientovaný rámec s různými povinnostmi', 'Reguluje pouze hardware', 'Platí jen pro open-source modely'], answer: 1, explanation: 'AI Act rozlišuje zakázané praktiky, vysoce rizikové systémy a další povinnosti podle typu použití.' },
    { prompt: 'Proč je důležité určit roli organizace?', choices: ['Role nemá žádný význam', 'Provider a deployer mohou mít odlišné povinnosti', 'Všechny role mají identické povinnosti', 'Role určuje pouze cenu licence'], answer: 1, explanation: 'Povinnosti se liší podle role subjektu v řetězci AI systému.' },
    { prompt: 'Co je praktickým opatřením AI governance?', choices: ['Nechat AI bez vlastníka', 'Inventář systémů, vlastníci, účel a lidský dohled', 'Zakázat dokumentaci', 'Smazat záznamy o změnách'], answer: 1, explanation: 'Governance vyžaduje přehled, odpovědnost, řízení změn a kontrolu.' },
    { prompt: 'Co znamená AI literacy?', choices: ['Pouze schopnost programovat neuronové sítě', 'Dostatečné znalosti a dovednosti pro informované používání AI', 'Automatické právní schválení modelu', 'Certifikace každého uživatele státem'], answer: 1, explanation: 'AI literacy se týká znalostí a dovedností osob pracujících s AI v kontextu jejich role.' },
    { prompt: 'Jak postupovat při určování termínu účinnosti konkrétní povinnosti?', choices: ['Použít datum z náhodného blogu', 'Ověřit aktuální oficiální harmonogram a právní text', 'Předpokládat stejné datum pro vše', 'Řídit se datem vydání tiskové zprávy'], answer: 1, explanation: 'AI Act se uplatňuje postupně; konkrétní povinnost je nutné ověřit v aktuálním právním rámci.' },
    { prompt: 'Kdy se podle konsolidovaného harmonogramu uplatní požadavky pro high-risk systémy podle Annex III?', choices: ['2. 2. 2025', '2. 8. 2026', '2. 12. 2027', '2. 8. 2028'], answer: 2, explanation: 'Konsolidované znění k 27. 7. 2026 uvádí 2. 12. 2027 pro Annex III; Annex I má pozdější termín 2. 8. 2028.' }
  ] },
  { id: 'bug-bounty-researcher', title: 'Bug Bounty Researcher', category: 'BUG BOUNTY', level: 'ADVANCED', hours: 6, credential: 'RH-BBR-04', description: 'Scope, safe harbor, reprodukce, validace dopadu, CVSS, reportování a koordinované zveřejnění.', lessons: [
    { title: 'Program scope a safe harbor', body: 'Před testem zkontroluj in-scope aktiva, out-of-scope systémy, povolené účty, zakázané techniky, limity požadavků a pravidla pro data. Safe harbor je součástí konkrétního programu; nepředpokládej jeho existenci, pokud není výslovně uveden.' },
    { title: 'Validace nálezu', body: 'Odliš skutečnou bezpečnostní chybu od informačního nálezu, false positive a očekávaného chování. Reprodukce musí být minimální, opakovatelná a nesmí ohrozit dostupnost ani důvěrnost cizích dat.' },
    { title: 'Závažnost a dopad', body: 'Závažnost odvozuj od technického dopadu, předpokladů, rozsahu a reálného scénáře. CVSS je strukturovaný model, nikoli automatická odměna. Program může používat vlastní severity policy a odměnové tabulky.' },
    { title: 'Report a triage', body: 'Uveď stručný titulek, aktivum, předpoklady, přesné kroky, očekávané a skutečné chování, bezpečný důkaz, dopad a mitigaci. V triage reaguj věcně, doplň pouze vyžádané informace a respektuj koordinované zveřejnění.' }
  ], questions: [
    { prompt: 'Co je nutné ověřit před prvním testem programu?', choices: ['Pouze výši odměny', 'Scope, pravidla, limity a zakázané techniky', 'Jen barvu webu', 'Že cíl odpovídá názvu firmy'], answer: 1, explanation: 'Rozsah a pravidla programu definují povolené testování.' },
    { prompt: 'Který důkaz je nejvhodnější pro report IDOR?', choices: ['Dump cizí databáze', 'Minimální reprodukce se dvěma syntetickými účty a redigovanými daty', 'Screenshot náhodné stránky', 'Seznam všech uživatelů'], answer: 1, explanation: 'Důkaz má prokázat chybu bez zbytečného přístupu k cizím datům.' },
    { prompt: 'Co znamená CVSS skóre?', choices: ['Garantovanou odměnu', 'Strukturovaný odhad technické závažnosti', 'Počet zasažených uživatelů', 'Pořadí výzkumníka'], answer: 1, explanation: 'CVSS vyjadřuje závažnost podle definovaných metrik; odměnu určuje program.' },
    { prompt: 'Jak reagovat na žádost triage o doplnění?', choices: ['Zveřejnit nález okamžitě', 'Doplnit přesné informace v rámci pravidel a zachovat profesionální tón', 'Testovat další systémy bez povolení', 'Smazat původní důkazy'], answer: 1, explanation: 'Kvalitní spolupráce s triage zlepšuje ověřitelnost a koordinované řešení.' },
    { prompt: 'Co dělat při nejasném scope?', choices: ['Předpokládat, že vše je povoleno', 'Pozastavit test a vyžádat si písemné upřesnění', 'Použít agresivnější sken', 'Přesunout test na produkční účty'], answer: 1, explanation: 'Nejasný rozsah není oprávnění; vyžádej si potvrzení.' }
  ] }
];

const loadRecords = (): Record<string, RecordState> => {
  try {
    const raw = JSON.parse(localStorage.getItem('rh-academy-records') ?? '{}');
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    const safe: Record<string, RecordState> = {};
    for (const [id, value] of Object.entries(raw)) {
      if (!courses.some(course => course.id === id) || !value || typeof value !== 'object') continue;
      const item = value as Partial<RecordState>;
      safe[id] = {
        passed: item.passed === true,
        score: Number.isFinite(item.score) ? Math.max(0, Math.min(100, Number(item.score))) : 0,
        attempts: Number.isInteger(item.attempts) && Number(item.attempts) >= 0 ? Number(item.attempts) : 0,
        completedAt: typeof item.completedAt === 'string' ? item.completedAt : undefined
      };
    }
    return safe;
  } catch { return {}; }
};

export default function AcademyHub({ onCertificationCountChange }: { onCertificationCountChange: (count: number) => void }) {
  const [records, setRecords] = useState<Record<string, RecordState>>(loadRecords);
  const [selectedId, setSelectedId] = useState(courses[0].id);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [tab, setTab] = useState<'catalog' | 'exam' | 'credentials'>('catalog');
  const [notice, setNotice] = useState('');
  const selected = courses.find(course => course.id === selectedId) ?? courses[0];
  const passedCount = useMemo(() => Object.values(records).filter(record => record.passed).length, [records]);
  const passedIds = useMemo(() => Object.keys(records).filter(id => records[id]?.passed), [records]);
  const completionRate = Math.round(passedCount / courses.length * 100);
  useEffect(() => {
    try { localStorage.setItem('rh-academy-records', JSON.stringify(records)); } catch { setNotice('Pokrok se nepodařilo trvale uložit.'); }
    onCertificationCountChange(passedCount);
  }, [records, passedCount, onCertificationCountChange]);
  const startExam = () => { setAnswers({}); setSubmitted(false); setTab('exam'); };
  const submitExam = () => {
    if (Object.keys(answers).length !== selected.questions.length) { setNotice('Odpověz na všechny otázky před vyhodnocením.'); return; }
    const score = Math.round(selected.questions.reduce((total, question, index) => total + (answers[index] === question.answer ? 1 : 0), 0) / selected.questions.length * 100);
    const passed = score >= 80;
    setRecords(old => {
      const previous = old[selected.id];
      return { ...old, [selected.id]: { passed: Boolean(previous?.passed || passed), score: Math.max(previous?.score ?? 0, score), attempts: (previous?.attempts ?? 0) + 1, completedAt: passed ? (previous?.completedAt ?? new Date().toISOString()) : previous?.completedAt } };
    });
    setSubmitted(true);
    setNotice(passed ? 'Zkouška úspěšně dokončena. Vystaven herní credential.' : 'Zkouška nebyla úspěšná. Prostuduj vysvětlení a opakuj test.');
  };
  return <div className="academy-window">
    <header className="academy-hero"><div><span className="academy-kicker"><GraduationCap size={13}/> RABBITHOLLOW ACADEMY · SKILL DEVELOPMENT</span><h2>Build skills. Prove knowledge. Unlock better contracts.</h2><p>Odborné výukové moduly a znalostní zkoušky. Dokončené credentialy zvyšují pouze herní odměny v této simulaci.</p></div><div className="academy-level"><Award size={25}/><b>{passedCount}/{courses.length}</b><span>VERIFIED TRACKS</span><i><em style={{ width: completionRate + '%' }}/></i></div></header>
    <div className="academy-stats"><div><small>COMPLETED CREDENTIALS</small><b>{passedCount}</b></div><div><small>PASS THRESHOLD</small><b>80%</b></div><div><small>CONTRACT BONUS</small><b>+{Math.min(25, passedCount * 5)}%</b></div><div><small>EXAM ATTEMPTS</small><b>{Object.values(records).reduce((sum, record) => sum + record.attempts, 0)}</b></div></div>
    <nav className="academy-tabs"><button className={tab==='catalog'?'active':''} onClick={()=>setTab('catalog')}><BookOpen size={14}/> COURSE CATALOG</button><button className={tab==='exam'?'active':''} onClick={()=>setTab('exam')}><ShieldCheck size={14}/> KNOWLEDGE EXAM</button><button className={tab==='credentials'?'active':''} onClick={()=>setTab('credentials')}><Medal size={14}/> MY CREDENTIALS</button></nav>
    {tab==='catalog' && <div className="academy-content"><aside className="academy-course-list">{courses.map(course=><button key={course.id} className={selectedId===course.id?'selected':''} onClick={()=>setSelectedId(course.id)}><span>{course.category}</span><b>{course.title}</b><small>{course.level} · {course.hours}H</small><i>{records[course.id]?.passed?'✓ CREDENTIAL EARNED':records[course.id]?'EXAM IN PROGRESS':'NOT STARTED'}</i></button>)}</aside><section className="academy-course-detail"><div className="academy-course-banner"><span>{selected.category} / {selected.level}</span><h3>{selected.title}</h3><p>{selected.description}</p><small><Clock3 size={12}/> {selected.hours}h guided learning · {selected.questions.length} exam questions</small></div><div className="academy-lessons">{selected.lessons.map((lesson,index)=><article key={lesson.title}><span>{String(index+1).padStart(2,'0')}</span><div><b>{lesson.title}</b><p>{lesson.body}</p></div><CheckCircle2 size={15}/></article>)}</div><div className="academy-course-actions"><div><b>FINAL KNOWLEDGE CHECK</b><small>80% required · {selected.questions.length} questions · retry allowed</small></div><button onClick={startExam}><ShieldCheck size={14}/> {records[selected.id]?.passed?'RETAKE EXAM':'START EXAM'}</button></div></section></div>}
    {tab==='exam' && <div className="academy-exam"><div className="academy-exam-heading"><div><span>{selected.category} · FINAL ASSESSMENT</span><h3>{selected.title}</h3></div><b>{Object.keys(answers).length}/{selected.questions.length} ANSWERED</b></div>{selected.questions.map((question,index)=><article key={question.prompt} className="academy-question"><b>{String(index+1).padStart(2,'0')} · {question.prompt}</b><div>{question.choices.map((choice,choiceIndex)=><label key={choice}><input type="radio" name={'question-'+index} checked={answers[index]===choiceIndex} disabled={submitted} onChange={()=>setAnswers(old=>({...old,[index]:choiceIndex}))}/><span>{choice}</span></label>)}</div>{submitted&&<p className={answers[index]===question.answer?'correct':'incorrect'}>{answers[index]===question.answer?'✓ Správně. ':'✕ Nesprávně. '}{question.explanation}</p>}</article>)}<div className="academy-exam-footer">{submitted?<><b className={records[selected.id]?.passed?'passed':'failed'}>{records[selected.id]?.score}% · {records[selected.id]?.passed?'PASSED':'NOT PASSED'}</b><button onClick={startExam}>RETRY EXAM</button></>:<button disabled={Object.keys(answers).length!==selected.questions.length} onClick={submitExam}>SUBMIT ASSESSMENT</button>}</div></div>}
    {tab==='credentials' && <div className="academy-credentials"><div className="academy-credentials-heading"><div><span>RABBIT CERTIFICATION BOARD</span><h3>Verified learning records</h3></div><b>{passedCount} / {courses.length} EARNED</b></div>{courses.filter(course=>records[course.id]?.passed).map(course=><article key={course.id} className="academy-certificate"><div className="academy-seal"><Award size={30}/><small>RH</small></div><div><span>RABBIT HOLLOW · TRAINING CREDENTIAL</span><h4>{course.credential}</h4><b>{course.title}</b><p>Passed assessment: {records[course.id]?.score}% · {records[course.id]?.completedAt ? new Date(records[course.id]!.completedAt!).toLocaleDateString('cs-CZ') : 'date unavailable'}</p><small>LOCAL GAME CREDENTIAL · NOT AN ACCREDITED PROFESSIONAL CERTIFICATION</small></div><CheckCircle2 size={22}/></article>)}{!passedCount&&<div className="academy-empty"><LockKeyhole size={28}/><b>Zatím nemáš žádný credential</b><span>Dokonči kurz a slož závěrečný test s výsledkem alespoň 80 %.</span></div>}<div className="academy-credential-note"><Sparkles size={15}/> Každý úspěšný kurz přidá +5 % k herním odměnám za zakázky, maximálně +25 %. Nejde o skutečné peníze ani externě uznávanou certifikaci.</div></div>}
    {notice&&<div className="academy-notice">{notice}<button onClick={()=>setNotice('')}>×</button></div>}
  </div>;
}
