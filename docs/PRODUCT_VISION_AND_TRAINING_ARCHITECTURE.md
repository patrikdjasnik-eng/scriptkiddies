# Script Kiddies — produktová vize a návrh tréninkového ekosystému

> Cíl: bezpečně přenést co největší část praktického učení pentestera do reprodukovatelného, offline-first herního prostředí. Nejde o simulaci klikáním, ale o výuku pracovních postupů, technického uvažování a profesionálních výstupů.

## Produktové principy

1. **Dovednost před XP.** XP se udělují za správné rozhodnutí, reprodukovatelný důkaz, kvalitní analýzu, opravu a retest — ne za spuštění příkazu.
2. **Útok a obrana tvoří jeden celek.** Každý útočný modul musí obsahovat detekci, mitigaci, bezpečnou opravu a ověřovací test.
3. **Věrnost bez neomezeného dosahu.** Učíme reálné koncepty, syntax, metodiku a interpretaci výsledků, ale technické cíle a síťové efekty zůstávají uvnitř izolovaného sandboxu.
4. **Žádný falešný úspěch.** Hra nesmí tvrdit, že proběhl reálný scan, exploit nebo container, pokud pouze přehrála text. UI vždy označí simulovaný výsledek.
5. **Stejný workflow jako v praxi.** Scope → recon → enumerace → ověření → analýza dopadu → evidence → report → remediation → retest.
6. **Přístupnost bez zjednodušování reality.** Začátečník dostane vysvětlení a nápovědu; pokročilý hráč může postupovat bez vodítek a musí obhájit závěry.

## Herní smyčka

- Přijmout zakázku a přečíst pravidla programu, scope, out-of-scope aktiva a omezení.
- Připravit pracovní stanici a ověřit identitu, síťové prostředí a dostupné nástroje.
- Prozkoumat fiktivní infrastrukturu a vytvořit plán testování.
- Provést laboratorní testy proti konkrétním zranitelným fixture službám.
- Zaznamenat příkazy, vstupy, výstupy, čas, cílový asset a kontext do evidence.
- Vyhodnotit skutečný dopad; odlišit indikátor, potvrzenou zranitelnost a false positive.
- Vypracovat report a odevzdat jej fiktivnímu klientovi.
- Přepnout do Blue/Purple části: prohlédnout telemetrii, vytvořit detekci a navrhnout opravu.
- Nasadit opravu ve virtuálním prostředí a provést retest/regression test.

## Technická architektura

### 1. Game Shell / RabbitOS

Desktop musí působit jako pracovní notebook, nikoliv jako sada izolovaných formulářů. Aplikace se otevírají v oknech, mají taskbar, stavové indikátory, notifikace, přepínání ploch a konzistentní ovládání. Mobilní zobrazení musí zachovat použitelnost, nikoliv pouze zmenšit desktop.

### 2. Lab Runtime

Oddělit herní UI od výpočetního jádra. Runtime přijímá strukturované akce a vrací typované výsledky. Každý lab má vlastní fixture data, stav, síťovou topologii, identitu a pravidla. Výchozí režim je deterministický a offline.

Doporučené kontrakty:
- `LabDefinition`: metadata, cíle, předpoklady, learning outcomes, povolené akce.
- `LabState`: účty, služby, soubory, databáze, síť, logy a stav opravy.
- `LabAction`: typovaná akce hráče, parametry a kontext.
- `LabObservation`: výsledek, artefakty, log eventy a vysvětlení.
- `EvidenceRecord`: neměnný záznam s časem, cílem, příkazem, výsledkem a hashem obsahu.
- `AssessmentResult`: hodnocení technické správnosti, důkazů, dopadu, reportu a obrany.

### 3. Virtual notebook applications

