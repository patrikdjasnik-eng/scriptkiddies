# YARA – praktický manuál laboratorního matcheru

> Verze manuálu: 1.0  
> Prostředí: RabbitHollow / BH-LAB  
> Rozsah: fixture matcher; žádné čtení hostitelského disku

## 1. K čemu YARA slouží

YARA umožňuje popsat charakteristické vzory a hledat je v souborech nebo paměťových artefaktech. Pravidlo může obsahovat metadata, řetězce a logickou podmínku, která rozhoduje, zda se pravidlo shoduje.

V RabbitHollow je implementována pouze bezpečná výuková varianta: jeden vestavěný název pravidla a malý allowlist laboratorních souborů. Nejde o parser plného YARA jazyka ani o skenování souborového systému.

## 2. Základní příkaz

```powershell
yara lab-rules.yar logs/
```

Příkaz vyhodnotí vestavěné pravidlo nad známými soubory v adresáři fixture `logs/`.

Příklad shody:

```text
Suspicious_Persistence_Artifact  logs/updater_tmp.log
```

To znamená, že laboratorní metadata tohoto souboru obsahují výukový indikátor. Neznamená to automaticky malware ani potvrzenou perzistenci.

## 3. Zobrazení řetězců – `-s`

```powershell
yara -s lab-rules.yar logs/
yara -s lab-rules.yar logs/updater_tmp.log
```

Přepínač zobrazí také jeden výukový řetězec spojený se shodou. Nejde o výpis skutečných offsetů ani bajtů souboru.

## 4. Dostupné fixture cíle

- `logs/` – povolený výběr laboratorních logů.
- `logs/updater_tmp.log` – soubor se syntetickým indikátorem.
- `logs/auth.log` – čistý ukázkový log.
- `samples/clean.txt` – čistý textový artefakt.

Pouze `lab-rules.yar` je povolený název pravidla. Libovolné cesty, vlastní pravidla a hostitelské soubory jsou odmítnuty.

## 5. Exit kódy a interpretace

| Exit code | Význam |
|---|---|
| 0 | Alespoň jedna fixture shoda. |
| 1 | Žádné pravidlo se neshodovalo. |
| 2 | Chybný příkaz, neznámý cíl nebo nepodporovaná volba. |

Nulový exit code není automaticky důkazem škodlivosti. Výsledek musíš korelovat s dalšími artefakty: časovou osou, procesy, autorstvím souboru, hashem, síťovými událostmi a legitimním kontextem.

## 6. Doporučený workflow

1. Zaznamenej název pravidla a jeho verzi.
2. Spusť kontrolu nad povoleným fixture cílem.
3. Prohlédni shody a přesnou cestu artefaktu.
4. Zvaž legitimní vysvětlení a false positive.
5. Koreluj výsledek s autentizačními logy a dalšími událostmi.
6. Připoj důkaz do laboratorního reportu.
7. Navrhni obranné opatření a po změně zopakuj kontrolu.

Podezřelý soubor nikdy nespouštěj jen proto, abys ověřil YARA shodu.

## 7. Chyby

- Chybí pravidlo nebo cíl: zadej oba poziční argumenty.
- Více než dva poziční argumenty: příkaz je odmítnut.
- Neznámé pravidlo: použij pouze `lab-rules.yar`.
- Cíl mimo allowlist: odmítnut.
- Neznámý přepínač: explicitní chyba.
- Neuzavřená uvozovka: chyba parseru.

## 8. Přesná kompatibilita

Implementováno: poziční argumenty `<rules-file> <fixture-path>`, přepínač `-s`, jeden vestavěný název pravidla, allowlist cest a deterministické výsledky.

Není implementováno: plná gramatika YARA, externí rule files, include/import moduly, regex/hex string parser, rekurzivní filesystem scanning, memory scanning, namespaces, externals ani všechny upstream CLI přepínače.

> Výsledky jsou lokální výuková data. Nástroj nepřistupuje k hostitelskému disku ani nespouští skutečné skenování.
