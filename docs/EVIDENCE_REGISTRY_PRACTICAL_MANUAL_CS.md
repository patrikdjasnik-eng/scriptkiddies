# Evidence Registry – praktický manuál laboratorních důkazů

> Verze manuálu: 1.0  
> Prostředí: RabbitHollow / BH-LAB  
> Rozsah: lokální syntetické důkazy sdílené mezi terminálem a Bounty Hubem

## 1. Proč evidence registry existuje

Bezpečnostní nález musí být reprodukovatelný. Nestačí napsat „našel jsem chybu“ – potřebuješ zaznamenat, jaký příkaz jsi spustil, nad jakým laboratorním cílem a jaký výsledek jsi pozoroval.

Evidence Registry ukládá omezený záznam posledního terminálového výstupu. Stejný registr používá Bounty Hub, takže report může odkazovat na skutečný záznam z herní laboratoře místo kopírování volného textu.

Všechny záznamy jsou syntetické. Nejde o důkaz z veřejného internetu ani o export skutečného pentestu.

## 2. Uložení důkazu

Po spuštění příkazu, jehož výsledek chceš zachovat, použij:

```powershell
evidence add nmap-baseline
```

Název musí mít 1–64 znaků a smí obsahovat písmena, čísla, tečku, pomlčku a podtržítko. Registr uloží:

- unikátní ID záznamu;
- název;
- čas vytvoření v ISO formátu;
- aktivní misi, pokud je vybraná;
- cíl mise;
- poslední zaznamenaný příkaz;
- až 20 řádků výstupu;
- označení `source=terminal` a `simulated=true`.

Stejný název v rámci stejné mise se znovu nevkládá. Změň název, pokud chceš vytvořit další samostatný záznam.

## 3. Výpis záznamů

```powershell
evidence list
```

Výpis ukazuje poslední záznamy, jejich krátké ID, cíl a misi. Zobrazí také názvy důkazů použité v checklistu aktivní mise.

Pokud je seznam delší než 20 položek, výpis upozorní na omezení a pro detail použij ID nebo jeho jednoznačný prefix.

## 4. Detail důkazu

```powershell
evidence show <id>
```

Lze použít celé ID nebo jednoznačný prefix, například:

```powershell
evidence show 4f2a91
```

Pokud prefix odpovídá více záznamům, příkaz požádá o delší prefix. Pokud záznam neexistuje, vypíše chybu.

Detail obsahuje název, čas, misi, cíl, příkaz a uložený výstup.

## 5. Připojení k Bounty Hub reportu

1. V terminálu spusť laboratorní příkaz.
2. Ulož jeho výstup přes `evidence add <name>`.
3. Otevři Bounty Hub a vyber program, ke kterému ses připojil.
4. Vytvoř nový report a doplň dopad, reprodukční kroky a bezpečný kontext.
5. V části **ATTACH LAB EVIDENCE** vyber příslušné záznamy.
6. Odevzdej report do lokální simulované triage fronty.
7. V detailu reportu zkontroluj připojené ID, cíl, příkaz a výstup.

Při odeslání Bounty Hub znovu načte registry a ověří, že každý vybraný záznam existuje, pochází z terminálu a má `simulated=true`. Neplatné nebo smazané reference způsobí odmítnutí odeslání.

## 6. Limity a ochrana dat

- Registr je uložen v `localStorage` prohlížeče pod klíčem `rh-lab-evidence-v1`.
- Uchovává maximálně 500 záznamů.
- Jeden záznam má omezené délky polí a maximálně 20 výstupních řádků.
- Při nedostupném úložišti může příkaz vrátit záznam pro aktuální relaci, ale persistence nemusí být dostupná.
- Záznamy lze v prohlížeči ztratit vymazáním dat webu nebo změnou profilu/prohlížeče.
- Nezaznamenávej hesla, tokeny, osobní údaje ani citlivé produkční výstupy.
- Registry neprovádí kryptografické podepisování ani neměnný auditní log; jde o herní úložiště, nikoli chain-of-custody systém.

## 7. Časté chyby

| Problém | Řešení |
|---|---|
| Neplatný název | Použij písmena, čísla, tečku, pomlčku nebo podtržítko. |
| Záznam nenalezen | Spusť `evidence list` a zkontroluj ID. |
| Prefix není jednoznačný | Použij delší část ID. |
| Report odmítnut | Obnov seznam důkazů a vyber existující laboratorní záznamy. |
| Důkaz chybí po restartu | Zkontroluj stejný prohlížeč/profil a jeho localStorage. |

## 8. Přesná kompatibilita

Implementováno: `evidence add <name>`, `evidence list`, `evidence show <id-prefix>`, lokální registry, limity záznamů a připojení ID k Bounty Hub reportům.

Není implementováno: export souborů, digitální podpisy, hash-chain, vzdálené úložiště, sdílení mezi zařízeními, řízení přístupu uživatelů a forenzní chain of custody.

> Evidence Registry je lokální výuková pomůcka. Nepoužívej ji jako jediný archiv důkazů skutečného bezpečnostního incidentu.