Notebook je centrální nástroj hráče a musí sdílet stav napříč aplikacemi:
- Terminal: příkazy, historii, tab completion, help, working directory, pipes/quoting v podporovaném rozsahu a čitelné chybové stavy.
- File Manager: adresáře, soubory, metadata, evidence a export reportů.
- Code Editor: editace skriptů, syntax highlighting, spuštění pouze v sandbox interpreteru, diff a ukládání.
- Browser: fiktivní webové aplikace, HTTP request/response inspector, cookies, headers a API konzole.
- Proxy / HTTP Client: historie požadavků, editace requestů, porovnání odpovědí a bezpečné replay pouze do lab fixture.
- Database Client: schéma, tabulky, testovací data, query editor a transakční reset.
- Directory / Identity Console: doména, uživatelé, skupiny, SPN, politiky, tickets jako syntetické objekty a audit události.
- Packet Analyzer: syntetické PCAP/flow záznamy, filtry a časová osa.
- Log Explorer / SIEM: události, korelace, detekční pravidla a alerty.
- Notes & Report Builder: poznámky, šablony, PoC, CVSS odůvodnění a export.
- System Monitor: CPU/RAM/disk a stav pouze virtuální infrastruktury.

### 4. Bezpečnostní hranice

- Žádné implicitní odchozí síťové požadavky z lab runtime.
- Žádný přístup k hostitelským souborům, procesům, účtům, síťovým rozhraním ani Docker socketu.
- Domény a adresy jsou fiktivní/reservované; router labu odmítá cíle mimo allowlist.
- Všechny payloady se vykonávají proti lokálním fixture implementacím, ne proti veřejným službám.
- Příkazy, které nejsou implementované, vrací explicitní `command not supported`; nikdy se nepředávají shellu hostitele.
- Exportované skripty jsou výukové artefakty; jejich spuštění mimo hru vyžaduje samostatné vědomé rozhodnutí uživatele.
- Lab reset obnoví databáze, účty, logy, síť a stav zranitelností do známého snapshotu.

## Povinná struktura každého útočného modulu

Každá technika musí mít:
1. Learning outcomes a předpoklady.
2. Scope, pravidla a bezpečnostní omezení.
3. Topologii a popis fiktivního cíle.
4. Recon a enumeraci.
5. Technický princip a laboratorní reprodukci.
6. Vysvětlení request/response, protokolu, datového toku nebo identity.
7. Důkaz a posouzení dopadu.
8. False-positive scénáře a limity závěru.
9. Detekční signály a logy.
10. Mitigaci a bezpečnou opravu v kódu/konfiguraci.
11. Retest a regresní test.
12. Profesionální report a hodnoticí rubriku.

## Prioritní výukové moduly

| Priorita | Modul | Praktická část | Obrana a validace |
|---|---|---|---|
| P0 | HTTP, scope, recon | request/response, DNS fixture, port/service inventory | scope enforcement, audit trail |
| P0 | IDOR/BOLA | dva syntetické účty, objektová autorizace | server-side ownership checks, regression test |
| P0 | SQL injection | záměrně zranitelný katalog a fixture DB | parametrizované dotazy, least privilege, retest |
| P0 | Report writing | evidence, reprodukce, dopad a CVSS | kvalita důkazů a opravy |
| P1 | XSS/CSRF | bezpečný browser fixture a session model | output encoding, CSP, CSRF token/SameSite |
| P1 | SSRF | mock URL fetcher bez skutečného egressu | allowlist, DNS/IP kontrola, redirect policy, egress deny |
| P1 | Kerberos / AD | syntetická doména, uživatelé, SPN, tickets a event logy | AES, managed service accounts, gMSA, privilegia, detekce |
| P1 | Linux/Windows privilege boundaries | simulované identity, ACL, služby a capabilities | hardening a audit |
| P2 | Network / PCAP | syntetické pakety, DNS, SMB, TLS | segmentation, monitoring, detection |
| P2 | Cloud/IAM | fiktivní role, policy a storage | least privilege, policy validation |
| P2 | Incident response | timeline, endpoint a identity artefakty | containment, eradication, recovery |

## SQL Injection — požadovaný rozsah

- Rozlišit syntaktickou chybu, chování aplikace, potvrzenou injection a false positive.
- Učit kontexty parametrů, typy vstupů a dopad na důvěrnost/integritu/dostupnost.
- Umožnit laboratorní ověření proti fixture databázi, včetně bezpečných ukázkových dotazů.
- Evidence musí zachytit původní request, změněný parametr, odpověď a reprodukční podmínky.
- Obrana: parametrizované dotazy, bezpečný ORM usage, omezený DB účet, chybové zprávy bez interních detailů.
- Hráč musí upravit demonstrační kód nebo konfiguraci a prokázat, že původní test již nefunguje a legitimní dotaz stále funguje.

