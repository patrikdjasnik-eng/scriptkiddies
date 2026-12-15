# TLS audit – praktický manuál testssl

> Verze manuálu: 1.0  
> Prostředí: RabbitHollow / BH-LAB  
> Rozsah: lokální TLS fixture profily, nikoli živý TLS scanner

## 1. Co testssl řeší

testssl.sh v reálném prostředí kontroluje TLS konfiguraci serveru: podporované protokoly, šifrovací sady, certifikát a další vlastnosti TLS spojení. V RabbitHollow je implementován výukový inspektor lokálních profilů. Neprovádí DNS dotaz, TCP spojení ani TLS handshake.

## 2. Základní použití

```powershell
testssl portal.cloudnote.test
```

Dostupné fiktivní profily:

- `staging.noname-logistics.test`
- `portal.cloudnote.test`
- `catalog.greencart.test`
- `api.northstar.test`

Lze použít i URL s HTTP/HTTPS, ale pouze na kořenové cestě a s porty 80/443.

## 3. Přepínače

### Rychlý přehled – `--fast`

```powershell
testssl catalog.greencart.test --fast
```

Zobrazí podporované protokoly a upozornění. Vynechá detail certifikátu a seznam šifer.

### Pouze upozornění – `--warnings`

```powershell
testssl portal.cloudnote.test --warnings
```

Zobrazí pouze varování profilu, případně informaci, že profil neobsahuje žádné varování.

### Kombinace

```powershell
testssl portal.cloudnote.test --fast --warnings
```

Kombinace je povolena; výstup obsahuje upozornění, nikoli protokoly a podrobnosti certifikátu.

## 4. Jak číst výsledky

Příklad profilu `portal.cloudnote.test`:

```text
Protocols: TLS 1.0, TLS 1.2
WARNING: TLS 1.0 is enabled (legacy protocol).
WARNING: TLS 1.3 is not offered by this fixture.
```

- TLS 1.0 je zastaralý protokol. V reálném prostředí ověř, zda jej lze vypnout bez dopadu na legitimní klienty.
- Chybějící TLS 1.3 není samo o sobě automaticky kritická zranitelnost; posuď podporované klienty, požadavky a konfiguraci.
- Certifikát s příznakem `expired` vyžaduje obnovu a kontrolu automatizace správy certifikátů.
- Krátká zbývající doba platnosti je provozní upozornění, ne důkaz kompromitace.
- Seznam šifer v fixture je pouze výukový údaj. Nejde o výsledek vyjednávání skutečného spojení.

## 5. Doporučený workflow

1. Ověř, že host je v autorizovaném rozsahu.
2. Spusť základní profil.
3. Pro rychlé třídění použij `--fast`.
4. Pro soustředění na varování použij `--warnings`.
5. U každého nálezu rozliš technickou závažnost a provozní dopad.
6. V reálném autorizovaném testu ověř konfiguraci skutečným TLS klientem a serverovou konfigurací.
7. Zaznamenej protokol, certifikát, datum ověření, dopad a doporučení.
8. Po opravě proveď retest.

## 6. Chyby a bezpečnostní hranice

- Chybějící host: zadej jeden povolený cíl.
- Více hostů: aktuální engine přijímá právě jeden.
- Externí doména nebo neznámý fiktivní host: odmítnuto.
- Neznámý přepínač: explicitní chyba.
- Neuzavřená uvozovka: chyba parseru.
- TLS handshake ani síťová komunikace se neprovádí.

## 7. Přesná kompatibilita

Implementováno: jeden allowlistovaný host, `--fast`, `--warnings`, kombinace těchto přepínačů a čtyři deterministické profily.

Není implementováno: živý TLS handshake, DNS, SNI negotiation, proxy, paralelní hosty, kompletní upstream testssl.sh přepínače, exportní formáty a skutečné ověřování řetězce certifikátu.

Help, tento manuál a engine musí zůstat synchronizované. Nepodporované volby se odmítají; nesmí se tvářit jako funkční.

> Všechny výsledky jsou syntetická výuková data. Nejsou důkazem o konfiguraci veřejného serveru.
