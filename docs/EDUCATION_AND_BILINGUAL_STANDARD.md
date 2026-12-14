# Školní a profesionální vzdělávací standard / Academic & Professional Training Standard

**Status:** návrhový standard pro další vývoj  
**Jazyky / Languages:** čeština (CS) a angličtina (EN) — plnohodnotné, rovnocenné jazykové verze.

## 1. Cíl / Mission

Script Kiddies má být použitelný jako praktická výuková pomůcka pro střední a vysoké školy, kyberbezpečnostní akademie, rekvalifikační programy a interní firemní školení.

The game must be suitable as a hands-on teaching platform for secondary and higher education, cybersecurity academies, career-transition programmes and internal corporate training.

Nejde o pouhou lokalizaci UI. Každý vzdělávací prvek musí mít odborně zpracovaný český i anglický obsah: výklad, terminologii, instrukce, nápovědu, scénáře, výstupy nástrojů, hodnoticí rubriky, reporty a obranné postupy.

This is not UI-only localization. Every learning element must have professionally authored Czech and English content: explanations, terminology, instructions, hints, scenarios, tool output, assessment rubrics, reports and defensive procedures.

## 2. Jazyková rovnocennost / Language parity

- Čeština a angličtina jsou primární jazyky první třídy; žádný jazyk nesmí být neúplný fallback.
- Jazyk lze změnit kdykoliv bez ztráty postupu, rozpracovaných poznámek nebo reportů.
- Přepnutí jazyka zachová technické identifikátory, příkazy, názvy protokolů, kód, HTTP hlavičky, názvy polí a doslovné výstupy, pokud by jejich překlad změnil technický význam.
- Každý modul má stabilní ID a samostatné CS/EN textové zdroje.
- Terminologie používá schválený slovník. Při prvním výskytu lze uvést český termín i anglický originál, např. „eskalace oprávnění (privilege escalation)“.
- Obsahové verze jsou verzované; změna české verze musí vyvolat kontrolu parity anglické verze a naopak.
- Strojový překlad nesmí být jediným podkladem pro odborný obsah. Technické příklady a bezpečnostní doporučení vyžadují odbornou revizi.
- Lokalizují se také chyby, prázdné stavy, validace, klávesové zkratky, přístupnost, tisk a export.

## 3. Školní režim / Classroom mode

### Role

- **Student:** plní přidělené laboratoře, vede vlastní notebook, vytváří reporty a vidí vlastní výsledky.
- **Učitel / Instructor:** vytváří třídy, přiřazuje moduly, nastavuje termíny a nápovědu, sleduje pokrok a hodnotí reporty.
- **Správce / Administrator:** spravuje uživatele, licence, jazykové balíčky a konfiguraci instance.

### Požadované funkce

- Učební skupiny, kurzy, moduly, úkoly a termíny.
- Reprodukovatelné laboratorní snapshoty a reset pro celou skupinu nebo jednotlivce.
- Individuální a týmové scénáře s jasně definovanými rolemi.
- Učitelský pohled na dokončení kroků, skóre, čas, nápovědy, kvalitu důkazů a typické chyby.
- Export výsledků do CSV/JSON a tisknutelného hodnocení; osobní údaje minimalizovat.
- Rubriky s komentářem učitele a možností ruční korekce automatického hodnocení.
- Offline nebo lokální školní nasazení jako dlouhodobý cíl; žádná závislost na veřejných útočných cílech.
- Přístupnost: ovládání klávesnicí, čtečky obrazovky, kontrast, titulky a respektování redukovaného pohybu.

## 4. Struktura kurzu / Course structure

Každý kurz má definované:

1. Cílovou skupinu a předpokládané znalosti.
2. Měřitelné výsledky učení.
3. Teoretický základ a slovník pojmů.
4. Laboratorní topologii, účty, aktiva a pravidla scope.
5. Úlohy od vedeného postupu po samostatné řešení.
6. Očekávané důkazy a kritéria potvrzení nálezu.
7. Obrannou část a ověření opravy.
8. Povinný profesionální report.
9. Bodovací rubriku a minimální standard úspěšnosti.
10. Rozšiřující úkoly a doporučené studijní zdroje.

### Úrovně

- **L1 — Základy:** terminál, síťové principy, HTTP, identity, práce s důkazy.
- **L2 — Junior pentester:** metodika, recon, enumerace, běžné web/API chyby a reportování.
- **L3 — Samostatný pentester:** komplexní řetězce v laboratorním prostředí, ověřování dopadu, false positives a retest.
- **L4 — Specializace:** Active Directory/Kerberos, cloud, interní síť, aplikace, forenzní analýza a Purple Team.
- **L5 — Profesionální praxe:** plánování zakázky, scope, pravidla testu, komunikace s klientem, řízení rizik, závěrečný report a prezentace nálezů.

Úroveň není odemykána pouhým XP. Hráč musí prokázat požadované kompetence.

## 5. Kompetenční mapa / Competency framework

Hráč se učí a prokazuje:

- Scope management, Rules of Engagement a bezpečnou komunikaci.
- Reconnaissance, asset discovery a enumeraci.
- Web/API testování a řízení identity/autorizace.
- Síťové protokoly a analýzu provozu.
- Windows, Linux, Active Directory a Kerberos.
- Bezpečné používání nástrojů a interpretaci jejich výstupů.
- Analýzu zdrojového kódu a konfigurace.
- Evidence handling, reprodukovatelnost a práci s nejistotou.
- Hodnocení dopadu a prioritizaci rizik.
- Report writing, remediation, retest a regression testing.
- Detekci, monitoring a incident response.

## 6. Povinný standard laboratorní lekce / Lab lesson standard

