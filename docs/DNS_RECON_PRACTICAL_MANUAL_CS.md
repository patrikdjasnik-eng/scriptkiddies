# DNS a síťová konfigurace – praktický manuál RabbitHollow

> Verze manuálu: 1.0  
> Cílové prostředí: Script Kiddies / RabbitHollow Lab  
> Stav: deterministická laboratorní implementace, nikoli skutečný DNS klient

Tento manuál odpovídá aktuálnímu rozsahu enginů `ipconfig`, `nslookup`, `dig` a `whois`. Všechny výsledky pocházejí z lokálního inventáře. Nástroje neposílají DNS pakety, neprovádějí veřejné WHOIS dotazy a nepřistupují k internetu.

## 1. Co se při průzkumu DNS snažíš zjistit

DNS (Domain Name System) převádí jména na záznamy, které aplikace a síťové služby potřebují. Při průzkumu obvykle zjišťuješ:

- zda jméno existuje v DNS,
- jakou IPv4 adresu vrací záznam A,
- zda existuje IPv6 záznam AAAA,
- které servery obsluhují doménu (NS),
- kam se doručuje pošta (MX),
- jaké textové informace publikuje doména (TXT),
- zda je jméno aliasem jiného jména (CNAME).

DNS záznam není důkazem, že hostitel odpovídá na síťové požadavky. Překlad jména a dostupnost služby jsou dvě rozdílné otázky.

## 2. Základní pojmy

| Pojem | Význam |
|---|---|
| Hostname | Jméno konkrétního hostitele, například `staging.noname-logistics.test`. |
| Doména | Hierarchický název, například `noname-logistics.test`. |
| IP adresa | Síťová adresa, například `10.20.0.24`. |
| Resolver | DNS služba, které klient posílá dotaz. |
| TTL | Doba, po kterou může být záznam uložen v cache. |
| A | IPv4 adresa. |
| AAAA | IPv6 adresa. |
| CNAME | Alias odkazující na jiné doménové jméno. |
| MX | Poštovní server a jeho priorita. |
| NS | Autoritativní jmenný server domény. |
| TXT | Textový DNS záznam, často používaný například pro ověřování domény a e-mailové politiky. |

### IP adresa, doména a DNS nejsou totéž

- `staging.noname-logistics.test` je hostname.
- `noname-logistics.test` je doména.
- `10.20.0.24` je IPv4 adresa.
- DNS je mechanismus, který může hostname přeložit na IP adresu.

## 3. Zjisti konfiguraci vlastní laboratorní stanice

### Základní výpis

```powershell
ipconfig
```

Ukázkový výstup:

```text
Windows IP Configuration · BH-LAB
Ethernet adapter LabNet:
IPv4 Address : 10.20.0.15
Subnet Mask  : 255.255.255.0
Default Gateway : 10.20.0.1
```

Jak výstup číst:

- IPv4 Address je adresa tvé laboratorní pracovní stanice.
- Subnet Mask určuje rozsah lokální podsítě.
- Default Gateway je výchozí brána.
- Adresa pracovní stanice není automaticky adresou cílového serveru.

### Podrobnější výpis

```powershell
ipconfig /all
```

Aktuální laboratorní implementace přidá MAC adresu, DHCP, DHCP server, DNS server a stav NetBIOS.

**Podporované argumenty:** žádný argument nebo přesně `/all`. Ostatní volby, například `/flushdns`, jsou v tomto buildu odmítnuty.

## 4. Přelož hostname pomocí nslookup

Základní dotaz:

```powershell
nslookup staging.noname-logistics.test
```

Očekávaný výsledek obsahuje resolver `resolver.lab` a adresu `10.20.0.24`.

### Vyber typ záznamu

```powershell
nslookup -type=A staging.noname-logistics.test
nslookup -type=MX noname-logistics.test
nslookup -type=NS noname-logistics.test
nslookup -type=TXT noname-logistics.test
```

Podporované typy jsou A, AAAA, MX, NS, TXT a CNAME. Zápis lze použít také ve dvou částech:

```powershell
nslookup -type MX noname-logistics.test
```

### Zadej resolver

```powershell
nslookup staging.noname-logistics.test resolver.lab
```

Povoleny jsou pouze `resolver.lab` a `10.20.0.1`. Veřejné resolvery, například `8.8.8.8`, jsou záměrně blokovány.

### NXDOMAIN a chybějící záznam

Pokud jméno v inventáři neexistuje, simulátor vrátí NXDOMAIN a nenulový exit code. Pokud jméno existuje, ale nemá požadovaný typ záznamu, zobrazí informaci, že daný záznam není dostupný.

Nezaměňuj tyto situace:
- NXDOMAIN: jméno není v DNS inventáři.
- No AAAA records: jméno existuje, ale nemá IPv6 záznam.
- Timeout nebo filtered: v tomto enginu nejsou simulovány jako skutečné síťové timeouty.

