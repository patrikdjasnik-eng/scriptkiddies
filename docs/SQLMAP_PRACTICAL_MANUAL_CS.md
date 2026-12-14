# sqlmap — praktický manuál RabbitHollow Lab

> BH-LAB sqlmap compatibility engine 1.9. Lokální deterministická HTTP/DB fixture; žádné skutečné HTTP požadavky ani SQL dotazy se neposílají.

## 1. K čemu sqlmap slouží

sqlmap automatizuje testování SQL injection v parametrech HTTP požadavků, klasifikaci chování a omezenou enumeraci databázových metadat. V reálném testu musíš mít výslovné oprávnění, přesný scope a bezpečné limity.

SQL injection vzniká, když aplikace neoddělí uživatelská data od SQL syntaxe. Obrana typicky používá parametrizované dotazy, bezpečné ORM API, omezený databázový účet a vhodné chybové zpracování.

Jediný záměrně zranitelný fixture endpoint je https://catalog.greencart.test/item?id=1. Zranitelný parametr je id. Jiný parametr vrátí negativní výsledek.

## 2. Ověření cíle a parametrů

    sqlmap -u "https://catalog.greencart.test/item?id=1"

- -u / --url: povinná cílová URL.
- -p id: explicitní výběr parametru.
- --data "id=1": syntetické POST tělo; pokud metoda není uvedena, použije se POST.
- --method GET nebo POST: explicitní metoda.
- Query string ?id=1: parametr GET.
- POST body id=1: parametr POST.

Před spuštěním si ověř scope, endpoint, vstupní parametr, metodu a oprávnění. Doména s koncovkou .test patří pouze do této fiktivní laboratoře.

## 3. Parametry requestu

| Volba | Význam v labu |
|---|---|
| -u / --url | Cílová URL. |
| -p | Vybere parametr v query nebo POST body. |
| --data | Syntetické POST tělo. |
| --method GET/POST | GET s --data je odmítnut; POST vyžaduje --data. |
| --cookie "session=demo" | Validuje jeden pár name=value; autentizaci neprovádí. |
| --headers "X-Lab: demo" | Validuje hlavičky Name: value; více řádků odděl novým řádkem. Nic se neodesílá. |

## 4. Detekční volby

| Volba | Význam |
|---|---|
| --level 1..5 | Validuje úroveň; v této verzi nemění počet ani sadu fixture testů. |
| --risk 1..3 | Validuje riziko; v této verzi nemění fixture payload coverage. |
| --technique BEUSTQ | Určuje syntetické testovací rodiny zobrazené ve výstupu. |
| --dbms=mysql | Potvrdí očekávaný DBMS. Fixture používá MySQL 8.0. |
| --batch | Zaznamená neinteraktivní režim; simulace nic nepotvrzuje. |

Zkratky technik:
- B — Boolean-based blind.
- E — Error-based.
- U — UNION query-based.
- S — Stacked queries.
- T — Time-based blind.
- Q — Inline queries.

Engine vypisuje syntetické indikátory pro zvolené techniky. Neprovádí skutečné payloady, SQL parser ani časové prodlevy.

## 5. Enumerace

| Volba | Výstup |
|---|---|
| --current-db | greencart_training |
| --banner | MySQL 8.0.36 (fixture) |
| --tables | products a training_orders |
| --columns | order_id, owner_alias, item_code, status |
| --dump | Potvrzení dvou syntetických řádků; plný obsah řádků engine nevypisuje. |

## 6. Praktické scénáře

### A. Základní detekce

    sqlmap -u "https://catalog.greencart.test/item?id=1"

U zranitelného parametru fixture vypíše test stability, dynamiky a syntetický indikátor SQL injection. Výsledek je simulovaný.

### B. Cílený parametr

    sqlmap -u "https://catalog.greencart.test/item?id=1" -p id --technique=BE --level=3 --risk=1

Explicitní -p odstraní nejednoznačnost. Level/risk se validují a vypíší, ale nemění fixture payload coverage.

### C. POST varianta

    sqlmap -u "https://catalog.greencart.test/item" --method=POST --data="id=1" -p id

Tělo je syntetické; žádný HTTP požadavek se neodesílá.

### D. Request kontext

    sqlmap -u "https://catalog.greencart.test/item?id=1" --cookie="session=demo" --headers="X-Lab: training"

Cookie a hlavičky se pouze validují a zaznamenají. Nepoužívají se k přihlášení.

### E. Enumerace

    sqlmap -u "https://catalog.greencart.test/item?id=1" --current-db --banner --tables --columns --dump --batch

Výpis pracuje s pevným katalogem a syntetickými daty.

### F. Negativní test

    sqlmap -u "https://catalog.greencart.test/item?category=books" -p category

Výsledek „no injectable behavior observed“ znamená pouze to, že chování nebylo potvrzeno v tomto fixture běhu. Není to důkaz bezpečnosti reálné aplikace.

## 7. Jak vyhodnotit nález

Profesionální závěr vyžaduje přesný request, reprodukovatelné rozdíly v odpovědi, typ databázového chování, realistický dopad a bezpečný důkaz. Samotný řádek „appears injectable“ nestačí.

Po laboratorním testu:
1. Ulož výsledek: evidence add sqli-catalog-id.
2. Připoj záznam v Rabbit Hollow Disclosure Network.
3. Prohlédni syntetické schéma v Database Clientu.
4. V Code Editoru nahraď dynamické skládání SQL parametrizovaným dotazem.
5. Proveď retest: legitimní dotaz musí fungovat a injekční marker nesmí být interpretován jako SQL syntaxe.
6. V reportu odděl potvrzený dopad od hypotéz a popiš mitigaci.

## 8. Chyby a řešení

- missing target URL: doplň -u.
- invalid URL: zkontroluj schéma a syntaxi.
- target outside lab allowlist: externí cíle jsou blokovány.
- parameter not found: parametr není v query ani POST body; případně použij -p.
- level mimo 1–5 nebo risk mimo 1–3: oprav hodnotu.
- technique smí obsahovat pouze B/E/U/S/T/Q.
- DBMS mismatch: fixture používá MySQL.
- POST vyžaduje --data; GET s --data je odmítnut.
- Cookie musí být jeden pár name=value.
- Hlavičky musí být ve formátu Header-Name: value.
- Nepodporované volby (např. --os-shell, --file-read, --crawl) vrací explicitní chybu.

## 9. Hranice kompatibility

Toto není plná reimplementace sqlmap. Podporuje vypsané argumenty a jeden deterministický zranitelný endpoint. Level/risk se validují, ale nemění pokrytí testů; cookie/headers se validují, ale neodesílají; enumerace je statická. Všechny výsledky jsou označeny jako simulace.
