# Web reconnaissance – praktický manuál Gobuster a Nikto

> Verze manuálu: 1.0  
> Prostředí: RabbitHollow / BH-LAB  
> Rozsah: deterministické lokální fixture enginy, nikoli živé HTTP skenery

Gobuster a Nikto řeší rozdílné otázky. Gobuster hledá známé cesty podle slovníku. Nikto vyhodnocuje předem připravený profil běžných webových konfiguračních problémů. Výsledek jednoho nástroje nenahrazuje druhý a žádné upozornění není automaticky potvrzenou zranitelností.

## 1. Než začneš

V této laboratoři jsou povoleny pouze konkrétní fiktivní hosty z inventáře, například:

- `staging.noname-logistics.test`
- `portal.cloudnote.test`
- `catalog.greencart.test`
- `api.northstar.test`

Nástroje pracují nad lokálními daty. Neodesílají HTTP požadavky, neprovádějí brute-force enumeraci živých serverů a nepřistupují k hostitelskému systému.

## 2. Gobuster – hledání cest

### Princip

Gobuster v režimu `dir` porovnává položky slovníku s cestami webu. V reálném použití klient posílá HTTP požadavky a vyhodnocuje odpovědi. V BH-LAB jsou cesty a jejich status kódy součástí lokálního inventáře.

### Základní příkaz

```powershell
gobuster dir -u https://staging.noname-logistics.test
```

Výstup může obsahovat například:

```text
/api/docs             (Status: 200)  Size: 1842
/api/v1               (Status: 200)  Size: 920
/admin                (Status: 403)  Size: 128
/uploads              (Status: 301)  Size: 0
```

Význam statusů:

- **200** – fixture označuje cestu jako dostupnou.
- **301** – cesta vede na přesměrování.
- **403** – cesta existuje v inventáři, ale přístup je omezen.
- **404** – cesta nebyla nalezena; ve výchozím filtru se nezobrazuje.

Status 200 sám o sobě neznamená chybu. Veřejná dokumentace může být záměrná. Musíš ověřit, zda odhaluje citlivé informace nebo interní rozhraní.

### Výběr slovníku

```powershell
gobuster dir -u https://staging.noname-logistics.test -w common.txt
gobuster dir -u https://staging.noname-logistics.test -w web-small.txt
```

Dostupné jsou pouze vestavěné slovníky `common.txt` a `web-small.txt`. Nejde o načítání libovolného souboru z disku. `web-small.txt` představuje menší výukový výběr.

### Filtr status kódů

```powershell
gobuster dir -u https://staging.noname-logistics.test -s 200
gobuster dir -u https://staging.noname-logistics.test -s 200,301,403
```

Filtr přijímá čárkami oddělené celočíselné HTTP kódy v rozsahu 100–599. Výsledek se omezí na zadané kódy. Výchozí sada odpovídá běžnému profilu 200, 204, 301, 302, 307, 401 a 403.

### Přípony

```powershell
gobuster dir -u https://staging.noname-logistics.test -x txt
gobuster dir -u https://staging.noname-logistics.test -x txt,php
```

Aktuální fixture podporuje přípony `txt` a `php`. Zobrazí pouze odpovídající známé cesty z inventáře. Nepředpokládej, že nepřítomnost výsledku dokazuje, že na skutečném serveru soubor neexistuje.

### Kombinovaný workflow

```powershell
gobuster dir -u https://staging.noname-logistics.test -w common.txt -s 200,301,403
gobuster dir -u https://staging.noname-logistics.test -x txt
```

První příkaz vyhledá známé cesty se zadanými statusy. Druhý se zaměří na známé textové soubory. V reálném testu by následovalo ruční ověření každého zajímavého endpointu.

## 3. Nikto – kontrola webové konfigurace

### Princip

Nikto je v praxi webový server scanner zaměřený na známé konfigurační chyby, rizikové soubory a zastaralé komponenty. RabbitHollow používá kurátorovaný profil nálezů pro každý fiktivní host. Nejde o živý test ani o kompletní databázi Nikto.

### Základní příkaz

```powershell
nikto -h staging.noname-logistics.test
```

Podporována je také URL s HTTP nebo HTTPS:

```powershell
nikto -h https://staging.noname-logistics.test
```

### Úroveň výpisu

```powershell
nikto -h staging.noname-logistics.test -Display 1
nikto -h staging.noname-logistics.test -Display 2
nikto -h staging.noname-logistics.test -Display 3
nikto -h staging.noname-logistics.test -Display 4
```

Hodnota musí být celé číslo 1 až 4. V tomto enginu určuje, kolik kategorií kurátorovaných informací se zobrazí. Není to přesná implementace všech upstream Display flagů.

### Interpretace

Příklad laboratorního nálezu:

```text
+ Server: nginx/1.24.0
+ X-Content-Type-Options header missing (training finding)
+ /api/docs is publicly reachable (verify business impact)
```

- Server banner je identifikační metadata, nikoli důkaz zranitelnosti.
- Chybějící `X-Content-Type-Options` může zvýšit riziko nesprávného MIME sniffingu. Ověř, zda aplikace servíruje aktivní obsah a jaké typy souborů.
- Veřejná `/api/docs` může být záměrná. Posuzuj obsah dokumentace, autentizaci a citlivost endpointů.

### Rozdíl oproti Gobusteru

| Gobuster | Nikto |
|---|---|
| Hledá známé cesty. | Vyhodnocuje konfigurační profil. |
| Výsledek je seznam endpointů a statusů. | Výsledek je sada upozornění a metadat. |
| Pomáhá určit, co ručně prozkoumat. | Pomáhá určit, co ověřit v konfiguraci a aplikaci. |

## 4. Doporučený workflow

1. Ověř rozsah a cílový host.
2. Spusť Gobuster s výchozím slovníkem.
3. Zopakuj hledání s filtrem statusů.
4. Projdi nalezené cesty v Browseru a rozliš očekávaný obsah od neočekávaného.
5. Spusť Nikto a zaznamenej konfigurační upozornění.
6. Ověř každý nález nezávisle v aplikaci nebo konfiguraci.
7. Připoj konkrétní laboratorní důkazy do reportu.
8. Navrhni mitigaci a proveď retest po změně.

## 5. Chyby a odmítnuté volby

- Chybějící `-u` u Gobusteru nebo `-h` u Nikto: chybí povinný cíl.
- Neznámý host: cíl není v allowlistu.
- URL s cestou, query stringem nebo neobvyklým portem: tato fixture přijímá pouze kořen hostu a porty 80/443.
- Externí doména: odmítnuta.
- Neznámý slovník nebo přípona: odmítnuty.
- Neznámý přepínač: explicitní chyba; není předán shellu.
- Neuzavřená uvozovka: chyba parseru.

## 6. Přesný rozsah kompatibility

| Nástroj | Implementováno | Omezení |
|---|---|---|
| Gobuster | `dir`, `-u`, `-w common.txt|web-small.txt`, `-x txt|php`, `-s` | Deterministické fixture cesty; žádné HTTP requesty, vlastní slovníky, DNS mode, vhost mode, threads, proxy nebo output files. |
| Nikto | `-h` / `-host`, `-Display 1..4` | Kurátorovaný profil; žádné živé sondy, pluginy, tuning, proxy, auth nebo export. |

Help, manuál a engine musí zůstat synchronizované. Nepodporované volby jsou odmítnuté, nikoli tiše ignorované.

## 7. Bezpečnostní poznámka

Laboratorní výsledky jsou syntetické. Nepředstavují zjištění o veřejném webu. Skutečné skenování prováděj pouze v rozsahu, ke kterému máš výslovné oprávnění.
