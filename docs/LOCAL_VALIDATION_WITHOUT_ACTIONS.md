# Lokální validace bez GitHub Actions

## Proč

Projekt má workflow `.github/workflows/build.yml`, které při pushi do `main` a při PR do `main` spouští instalaci balíčků a produkční build. Pokud GitHub Actions nemůže běžet kvůli billing limitu, lze stejnou definovanou build pipeline spustit lokálně.

Tento postup neobchází technické kontroly. Pouze přesouvá jejich vykonání z GitHub-hosted runneru na vývojářský počítač.

## Požadavky

- Windows PowerShell 7 (funguje i Windows PowerShell 5.1).
- Node.js 20 nebo novější; workflow používá Node.js 22.
- npm dostupné v PATH.
- Síťové připojení pro první instalaci závislostí.

## Spuštění

V kořeni checkoutnutého repozitáře:

```powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File .\scripts\validate-local.ps1
```

Skript:
1. Ověří Node.js, npm a `package.json`.
2. Nainstaluje závislosti přes `npm install --no-package-lock --no-audit --no-fund`.
3. Spustí `npm run build`, tedy TypeScript build, Vite build a kontrolu asset budgetu.
4. Ověří existenci výstupní složky `dist/`.

Pokud jsou závislosti už nainstalované:

```powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File .\scripts\validate-local.ps1 -SkipInstall
```

Skript nemění zdrojové soubory ani lockfile. Instalace může vytvořit nebo změnit lokální `node_modules`.

## Důležité omezení

- Úspěšný lokální build není totéž jako browser/E2E testy, kontrola PR nebo bezpečnostní audit.
- Aktuální `main` neobsahuje `package-lock.json`; instalace proto není plně reprodukovatelná. Doporučený samostatný krok je vytvořit a commitnout npm lockfile po ověření kompatibility závislostí.
- Lokální build nemůže sám změnit GitHub branch protection. Pokud je konkrétní GitHub Actions check nastaven jako povinný, musí vlastník repozitáře upravit pravidla větve nebo daný check nahradit dostupnou kontrolou.
- Neoznačuj PR jako ověřený, dokud skript skutečně neproběhne úspěšně na aktuálním head commitu.

## Doporučený workflow

1. Aktualizovat feature větev.
2. Spustit lokální validaci.
3. Zkontrolovat `git status` a diff; necommitovat build artefakty ani lokální závislosti.
4. Zkontrolovat PR diff a případné konflikty.
5. Teprve poté označit PR jako Ready for review a sloučit, pokud GitHub pravidla dovolují.