## 5. Použij dig pro cílenější DNS dotazy

Základní dotaz:

```powershell
dig staging.noname-logistics.test
```

Dotaz na konkrétní typ:

```powershell
dig staging.noname-logistics.test A
dig noname-logistics.test MX
dig noname-logistics.test TXT
```

Alternativně lze použít `-t`:

```powershell
dig -t MX noname-logistics.test
```

### Zkrácený výstup

```powershell
dig staging.noname-logistics.test A +short
```

Výstup obsahuje pouze nalezené hodnoty, například:

```text
10.20.0.24
```

### Zobraz pouze odpověď

```powershell
dig noname-logistics.test MX +noall +answer
```

### Resolver a port

```powershell
dig @resolver.lab staging.noname-logistics.test A
dig -p 53 staging.noname-logistics.test A
```

Povoleny jsou pouze lokální resolvery a port 53. Parametr `-p` s jinou hodnotou, neznámé přepínače a síťové režimy mimo podporovaný rozsah jsou odmítnuty.

### Jak číst sekce výstupu

- HEADER: stav DNS odpovědi a základní metadata.
- QUESTION SECTION: na co ses ptal.
- ANSWER SECTION: nalezené záznamy.
- TTL: doba cache záznamu.
- SERVER: resolver, který by v reálném DNS klientovi odpovídal na dotaz; zde jde o fixture údaj.

## 6. WHOIS – registrační metadata

```powershell
whois noname-logistics.test
```

WHOIS v reálném světě může poskytovat registrační informace o doméně. V RabbitHollow jde pouze o fiktivní registry dataset.

Aktuálně jsou podporované tyto domény:

- `noname-logistics.test`
- `greencart.test`
- `cloudnote.test`
- `northstar.test`

Výstup může obsahovat registrátora, fiktivní organizaci, data registrace a nameserver. Žádné skutečné osobní nebo registrační údaje se nevyhledávají.

## 7. Doporučený workflow

1. Spusť `ipconfig /all` a poznamenej si IP stanice, bránu a DNS resolver.
2. Spusť `nslookup staging.noname-logistics.test` a ověř základní překlad.
3. Použij `dig staging.noname-logistics.test A +short` pro stručný A záznam.
4. Zjisti MX a NS záznamy domény pomocí `dig`.
5. Použij `whois noname-logistics.test` pro fiktivní registrační metadata.
6. Porovnej zjištěnou IP s cílem uvedeným v misi.
7. Teprve potom pokračuj na Nmap a identifikaci služeb.
8. Ulož důkaz pomocí `evidence add dns-baseline`.

### Příklad posloupnosti

```powershell
ipconfig /all
nslookup staging.noname-logistics.test
dig staging.noname-logistics.test A +short
dig noname-logistics.test MX +short
whois noname-logistics.test
nmap -sV staging.noname-logistics.test
evidence add dns-baseline
```

## 8. Časté chyby

- **Zaměnění IP stanice a cíle:** `10.20.0.15` je pracovní stanice, `10.20.0.24` je staging server.
- **Předpoklad, že DNS = dostupnost:** DNS záznam sám o sobě nepotvrzuje otevřený port.
- **Špatný typ záznamu:** MX dotaz nevrací IPv4 adresu webového serveru.
- **Překlep v hostname:** ověř přesný název z inventáře.
- **Veřejný resolver:** laboratoř dovoluje pouze svůj lokální resolver.
- **Přehnaný závěr z NXDOMAIN:** v této hře to znamená pouze chybějící záznam ve fixture inventáři.

## 9. Přesný rozsah kompatibility

| Nástroj | Implementováno | Omezení |
|---|---|---|
| ipconfig | základní výpis, `/all` | žádné změnové volby typu `/flushdns` |
| nslookup | A, AAAA, MX, NS, TXT, CNAME; lokální resolver | bez skutečných DNS paketů |
| dig | typy záznamů, `@resolver`, `-t`, `-p 53`, `+short`, `+noall`, `+answer` | bez AXFR, DNSSEC validace, trace a skutečných transportních voleb |
| whois | čtyři fiktivní kořenové domény | bez veřejného registru a WHOIS serverů |

Neznámé nebo nepodporované volby musí skončit explicitní chybou. Přítomnost volby v obecném help katalogu sama o sobě není důkazem implementace.

## 10. Bezpečnostní hranice

- Všechny dotazy pracují pouze s lokálním fixture inventářem.
- Neprobíhá DNS komunikace do internetu ani okolní sítě.
- WHOIS nevolá veřejný server.
- Výstupy jsou výuková simulace, nikoli důkaz o reálném DNS stavu.
- Skutečné průzkumy prováděj pouze v rozsahu, ke kterému máš výslovné oprávnění.