Každá lekce musí mít českou i anglickou verzi těchto částí:

| Část | Požadovaný výstup |
|---|---|
| Kontext | Fiktivní klient, cíl, pravidla a scope |
| Příprava | Topologie, účty, předpoklady a reset |
| Teorie | Princip, protokol, datový tok a terminologie |
| Průzkum | Příkazy a interpretace výsledků |
| Ověření | Bezpečná reprodukce v lokálním fixture labu |
| Analýza | Dopad, omezení, false positives |
| Evidence | Request/response, logy, screenshoty a metadata |
| Obrana | Root cause, oprava, konfigurace a detekce |
| Retest | Původní test po opravě a regresní ověření |
| Report | Strukturovaný nález podle profesionální šablony |
| Reflexe | Co hráč zjistil, co zůstává nejisté a co by testoval dál |

## 7. Hodnocení / Assessment

Doporučená výchozí rubrika:

| Kompetence | Body |
|---|---:|
| Scope a metodika | 10 |
| Technická správnost | 25 |
| Kvalita a reprodukovatelnost důkazů | 15 |
| Analýza dopadu a nejistoty | 15 |
| Profesionální report | 15 |
| Obrana a návrh opravy | 10 |
| Retest a regresní ověření | 10 |
| **Celkem** | **100** |

Automatické hodnocení musí být vysvětlitelné: student i učitel vidí, za co byly body uděleny nebo odečteny. Učitel může hodnocení upravit s komentářem. Bezpečnostní porušení scope se vyhodnocuje samostatně a nesmí být skryto v průměrném skóre.

## 8. Reportovací standard / Professional reporting

Report Builder musí podporovat CS i EN šablony a obsahovat:

- Executive summary / Shrnutí pro vedení.
- Finding title / Název nálezu.
- Asset, endpoint, environment and scope / Aktivum, endpoint, prostředí a rozsah.
- Severity, CVSS version, vector and rationale / Závažnost, verzi CVSS, vektor a zdůvodnění.
- Preconditions and privileges / Předpoklady a potřebná oprávnění.
- Reproduction steps / Reprodukční kroky.
- Expected vs actual result / Očekávaný a skutečný výsledek.
- Evidence and timestamps / Důkazy a časové údaje.
- Impact and limitations / Dopad a omezení závěru.
- Root cause / Příčina.
- Remediation / Doporučená oprava.
- Retest result / Výsledek opakovaného testu.
- References and appendices / Zdroje a přílohy.

Citlivé hodnoty musí být před exportem redigovatelné. Export nesmí automaticky obsahovat skutečná hesla, tokeny ani jiné tajné údaje.

## 9. Kvalita a governance obsahu / Content governance

- Obsah má vlastníka, autora, recenzenta, verzi a datum poslední odborné kontroly.
- Každý technický modul má zdroje a odkazy na standardy nebo primární dokumentaci.
- Změny protokolů a nástrojů se kontrolují v rámci pravidelného content review.
- Příklady příkazů se testují proti verzi laboratorního runtime, pro kterou jsou určeny.
- Český odborný korektor kontroluje terminologii; technický reviewer ověřuje přesnost obou jazykových verzí.
- Každá lekce má automatické testy fixture výsledků, resetu, evidence a hodnocení.
- Učební obsah nesmí zaměňovat simulovaný výstup za výsledek skutečného nástroje.

## 10. Bezpečnost a etika / Safety and ethics

Výuka může jít do technické hloubky, ale její praktické vykonávání probíhá proti izolovaným, záměrně zranitelným cílům. Lab runtime nesmí mít neřízený egress ani přístup k hostitelským zdrojům. Žádný scénář nesmí vyžadovat testování cizího systému bez autorizace. Hráč se učí respektovat scope, pravidla zakázky, minimalizaci dopadu a bezpečné zacházení s daty.

The curriculum may teach deep technical detail, but practical execution takes place against isolated, intentionally vulnerable targets. The lab runtime must not have uncontrolled egress or host access. No scenario may require testing a third-party system without authorization. Students learn scope discipline, rules of engagement, impact minimization and safe evidence handling.

## 11. Definition of Done pro školní kvalitu

Produkt nelze označit za školní/profesionální vydání, dokud:

- CS a EN pokrývají 100 % uživatelských a výukových toků daného vydání.
- Každý vydaný modul splňuje povinnou strukturu lekce.
- Každý útočný modul má obrannou část a retest.
- Každá mise je deterministická, resetovatelná a automaticky testovaná.
- Report Builder zachová vazbu mezi nálezem a důkazy.
- Učitelský režim umí přiřadit úlohu a vyhodnotit výsledek.
- Student může dokončit celý workflow bez ručního zásahu vývojáře.
- Bezpečnostní testy potvrzují izolaci od hostitelského OS a veřejného internetu.
- Proběhne uživatelská zkouška s vyučujícími a studenty a opraví se zjištěné bariéry.
- Dokumentace, instalace, zálohování a reset školní instance jsou popsány v češtině i angličtině.

## 12. Realizační pořadí

1. Stabilizace současného notebooku a audit existujících simulátorů.
2. Společný datový model lekcí, akcí, důkazů, reportů a hodnocení.
3. Jazykové balíčky CS/EN a kontrola úplnosti překladů.
4. End-to-end web/API lab: HTTP, IDOR/BOLA, SQLi, oprava, retest.
5. Profesionální notebook a report builder.
6. Blue Team telemetrie a učitelské hodnocení.
7. AD/Kerberos lab s autentizačními událostmi a obrannými scénáři.
8. Školní režim, export výsledků, přístupnost a lokální nasazení.
9. Pilotní kurz s učiteli a studenty, měření výsledků a iterace.