## Kerberos / Active Directory — požadovaný rozsah

- Syntetická doména s DC, klienty, uživateli, skupinami, service accounts, SPN a politikami.
- Model autentizace Kerberos: AS-REQ/AS-REP, TGS-REQ/TGS-REP, tickets, lifetime, delegation a pre-auth.
- Laboratorní scénáře AS-REP Roasting a Kerberoasting nad uměle vytvořenými účty a syntetickými hashi/tickety.
- Pass-the-Ticket a delegace pouze jako simulace práce s laboratorními objekty; žádná manipulace s hostitelskými přihlašovacími údaji.
- Blue Team část: korelace událostí, neobvyklé požadavky na service tickets, slabé šifrování, účty bez pre-auth a změny privilegovaných skupin.
- Obrana: silná náhodná hesla service accounts, gMSA, AES, omezení delegace, privilegované účty, audit a pravidelná rotace.
- Hodnocení musí vyžadovat vysvětlení příčiny a interpretaci logů, nikoliv jen nalezení „správného“ tlačítka.

## Reporting a hodnocení

Report Builder musí podporovat:
- Název a stručné shrnutí nálezu.
- Asset, endpoint, prostředí a scope.
- Závažnost a odůvodnění CVSS (verze a vektor).
- Předpoklady a oprávnění.
- Reprodukční kroky s přesnými vstupy a očekávaným/skutečným výsledkem.
- Bezpečný PoC a důkazy s redakcí citlivých údajů.
- Dopad na důvěrnost, integritu a dostupnost.
- Root cause a doporučenou opravu.
- Retest a regresní test.
- Export Markdown/JSON; PDF až po zavedení stabilního report modelu.

Rubrika (100 bodů): metodika/scope 10, technická správnost 25, kvalita důkazů 15, vyhodnocení dopadu 15, report 15, obrana 10, retest 10. Critical safety violation znamená zastavení scénáře a nulové skóre bezpečnostní části.

## Grafický směr

- Vizuální identita RabbitHollow: tmavý grafit, inkoustová modrá, tlumená fialová a jasné stavové barvy pouze pro důležité signály.
- Notebook má vypadat jako soudržný desktop OS: skutečná hierarchie oken, title bary, taskbar, aktivní okno, systémové notifikace, stav sítě a napájení.
- Každá aplikace má konzistentní toolbar, prázdné/loading/error/success stavy a čitelné tabulky.
- Terminál, editor, HTTP inspector, AD konzole a SIEM mají vlastní funkční vizuální identitu, ale sdílejí spacing, typografii, rádiusy a barvy.
- Vyhnout se generickým AI dashboardům, přehnaným glow efektům a dekorativním grafům bez dat.
- Responsivní režim: desktop = více oken; tablet = přepínání panelů; mobil = jedna aktivní aplikace, bottom navigation a ovládání vhodné pro dotyk.
- Přístupnost: kontrast, focus states, klávesnice, srozumitelné štítky a žádná informace sdělená pouze barvou.

## Akceptační kritéria

- Každá mise je dokončitelná bez obcházení UI a má deterministický reset.
- Hráč může dokončit celý workflow od scope po retest.
- Každý výsledek nástroje vzniká z lab runtime a je dohledatelný v evidenci.
- Útoky nekomunikují s internetem a nepřistupují k hostitelskému OS.
- Každá útočná technika má odpovídající obranný modul a test účinnosti opravy.
- Report lze exportovat a znovu načíst bez ztráty evidence.
- UI rozlišuje simulaci od reálného vykonání.
- Build, typové kontroly a automatické testy musí projít před označením verze za produkční.

## Doporučené pořadí realizace

1. Stabilizovat současný notebook a oddělit UI, lab runtime, data a persistence.
2. Zavést společný model misí, akcí, důkazů, reportů a hodnocení.
3. Dokončit File Manager, editor, terminál a sdílený workspace.
4. Vybudovat realistický HTTP/API lab a SQLi/IDOR scénáře.
5. Vybudovat Report Builder a grading engine.
6. Přidat Blue Team log pipeline a detekce.
7. Přidat AD/Kerberos lab.
8. Rozšířit síťové, cloudové a forenzní scénáře.
9. Zlepšit grafiku a responzivitu po stabilizaci komponent, ne izolovanými dekorativními úpravami.
