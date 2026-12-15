# Lokální CI a bezpečné slučování bez GitHub Actions

## Cíl

GitHub-hosted Actions nesmí být jedinou cestou, jak ověřit změnu. Lokální validace umožní pokračovat při vyčerpaném limitu nebo dočasně nedostupném billing účtu. Nejde o předstírání zeleného CI: výsledek se zaznamená jako lokální report a GitHub branch protection se řeší odděleně.

## Co ověřuje skript

**scripts/validate-local.ps1**:
- kontroluje dostupnost Node.js a npm;
- zaznamená jejich verze a Git branch/commit;
- upozorní na necommitnuté změny, které mohou způsobit rozdíl mezi lokálním stavem a PR;
- upozorní na chybějící package-lock.json;
- nainstaluje závislosti bez změny lockfile (nebo instalaci přeskočí);
- spustí `npm run test:lab` a ověří deterministické laboratorní enginy, argumenty, chybové stavy a bezpečnostní hranice;
- spustí projektový `npm run build`, který provádí TypeScript build, Vite build a kontrolu asset budgetu;
- ověří vznik `dist/`;
- vytvoří JSON report s výsledky, časem, commitem, runtime verzemi a varováními.

Workflow v repozitáři používá Node.js 22. Skript proto doporučuje Node.js 22; jinou verzi zaznamená jako varování.

GitHub Actions workflow je během billing blokace nastaven pouze na ruční spuštění (`workflow_dispatch`). Push do feature větví ani otevření PR proto nespouští placený GitHub-hosted runner automaticky. Po obnovení billing lze workflow ručně spustit z GitHub Actions. Povinné ověření změn mezitím provádí lokální skript; lokální výsledek není GitHub status check.

## Spuštění ve Windows PowerShellu

Z kořene repozitáře:

    pwsh -NoProfile -ExecutionPolicy Bypass -File .\scripts\validate-local.ps1

S již nainstalovanými závislostmi:

    pwsh -NoProfile -ExecutionPolicy Bypass -File .\scripts\validate-local.ps1 -SkipInstall

Vlastní umístění reportu:

    pwsh -NoProfile -ExecutionPolicy Bypass -File .\scripts\validate-local.ps1 -ReportPath .\validation-report.json

Výchozí report se ukládá do dočasné složky uživatele, nikoli do repozitáře. Návratový kód procesu je 0 při úspěchu a nenulový při selhání. Skript nemění zdrojové soubory ani lockfile; instalace může vytvořit nebo změnit node_modules/.

## Reprodukovatelnost závislostí

Aktuální repozitář nemá package-lock.json. Proto nelze garantovat bitově reprodukovatelnou instalaci: npm může při dalších instalacích vyřešit jiné kompatibilní verze závislostí.

Doporučené následné zlepšení:
1. Zkontrolovat používané závislosti a jejich kompatibilitu.
2. Vygenerovat package-lock.json v Node.js 22/npm odpovídající verzi.
3. Zkontrolovat diff lockfile a ověřit čistou instalaci pomocí npm ci.
4. Až poté změnit workflow i lokální skript na npm ci.

Tento krok není automaticky proveden, aby se do projektu bez lokálního ověření nezanesl rozsáhlý a potenciálně chybný lockfile.

## Jak bezpečně vyřešit povinný GitHub check

Lokální skript nemůže vytvořit GitHub status check. Pokud merge blokuje povinný check, vlastník repozitáře musí zkontrolovat pravidla větve:

1. Otevři repozitář na GitHubu.
2. Přejdi do **Settings → Rules → Rulesets** a zkontroluj aktivní rulesety pro main. Ve starším nastavení zkontroluj **Settings → Branches → Branch protection rules**.
3. Najdi pravidlo, které chrání main, a sekci **Require status checks to pass before merging**.
4. Identifikuj přesný název blokujícího checku. Neodstraňuj kontroly naslepo.
5. Pokud jde o nedostupný GitHub Actions check a nemáš jinou CI službu, odeber pouze tento konkrétní povinný check. Zachovej požadavek na pull request, review a další bezpečnostní pravidla, která používáš.
6. Ulož změny a vrať se do PR. Zkontroluj, zda se blokace změnila.

Pokud je pravidlo spravované organizací nebo nemáš oprávnění, změnu musí provést správce. Nemaž workflow jen proto, abys skryl červený stav: workflow může být užitečné, jakmile se billing obnoví.

## Merge checklist

Před označením PR jako Ready for review:
- [ ] Aktualizuj větev a ověř, že testuješ aktuální PR commit.
- [ ] Zkontroluj git status; ideálně validuj čistý working tree.
- [ ] Spusť lokální CI a zkontroluj JSON report.
- [ ] Zkontroluj celý PR diff, ne pouze výsledek buildu.
- [ ] Ověř případné runtime/browser scénáře ručně.
- [ ] Zkontroluj branch protection a přesný důvod blokace.
- [ ] Neslučuj PR, pokud build selhal nebo není jasné, co přesně bylo ověřeno.

## Co lokální CI nepokrývá

Lokální produkční build není E2E test, browser test, bezpečnostní audit ani důkaz funkčnosti všech herních misí. Skript také nemůže změnit GitHub branch protection ani publikovat GitHub status check. Tyto limity musí zůstat viditelné v PR a v rozhodnutí o merge.
