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

## DNS / WHOIS — BH-LAB fixture engine

| Příkaz | Implementovaný rozsah | Omezení |
|---|---|---|
| ipconfig | Základní konfigurace, /all | Pouze čtení syntetického adaptéru; změnové volby jsou odmítnuty. |
| nslookup | A, AAAA, MX, NS, TXT, CNAME; -type; lokální resolver | Jen resolver.lab a 10.20.0.1; žádný skutečný DNS transport. |
| dig | Typ záznamu pozičně nebo -t, @resolver, -p 53, +short, +noall, +answer | Bez AXFR, trace, DNSSEC validace a skutečného UDP/TCP provozu. |
| whois | Čtyři fiktivní kořenové domény | Bez veřejných WHOIS serverů; neznámé domény jsou odmítnuty. |

Výsledky pocházejí z jednoho deterministického DNS inventáře sdíleného enginy. Neexistující jméno vrací NXDOMAIN; existující jméno bez požadovaného typu záznamu vrací prázdnou odpověď. Výstup nikdy nedokazuje dostupnost portu ani služby.

## Povinné pravidlo synchronizace

Přítomnost argumentu v --help není důkaz plné kompatibility. Před rozšířením manuálu musí být implementace, validační chování a ověřovací scénář změněny společně. Nepodporované argumenty musí zůstat explicitně odmítnuté.


## Web reconnaissance — BH-LAB fixture enginy

| Příkaz | Implementovaný rozsah | Omezení |
|---|---|---|
| gobuster | dir, -u, -w common.txt/web-small.txt, -x txt/php, -s status codes | Známé cesty v lokálním inventáři; žádné HTTP requesty, vlastní wordlisty, vhost/DNS režim, threads, proxy nebo output files. |
| nikto | -h/-host, -Display 1..4 | Kurátorovaný profil hostu; bez živých sond, pluginů, tuning, auth, proxy a exportu. |

Oba příkazy používají společný allowlist webových hostů a URL parser. Externí cíle, neznámé volby, nepodporované slovníky a cesty mimo kořen URL jsou odmítnuty. Výsledky jsou lokální fixture data, nikoli výsledek živého skenu. Manuál: `docs/WEB_RECON_PRACTICAL_MANUAL_CS.md`.

## Zbývající katalog — dosud bez plného compatibility auditu

Následující příkazy zůstávají v dosavadních handlerech notebooku nebo používají omezené fixture výstupy. Nejsou tímto dokumentem certifikovány jako plnohodnotné reimplementace upstream nástrojů:

| Skupina | Příkazy | Další požadovaná práce |
|---|---|---|
| DNS / OSINT | dig, whois, nslookup, ipconfig | Parsované fixture enginy jsou zapojené; zbývá rozšířit síťové události a sdílení s Packet Analyzerem. Bez skutečných DNS paketů, AXFR, DNSSEC validace a veřejného registru. Manuál: DNS_RECON_PRACTICAL_MANUAL_CS.md. |
| Web / HTTP | curl, gobuster, nikto | Gobuster dir a Nikto mají parsované fixture enginy; curl je zatím samostatný fixture handler. Sdílené HTTP request/response objekty, cookies a sessions zůstávají nedokončené. Manuál: WEB_RECON_PRACTICAL_MANUAL_CS.md. |
| TLS / infrastruktura | testssl, docker | testssl čte allowlistované TLS profily, --fast a --warnings; bez handshake. Docker podporuje ps [-a], images, run [-d] [--name], start/stop/rm nad sdíleným lokálním fixture stavem; bez daemonu, volumes, host portů a procesů. Manuály: TESTSSL_PRACTICAL_MANUAL_CS.md, DOCKER_LAB_PRACTICAL_MANUAL_CS.md. |
| Detection | yara | Fixture matcher podporuje lab-rules.yar, -s a allowlist logs/ a konkrétních vzorků. Nejde o parser YARA gramatiky ani filesystem scanner. Manuál: YARA_PRACTICAL_MANUAL_CS.md. |
| Password auditing | john, hashcat | Pouze --show nad vestavěným syntetickým datasetem; John filtr --format raw-sha256/bcrypt, Hashcat -m 1400/3200. Žádný cracking, wordlist, GPU ani vlastní soubory. Manuál: PASSWORD_AUDIT_PRACTICAL_MANUAL_CS.md. |
| Forensics | strings, sha256sum, exiftool, volatility | Sdílený virtuální filesystem, metadata artefaktů, hashování obsahu a verifikované fixture memory/disk obrazy. |
| Evidence / reporting | evidence, report | evidence add/list/show používá lokální strukturovaný registry s limity a simulated provenance; Bounty Hub připojuje ID a znovu je validuje. report draft/validate zůstává herním checklistem; export, podpisy, hash-chain a plný retest workflow nejsou hotové. Manuál: EVIDENCE_REGISTRY_PRACTICAL_MANUAL_CS.md. |
| Shell / filesystem | help, Get-Command, apropos, man, whoami, pwd, ls, Get-Content, New-Item, Set-Content, Remove-Item | Jednotný parser, virtuální filesystem, bezpečné cesty, historie, exit status a konzistentní help/man metadata. |

Každý řádek vyžaduje samostatný testovací balíček a manuál synchronizovaný s implementací. Dokud to není hotové, zůstává stav **legacy / limited fixture**, nikoli full compatibility.

## Zbývající propojení notebooku

Hotové propojení v tomto pracovním bloku:
- Terminál při příkazu evidence add vytváří strukturovaný laboratorní záznam.
- RDN může připojit vybraný záznam podle ID a zobrazit jeho původ, příkaz a zachycený výstup.
- Report lifecycle podporuje NEW, TRIAGED, NEEDS_INFO, ACCEPTED, DUPLICATE a RESOLVED s kontrolou povolených přechodů, historií stavů a odpovědí researchera na žádost o doplnění.

Dosud nedokončené integrační vazby:
- Browser ↔ HTTP Proxy ↔ curl/sqlmap musí sdílet requesty, cookies, sessions a odpovědi.
- Target App ↔ Database Client ↔ SQLMap musí sdílet stejnou fixture databázi a transakční reset.
- Síťové nástroje ↔ Packet Analyzer musí sdílet generované flow/packet události.
- Systémy ↔ SIEM musí sdílet typované log eventy a detekční pravidla.
- File Manager ↔ Code Editor ↔ Terminal musí pracovat nad jedním virtuálním filesystemem.
- Report Builder musí čerpat z evidence, findings, mitigací a retestů bez ručního přepisování.

**Release gate:** nový PR pro celý ekosystém se otevře až po dokončení těchto integrací, auditu zbývajících nástrojů, testech, úspěšném TypeScript/Vite buildu a ověření desktopového i mobilního workflow.
