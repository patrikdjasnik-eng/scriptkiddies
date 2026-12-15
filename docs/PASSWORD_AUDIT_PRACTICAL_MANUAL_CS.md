# John the Ripper a Hashcat – praktický manuál laboratorního režimu

> Verze manuálu: 1.0  
> Prostředí: RabbitHollow / BH-LAB  
> Rozsah: zobrazení předpočítaných výsledků syntetické hash sady

## 1. K čemu nástroje slouží

John the Ripper a Hashcat jsou nástroje pro audit hesel a ověřování odolnosti hashů. V reálném autorizovaném auditu mohou podporovat různé formáty hashů, slovníkové a maskové režimy a hardwarovou akceleraci.

V BH-LAB jsou oba příkazy záměrně omezené na režim `--show`. Zobrazují předpočítané výsledky z jediné syntetické sady. Neprovádějí cracking, nečtou vlastní soubory a nespouštějí GPU výpočty. Tato varianta učí číst výsledek auditu a chápat rozdíly mezi formáty, nikoli provádět útok.

## 2. Hash není šifrování

Hashovací funkce převádí vstup na otisk pevné délky. Z hash hodnoty nelze běžným způsobem „dešifrovat“ původní heslo. Slabé heslo však může být u některých hashů odhadnuto zkoušením kandidátů a porovnáváním jejich hashů.

- **Hash** – výsledek jednosměrné hashovací funkce.
- **Salt** – unikátní náhodná hodnota přidaná k heslu před hashováním.
- **KDF / password hashing** – záměrně nákladná funkce pro ukládání hesel.
- **Cracking** – zkoušení kandidátních hesel a porovnávání výsledků.
- **False positive** – chybná interpretace záznamu nebo formátu; u samotného výpisu je důležité ověřit zdroj a kontext.

SHA-256 je rychlá obecná hashovací funkce, a proto sama o sobě není vhodným způsobem ukládání hesel. Pro ukládání hesel se používají specializované algoritmy jako Argon2id, scrypt, bcrypt nebo PBKDF2 se správnou konfigurací.

## 3. John the Ripper

### Základní bezpečný příkaz

```powershell
john --show lab-demo-hashes.txt
```

Vypíše předpočítané laboratorní výsledky. Výstup obsahuje identifikátor syntetického účtu, předpočítaný výsledek nebo hash a označení formátu.

### Filtr formátu

```powershell
john --show --format=raw-sha256 lab-demo-hashes.txt
john --show --format=bcrypt lab-demo-hashes.txt
```

Podporované fixture formáty:

- `raw-sha256` – syntetické SHA-256 záznamy.
- `bcrypt` – syntetický bcrypt záznam.

Filtr pouze vybere odpovídající záznamy. Neprovádí ověřování hesel ani jejich výpočet.

### Chybné příkazy

```powershell
john lab-demo-hashes.txt
john --show /etc/shadow
john --show --format=nt lab-demo-hashes.txt
```

První příkaz je odmítnut, protože tento build dovoluje pouze `--show`. Druhý je odmítnut, protože lze použít jen vestavěný fixture soubor. Třetí používá nepodporovaný formát.

## 4. Hashcat

### Základní bezpečný příkaz

```powershell
hashcat --show lab-demo-hashes.txt
```

Zobrazí předpočítané výsledky celé syntetické sady.

### Výběr režimu

```powershell
hashcat --show -m 1400 lab-demo-hashes.txt
hashcat --show -m 3200 lab-demo-hashes.txt
```

V tomto fixture:

- `-m 1400` vybírá SHA-256 záznamy.
- `-m 3200` vybírá bcrypt záznamy.

Jde o výběr již připravených záznamů, ne o spuštění Hashcat cracking kernelu.

### Odmítnuté režimy

```powershell
hashcat -a 0 lab-demo-hashes.txt
hashcat --show -m 999 lab-demo-hashes.txt
```

První příkaz se pokouší spustit cracking režim, který tento laboratorní build nepodporuje. Druhý uvádí nepodporovaný hash mode. Oba skončí explicitní chybou.

## 5. Jak číst výsledek

Příklad výpisu může obsahovat:

```text
training-user-01:password (raw-sha256)
training-user-02:$2b$12$... (bcrypt)
training-user-03:e3b0... (raw-sha256)
```

- První řádek je záměrně slabý výukový příklad s předpočítaným výsledkem.
- Druhý záznam nemá v datasetu předpočítaný plaintext.
- Třetí záznam také nemá přiřazený výsledek; jeho hash je pouze laboratorní ukázka.
- Nepřítomnost plaintextu neprokazuje, že je heslo silné nebo neprolomitelné.

## 6. Doporučený auditní workflow

1. Ověř písemné oprávnění a rozsah auditu.
2. Zjisti, jaký algoritmus a konfiguraci aplikace používá pro ukládání hesel.
3. Zkontroluj, zda každý záznam používá unikátní salt.
4. Rozliš rychlé obecné hash funkce od password-hashing KDF.
5. Vyhodnoť nalezené slabé příklady v kontextu politiky hesel a MFA.
6. V reportu neuváděj skutečné plaintexty uživatelů; citlivé údaje minimalizuj.
7. Doporuč přechod na vhodnou password-hashing KDF, bezpečnou konfiguraci a rotaci kompromitovaných přihlašovacích údajů.
8. Po opravě ověř novou konfiguraci a migrační strategii.

## 7. Exit kódy a chyby

| Exit code | Význam |
|---|---|
| 0 | Příkaz byl zpracován a fixture výsledky byly zobrazeny. |
| 1 | V tomto omezeném enginu není pro vybraný formát žádný záznam k zobrazení. |
| 2 | Chybná syntaxe, nepodporovaná volba nebo cesta mimo fixture allowlist. |

## 8. Přesná kompatibilita

| Funkce | John | Hashcat |
|---|---|---|
| `--show` | Ano | Ano |
| Formát / režim | `--format=raw-sha256|bcrypt` | `-m 1400|3200` |
| Vlastní hash soubory | Ne | Ne |
| Wordlist / mask / rules | Ne | Ne |
| CPU/GPU cracking | Ne | Ne |
| Potfile / session / restore | Ne | Ne |

Jde o kompatibilní výukové podmnožiny, nikoli plnou implementaci upstream nástrojů. Help, parser, testy a tento manuál musí zůstat synchronizované.

> Všechny účty a záznamy jsou syntetické. Laboratorní výstup není výsledkem auditu skutečných hesel.
