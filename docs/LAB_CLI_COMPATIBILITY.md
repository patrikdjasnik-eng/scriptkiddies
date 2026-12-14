# Stav kompatibility laboratorních CLI nástrojů

„Podporováno“ znamená implementované chování v laboratorním enginu, nikoli plnou kompatibilitu upstream programu.

## Stavové definice

- **Implemented** — argument se validuje a má pozorovatelný účinek.
- **Limited** — argument se přijme, ale význam je omezen na fixture metadata.
- **Rejected** — engine vrátí explicitní chybu; argument se nikdy nepředává hostitelskému shellu.
- **Not integrated** — funkce není napojena na sdílený workspace.

## Nmap — BH-LAB engine 7.99

| Oblast | Implementovaný rozsah | Omezení |
|---|---|---|
| Scan type | -sS, -sT, -sU | Fixture lookup; žádné pakety; jeden typ na běh. |
| Service/OS | -sV, -O | Předpřipravená metadata, nikoli aktivní fingerprinting. |
| Port selection | -p, -p-, seznamy, rozsahy, -F, --top-ports | -p- vrací jen fixture porty; --top-ports je číselný filtr, ne popularity DB. |
| Output | Textové řádky s port/state/service/version/reason | -o* odmítnuto; použij Evidence registry. |
| Other | -Pn, -n, --open, --reason, -T0..5, -v/-vv, --version-intensity, help, -V | Některé volby jsou pouze metadata výstupu. |

## sqlmap — BH-LAB engine 1.9

| Oblast | Implementovaný rozsah | Omezení |
|---|---|---|
| Target | -u/--url, allowlist hostů, fixture path | Zranitelný je pouze catalog.greencart.test/item?id=... |
| Parameter | -p, query string, POST body | Parametr musí existovat. |
| Request context | --method, --data, --cookie, --headers | Validace a záznam; žádný HTTP request se neodesílá. |
| Detection | --level, --risk, --technique, --dbms | Level/risk validace bez změny fixture payload coverage; DBMS je MySQL. |
| Enumeration | --current-db, --banner, --tables, --columns, --dump, --batch | Statický katalog a syntetická data. |

## Povinné pravidlo synchronizace

Přítomnost argumentu v --help není důkaz plné kompatibility. Před rozšířením manuálu musí být implementace, validační chování a ověřovací scénář změněny společně. Nepodporované argumenty musí zůstat explicitně odmítnuté.


## Zbývající katalog — dosud bez plného compatibility auditu

Následující příkazy zůstávají v dosavadních handlerech notebooku nebo používají omezené fixture výstupy. Nejsou tímto dokumentem certifikovány jako plnohodnotné reimplementace upstream nástrojů:

| Skupina | Příkazy | Další požadovaná práce |
|---|---|---|
| DNS / OSINT | dig, whois, nslookup, ipconfig | Parser argumentů, typy DNS záznamů, realistické odpovědi, chybové stavy, evidence. |
| Web / HTTP | curl, gobuster, nikto | Sdílené HTTP request/response objekty, metody, hlavičky, cookies, status kódy, enumerace a explicitní limity. |
| TLS / infrastruktura | testssl, docker | Strukturované TLS findings a virtuální container lifecycle bez host Docker socketu. |
| Detection | yara | Parser pravidel, syntetické artefakty, match metadata a false-positive scénáře. |
| Password auditing | john, hashcat | Validace módů, formátů hashů, wordlistů a deterministické synthetic dataset výsledky. |
| Forensics | strings, sha256sum, exiftool, volatility | Sdílený virtuální filesystem, metadata artefaktů, hashování obsahu a verifikované fixture memory/disk obrazy. |
| Evidence / reporting | evidence, report | Jednotný neměnný evidence model, provenance, report schema, export a retest vazby. |
| Shell / filesystem | help, Get-Command, apropos, man, whoami, pwd, ls, Get-Content, New-Item, Set-Content, Remove-Item | Jednotný parser, virtuální filesystem, bezpečné cesty, historie, exit status a konzistentní help/man metadata. |

Každý řádek vyžaduje samostatný testovací balíček a manuál synchronizovaný s implementací. Dokud to není hotové, zůstává stav **legacy / limited fixture**, nikoli full compatibility.

## Zbývající propojení notebooku

Hotové propojení v tomto pracovním bloku:
- Terminál při příkazu evidence add vytváří strukturovaný laboratorní záznam.
- RDN může připojit vybraný záznam podle ID a zobrazit jeho původ, příkaz a zachycený výstup.
- Report lifecycle podporuje NEW, TRIAGED, NEEDS_INFO, ACCEPTED, DUPLICATE a RESOLVED s kontrolou povolených přechodů.

Dosud nedokončené integrační vazby:
- Browser ↔ HTTP Proxy ↔ curl/sqlmap musí sdílet requesty, cookies, sessions a odpovědi.
- Target App ↔ Database Client ↔ SQLMap musí sdílet stejnou fixture databázi a transakční reset.
- Síťové nástroje ↔ Packet Analyzer musí sdílet generované flow/packet události.
- Systémy ↔ SIEM musí sdílet typované log eventy a detekční pravidla.
- File Manager ↔ Code Editor ↔ Terminal musí pracovat nad jedním virtuálním filesystemem.
- Report Builder musí čerpat z evidence, findings, mitigací a retestů bez ručního přepisování.

**Release gate:** nový PR pro celý ekosystém se otevře až po dokončení těchto integrací, auditu zbývajících nástrojů, testech, úspěšném TypeScript/Vite buildu a ověření desktopového i mobilního workflow.
