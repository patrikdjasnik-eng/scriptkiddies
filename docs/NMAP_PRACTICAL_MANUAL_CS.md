# Nmap — praktický manuál RabbitHollow Lab

> BH-LAB Nmap compatibility engine 7.99. Deterministická simulace nad fiktivním inventářem; neodesílá síťové pakety a není plnou implementací upstream Nmapu.

## 1. K čemu slouží

Nmap (Network Mapper) se používá k průzkumu hostitelů, portů, služeb a jejich identifikace. Výsledek není automaticky zranitelnost: otevřený port je pozorování, které musíš zasadit do kontextu, ověřit a doložit.

RabbitHollow zachovává pracovní logiku Nmapu, ale pracuje pouze s pevnými laboratorními fixture. Povolené cíle zahrnují staging.noname-logistics.test (10.20.0.24), portal.cloudnote.test (10.20.0.31) a catalog.greencart.test (10.20.0.41).

## 2. Základní pojmy a příprava

- IP adresa: síťová adresa hostitele v daném adresním prostoru.
- Hostname/doména: čitelný název, který DNS překládá na adresu.
- DNS: systém záznamů názvů a adres; nalezení DNS záznamu není povolením k testování.
- Port: číselný koncový bod služby; TCP a UDP jsou rozdílné transportní protokoly.
- Service/version: odhad nebo identifikace aplikace dostupné na portu.
- Scope: přesný seznam aktiv, která smíš testovat. V reálném bug bounty je scope nadřazený technickým možnostem nástroje.

Zjisti adresu laboratorního cíle:

    nslookup staging.noname-logistics.test

Očekávaný výsledek: resolver.lab a adresa 10.20.0.24. Příkaz ipconfig zobrazuje virtuální konfiguraci herní stanice, nikoliv skutečnou konfiguraci počítače.

## 3. Základní workflow

Začni základním přehledem:

    nmap staging.noname-logistics.test

Výchozí profil RabbitHollow zobrazuje známé TCP porty z inventáře. Není to skutečný výchozí scan Nmapu nad 1 000 nejběžnějšími porty.

Potom vyber konkrétní porty:

    nmap -p 80 staging.noname-logistics.test
    nmap -p 22,80,443 staging.noname-logistics.test
    nmap -p 80-443 staging.noname-logistics.test
    nmap -p- staging.noname-logistics.test

- -p 80: jeden port.
- -p 22,80,443: explicitní seznam.
- -p 80-443: rozsah včetně krajních hodnot.
- -p-: syntakticky porty 1–65535; engine ale vypíše pouze porty existující v laboratorním inventáři.
- -F: rychlý pevný podvýběr portů 22, 80, 443 a 8080.
- --top-ports n: v aktuálním enginu jde o číselný fixture filtr (port <= n), nikoli o skutečné pořadí popularity portů. Nepovažuj jej za věrnou implementaci upstream Nmap databáze.

Nelze kombinovat -p s -F nebo --top-ports. Neplatné porty, obrácené rozsahy a hodnoty mimo 1–65535 jsou odmítnuty.

## 4. Typy skenování

    nmap -sS staging.noname-logistics.test
    nmap -sT staging.noname-logistics.test
    nmap -sU staging.noname-logistics.test

- -sS: SYN scan.
- -sT: TCP connect scan.
- -sU: UDP scan.

V této verzi se pouze vyberou TCP/UDP fixture záznamy. Neprobíhá handshake ani odesílání datagramů. Staging fixture má UDP/53 ve stavu closed; ostatní cíle nemusí obsahovat UDP záznamy. Kombinace TCP a UDP v jednom běhu není podporována.

## 5. Identifikace služby a systému

    nmap -sV staging.noname-logistics.test
    nmap -O staging.noname-logistics.test
    nmap -sV -O --reason staging.noname-logistics.test

