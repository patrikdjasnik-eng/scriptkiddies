# RabbitHollow Mobile Launcher a synchronizace

## Cíl

Mobilní vstupní obrazovka je součástí stávající aplikace Script Kiddies. Nevytváří druhý produkt ani samostatný Replit projekt. Po spuštění zobrazí animované RabbitHollow jádro, ověří dostupnost GitHubu a načte aktivitu repozitáře. Poté uživatel pokračuje do existujícího RabbitOS, instalace nebo výběru kariérní cesty.

## Co tato implementace dělá

- Mobilně orientovaný boot screen s animovaným jádrem, orbitami a skenovacím efektem.
- Automatické načtení posledních commitů a sloučených pull requestů z veřejného repozitáře patrikdjasnik-eng/scriptkiddies.
- Porovnání posledního známého commitu a merge s předchozí návštěvou prohlížeče.
- Ruční opakování kontroly, stav offline a možnost pokračovat bez GitHubu.
- Čeština a angličtina pro celý launcher.
- Respektování prefers-reduced-motion, safe areas a šířky od 320 px.
- PWA manifest a service worker pro instalaci na podporovaných Android/iOS prohlížečích a aktualizaci statických assetů při nasazení nové verze.

## Důležité rozlišení: GitHub aktivita vs. aktualizace aplikace

Prohlížečová aplikace nemůže sama provést git pull, změnit svůj nasazený zdrojový kód ani bezpečně sloučit změny do lokálního pracovního stromu. Launcher proto odděluje:

1. **GitHub activity sync:** čte veřejná metadata commitů a merge událostí.
2. **App shell update:** service worker obnovuje statické soubory až poté, co je nová verze aplikace nasazena na hostingu.

Nový commit v GitHubu se nestane automaticky novým produkčním kódem, dokud není změna sestavena a nasazena. Launcher záměrně nestahuje ani nespouští neověřený kód. Synchronizace metadat není Git merge.

## Přístup a soukromé repozitáře

Aktuální verze používá veřejné GitHub REST endpointy bez tokenu. Token není v aplikaci ani v localStorage. Pro soukromé repozitáře je nutné doplnit serverovou proxy nebo nativní secure-storage vrstvu a autorizaci s minimálními oprávněními. Osobní access token nesmí být vložen do frontendového bundle ani ukládán do běžného browser storage.

## Instalace na mobil

Aplikace je v této fázi responzivní PWA:
- Android: otevři nasazenou aplikaci v podporovaném prohlížeči a zvol instalaci / Přidat na plochu.
- iOS: otevři aplikaci v Safari a použij Sdílet → Přidat na plochu. Dostupnost PWA funkcí závisí na verzi iOS.
- iPhone 5 a další starší zařízení nejsou garantována jako instalovatelná; minimální podporu určuje prohlížeč a systém. Rozložení je navrženo od šířky 320 px, ale to samo o sobě nezaručuje kompatibilitu starého iOS.

## Další kroky

- Ověřit launcher na fyzickém Android telefonu a iPhonu.
- Doplnit automatické testy pro GitHub API výpadky, rate limit, prázdný seznam merge a offline režim.
- Připravit nativní Capacitor balíčky až po ověření PWA UX a cílových minimálních verzí Android/iOS.
- Rozšířit bezpečný přehled repozitářů až po definici serverové autentizace; nikdy nepřidávat GitHub token do klienta.
