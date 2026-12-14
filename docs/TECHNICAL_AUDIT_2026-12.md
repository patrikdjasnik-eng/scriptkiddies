# Technický audit — stav při zahájení rozšíření

Datum auditu: 14. 12. 2026  
Repozitář: `patrikdjasnik-eng/scriptkiddies`

## Shrnutí

- Výchozí/produkční větev repozitáře je `main`.
- Otevřený PR #7 (`feature/rabbitos-desktop-shell`) je Draft, není sloučený a jeho popis výslovně uvádí, že build a testy čekají na ověření.
- PR #7 doplňuje navigaci virtuálním workspace, vytváření souborů/složek, otevírání ve VS Code Lab a mazání souborů s potvrzením. Jde o virtuální filesystem v localStorage, nikoliv hostitelské soubory.
- `package.json` definuje Vite/React/TypeScript build jako `tsc -b && vite build && npm run check:assets`. V tomto vzdáleném auditu nebylo možné spustit lokální build ani browser testy.
- Aplikace má boot/UEFI a instalaci RabbitOS, výběr kariérní cesty, virtuální notebook, terminálový simulátor, editor, File Manager, Docker simulátor, Browser, Bounty Hub, znalostní bázi a 10 misí.
- Hlavní herní logika je soustředěna ve velkém `src/LaptopLab.tsx` (přibližně 115 kB podle načteného obsahu). To zvyšuje riziko regresí a komplikuje testování jednotlivých aplikací.
- Současné mise jsou převážně vedené scénáře s deterministickými simulovanými výstupy. SQLi je zatím základní laboratorní kontrola, ne plnohodnotný databázový lab. Kerberos/AD laboratoř v aktuálně prohlédnutém seznamu misí není.
- README správně popisuje hranice simulace a současný stav jako prototyp, ale roadmapa je příliš obecná vzhledem k cíli realistického pentest tréninku.

## Ověřené nedostatky a rizika

1. **Nedokončený PR #7:** Draft a bez potvrzeného CI/buildu. Nesmí být označen jako hotový ani automaticky sloučen.
2. **Monolitická implementace:** LaptopLab kombinuje mise, nástroje, stav aplikací, persistence i UI. Rozdělit po doménách a zachovat veřejné kontrakty.
3. **Nedostatečná hloubka laboratoří:** seznam misí existuje, ale názvy technik samy o sobě nezajišťují realistický nácvik. Je nutný společný lab runtime, fixture data, stavové přechody a testovatelné výsledky.
4. **Nedostatečný report workflow:** report musí být prvotřídný datový artefakt napojený na evidence, ne pouze poslední textové pole mise.
5. **Virtuální notebook:** aplikace musí sdílet soubory, historii, identitu, síťový kontext, logy a důkazy. Izolované demo panely vytvářejí dojem OS, ale neučí souvislý pracovní postup.
6. **Vizuální systém:** nejprve sjednotit komponenty, typografii, stavy a responsivitu; až poté přidávat dekorativní grafiku.
7. **Simulační hranice:** nesmí dojít k nechtěnému spuštění příkazů hostitelského OS, odchozím požadavkům nebo přístupu k reálným účtům a souborům.

## Stav větví a rozhodnutí

- `main` zůstává jedinou produkční/default větví.
- `feature/rabbitos-desktop-shell` obsahuje otevřený Draft PR #7.
- PR #7 zatím neslučovat bez lokálního `npm ci`, `npm run build`, testů a ručního ověření File Manageru na desktopu i mobilu.
- Nová práce na tréninkové architektuře má probíhat ve feature větvích a přes PR. Produkční `main` se nemá měnit neověřenými hromadnými zásahy.

## Co musí následovat

- Dokončit a otestovat File Manager PR #7.
- Rozdělit LaptopLab na menší moduly bez změny chování.
- Zavést typované kontrakty LabDefinition/LabState/LabAction/LabObservation/EvidenceRecord/AssessmentResult.
- Postavit první end-to-end SQLi a IDOR laboratoře s opravou a retestem.
- Implementovat report builder napojený na evidence.
- Připravit syntetickou AD/Kerberos doménu s Blue Team telemetrií.
- Přidat testy bezpečnostní hranice: žádný host shell, žádný egress a žádný přístup k hostitelským souborům.
