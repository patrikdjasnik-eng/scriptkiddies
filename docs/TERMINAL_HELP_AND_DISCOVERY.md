# Nápověda terminálu / Terminal Help

## Čeština

Terminál RabbitHollow nabízí lokální nápovědu inspirovanou PowerShell, Termux a manuálovými stránkami Unixu. Příkazy se vykonávají pouze v herním interpretu.

### Objevování příkazů

| Příkaz | Význam |
|---|---|
| `help` | Přehled dostupných příkazů |
| `Get-Command` | Kompletní katalog příkazů a aliasů |
| `Get-Command *nmap*` | Vyhledání příkazů podle názvu |
| `which nmap` | Rychlé nalezení příkazu |
| `command -v nmap` | Alternativní vyhledání příkazu |
| `apropos network` | Vyhledání příkazů podle tématu |
| `man nmap` | Manuál příkazu |
| `help nmap` | Stručná nápověda příkazu |
| `Get-Help nmap -Detailed` | Detailní nápověda |
| `nmap --help`, `nmap -h`, `nmap -?` | Nápověda přímo u příkazu |
| `nmap -` | Přehled dostupných přepínačů příkazu |

### Pohyb a doplňování

- **Tab:** doplní jednoznačný příkaz nebo přepínač; při více možnostech vypíše kandidáty.
- **Ctrl + Space:** zobrazí kontextové návrhy příkazů nebo přepínačů.
- **↑ / ↓:** prochází historii aktuální relace.
- **Ctrl + R:** vyvolá předchozí příkaz z historie.
- Historie je zatím pouze v paměti aktuální herní relace; persistentní historie napříč relacemi je plánovaná funkce.

### Příklady

```powershell
Get-Command
Get-Command *sql*
apropos kerberos
man nmap
Get-Help nmap -Detailed
nmap -
ls -
```

### Důležitá přesnost

Nápověda je katalogem možností herního simulátoru, nikoliv tvrzením o plné kompatibilitě se skutečným PowerShell, Bash, Nmap nebo jiným nástrojem. Každý přepínač musí být implementován a testován samostatně; dokumentační přítomnost sama o sobě nezaručuje jeho účinek. Nepodporované příkazy se nikdy nepředávají hostitelskému shellu.

## English

The RabbitHollow terminal provides local help inspired by PowerShell, Termux and Unix manual pages. Commands run only in the in-game interpreter.

### Command discovery

| Command | Purpose |
|---|---|
| `help` | Lists available commands |
| `Get-Command` | Full command and alias catalog |
| `Get-Command *nmap*` | Search commands by name |
| `which nmap` | Quick command lookup |
| `command -v nmap` | Alternative command lookup |
| `apropos network` | Search by topic |
| `man nmap` | Command manual |
| `help nmap` | Short command help |
| `Get-Help nmap -Detailed` | Detailed help |
| `nmap --help`, `nmap -h`, `nmap -?` | Command-level help |
| `nmap -` | Lists available switches |

### Navigation and completion

- **Tab:** completes an unambiguous command or switch; lists candidates when multiple matches exist.
- **Ctrl + Space:** displays context-aware command or switch suggestions.
- **↑ / ↓:** navigates the current session history.
- **Ctrl + R:** recalls a previous command.
- History is currently session-only; persistent history across sessions is planned.

### Accuracy note

Help is a reference for the game simulator, not a claim of full compatibility with real PowerShell, Bash, Nmap or other tools. Each switch must be implemented and tested independently. Listing an option in help does not guarantee that its behavior is implemented. Unsupported commands are never passed to the host shell.