- -sV: přidá známou verzi služby z fixture metadat. Reálný Nmap provádí aktivní service/version probing; zde se žádné sondy neposílají.
- -O: vypíše předpřipravený OS fingerprint.
- --reason: přidá fixture důvod stavu, například syn-ack, reset nebo no-response.

Verze nginx 1.24.0 sama o sobě nedokazuje zranitelnost. Je třeba ověřit konkrétní konfiguraci, dosažitelnost a dopad.

## 6. Ostatní volby

| Volba | Chování v labu |
|---|---|
| -Pn | Přeskočí modelované zjištění dostupnosti; host je považován za dostupný. |
| -n | V reportu upřednostní IP adresu před hostname. |
| --open | Skryje porty, které nejsou open. |
| -T0 až -T5 | Validuje a vypíše timing template; rychlost simulace nemění. |
| -v, -vv | Přidá diagnostické informace. |
| --version-intensity 0..9 | Validuje a vypíše intenzitu metadatového lookupu; sondy neposílá. |
| -V, --version | Vypíše identifikaci compatibility enginu. |
| --help, -h, -? | Zobrazí lokální nápovědu. |

Příklady kombinací:

    nmap -sV -p 22,80,443 staging.noname-logistics.test
    nmap -sS -Pn -n --open --reason staging.noname-logistics.test
    nmap -sU -p 53 --reason staging.noname-logistics.test
    nmap -sV -O -T4 -v staging.noname-logistics.test

## 7. Interpretace stavů

| Stav | Význam | Další krok |
|---|---|---|
| open | Na portu je dostupná služba. | Zjisti službu/verzi a prověř její účel a konfiguraci. |
| closed | Hostitel odpověděl, ale služba na portu není dostupná. | Nezaměňuj to automaticky za firewall. |
| filtered | Stav nelze určit kvůli filtrování nebo absenci očekávané odpovědi. | Nevyvozuj, že služba neexistuje; prověř síťovou politiku. |

V labu jsou stavy i důvody pevně uložené v inventáři. Reálná síť může vykazovat složitější chování.

## 8. Doporučený postup od recon k reportu

1. Ověř scope a pravidla programu.
2. Zjisti hostname a IP pomocí DNS fixture.
3. Proveď základní scan.
4. U zajímavých portů zopakuj cílený scan s -sV.
5. Zaznamenej port, protokol, stav, službu, verzi a nejistoty.
6. Navazuj odpovídajícím nástrojem: Browser/curl pro HTTP, DB Client pro databázový fixture apod.
7. Ulož důkaz: evidence add nmap-staging. Příkaz připojí předchozí výstup do sdíleného laboratorního registru.
8. V RDN připoj uložený laboratorní záznam k reportu.

## 9. Chyby a limity

- Failed to resolve: cíl není v izolovaném inventáři; externí cíle jsou blokovány.
- no target specified: chybí cílový argument.
- invalid port range: oprav syntaxi -p.
- only one scan technique: spusť TCP a UDP odděleně.
- unrecognized or unsupported option: přepínač není implementován.
- -oN a ostatní -o* volby jsou odmítnuty; soubor se nevytváří. Použij Evidence registry.
- Neuzavřená uvozovka vrací lexikální chybu.

## 10. Kompatibilita této verze

**Implementováno:** -sS, -sT, -sU, -sV, -O, -Pn, -n, -p, -F, --top-ports, -T0..5, --open, --reason, -v/-vv, --version-intensity, -V/--version a help.

**Omezený význam:** -T a --version-intensity jsou metadata; -p- filtruje jen známé fixture porty; --top-ports není popularity ranking; -sS/-sT/-sU nepřenášejí pakety.

**Nepodporováno:** ukládání -o*, kombinovaný TCP+UDP run, subnet/range target specification, NSE skripty, skutečný packet capture a aktivní OS/service probing.

Manuál je svázán s konkrétním rozsahem enginu. Přítomnost volby v upstream Nmap dokumentaci neznamená, že je zde implementována.
