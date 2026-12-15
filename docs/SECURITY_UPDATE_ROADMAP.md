# Script Kiddies — bezpečnostní update plán

> Stav: návrh dalšího vývoje po revizi současného README, hlavní komponenty pracovního prostředí a dostupného katalogu misí/nástrojů. Všechny cíle, účty, logy, odpovědi a síťové aktivity zůstávají syntetické a lokální.

## Principy, které zachováme

- Hra je výuková simulace, nikoli skutečný pentestovací nástroj.
- Každá mise musí mít jasný scope, fiktivní cíle, reprodukovatelné fixture odpovědi a bezpečné důkazy.
- Nástroj nesmí potichu přejít ze simulace do skutečného OS, sítě, Wi-Fi nebo kontejnerového runtime.
- Výstup musí rozlišovat potvrzený nález, indikátor, hypotézu a falešně pozitivní výsledek.
- Hráč se učí ověřovat dopad a psát kvalitní report, ne jen spouštět příkazy.

## Priorita P0 — důvěryhodné jádro simulace

1. **Scope Guard**
   - Jednotný registr povolených fiktivních hostů, cest, účtů a služeb pro každou misi.
   - Příkaz mimo scope vrátí vysvětlení a bezpečný auditní záznam.
   - Testy pro URL normalizaci, subdomény, porty, redirecty a aliasy.
2. **Sdílený laboratorní stav**
   - Browser, HTTP proxy, curl/HTTPie, Burp-like viewer a SQLi lab sdílí jeden request/response model.
   - Target App, API klient, DB viewer a SQLi lab sdílí jednu syntetickou databázi.
   - Síťové nástroje, packet analyzer a SIEM sdílí stejné časové značky a události.
3. **Evidence chain**
   - Každý důkaz dostane ID, čas, zdroj, misi, hash a vazbu na konkrétní krok.
   - Změna fixture po vytvoření důkazu musí být viditelná.
   - Report nesmí vydávat simulovaný výstup za reálný provoz.

## Priorita P1 — technicky hlubší bezpečnostní laboratoře

4. **Web/API Business Logic**
   - IDOR/BOLA mezi syntetickými účty a rolemi.
   - Mass assignment, chybné workflow stavy, race-condition demonstrace v deterministickém simulátoru.
   - Rate-limit, session lifecycle, token scope a chyby autorizace.
5. **Injection a parsery**
   - SQLi: rozdíl mezi chybovou, boolean, time-based a union indikací; databázové logy a oprava parametrizovanými dotazy.
   - XPath/NoSQL/command injection jako izolované výukové fixture scénáře.
   - Path traversal, CRLF/header injection a SSRF s bezpečným modelováním parserů a síťových hranic.
6. **Cloud a identita**
   - IAM policy misconfiguration, veřejné objekty, metadata exposure a chybné trust vztahy.
   - OAuth/OIDC redirect a scope chyby, JWT validace a rotace klíčů na testovacích tokenech.
7. **Kryptografie a AI security**
   - Chybné ukládání tajemství, slabé konfigurace, podpisy a bezpečná správa klíčů na syntetických datech.
   - AI prompt injection, únik kontextu, tool-permission boundary a retrieval poisoning v lokálním mock agentovi.
   - Rozlišit modelovou chybu, chybu orchestrace a chybu oprávnění nástroje.

## Priorita P2 — Blue/Purple Team a deception

8. **Threat hunting**
   - Normalizované Windows/Linux/auth/web/API logy, korelace událostí a časová osa.
   - Sigma-like pravidla, detekční testy, potlačení šumu a vysvětlení false positive.
9. **Honeypot a deception lab**
   - Fiktivní SSH/web/API služby, decoy soubory a kanárkové tokeny pouze uvnitř lokální simulace.
   - Události: skenování, enumerace, pokusy o přihlášení, čtení decoy dat a laterální pohyb jako syntetické scénáře.
   - Každá událost má vysvětlit, co lze vyvodit a co z ní vyvodit nelze.
10. **Incident response**
    - Evidence preservation, timeline, containment rozhodnutí, eradication a recovery.
    - Propojit nálezy z Red Team misí s detekčními pravidly Blue Teamu.

## Priorita P3 — kvalita produktu a výuky

11. **Report Builder**
    - Strukturovaný report s reprodukcí, dopadem, důkazem, CVSS odůvodněním a mitigací.
    - Kontrola kvality: chybějící kroky, citlivá data, neprokázaný dopad a nepřiměřená závažnost.
12. **Knowledge Base**
    - Články propojené s konkrétními kroky misí a příkazy.
    - Vysvětlení syntaxe, parametrů, očekávaného výstupu a běžných chybných interpretací.
13. **Progrese**
    - Red/Blue/Purple mise sdílí stejné incidenty a artefakty.
    - Obtížnost roste podle analytické práce, ne podle množství příkazů.
14. **Testy a regresní ochrana**
    - Unit testy parserů, scope guardu, fixture enginů a persistence.
    - Integrační testy napříč Browser ↔ Proxy ↔ CLI, App ↔ DB ↔ SQLi, Network ↔ PCAP ↔ SIEM a Files ↔ Editor ↔ Terminal.
    - Build, asset budget a mobilní/desktop smoke test jako povinná kontrola PR.

## Doporučené pořadí realizace

| Pořadí | Balík | Výsledek |
|---|---|---|
| 1 | Scope Guard + bezpečnostní testy | žádný nástroj neopustí hranice mise |
| 2 | Sdílený HTTP a DB stav | nástroje pracují nad stejným laboratorním případem |
| 3 | Evidence chain + Report Builder | každý závěr lze dohledat a obhájit |
| 4 | Business Logic + injection labs | hlubší realistické Web/API scénáře |
| 5 | AI security + crypto lab | samostatné moderní výukové moduly |
| 6 | Threat hunting + deception | propojení útoku, telemetrie a detekce |
| 7 | UX, znalostní báze a regresní testy | ucelený vzdělávací produkt |

## Co zatím netvrdíme

- Nmap, SQLMap, Burp, Docker ani Wi-Fi nástroje nejsou v současné hře plnohodnotné upstream implementace.
- Simulované příkazy neodesílají skutečné pakety a nespouštějí hostitelské procesy.
- Žádný nový modul se nesmí prezentovat jako reálný bezpečnostní skener.
- Tato roadmapa je návrh další práce, nikoli potvrzení implementace nebo výsledků testů.
