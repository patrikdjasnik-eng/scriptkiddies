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
