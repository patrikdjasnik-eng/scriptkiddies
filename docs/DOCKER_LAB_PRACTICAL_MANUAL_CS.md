# Docker CLI – praktický manuál laboratorního runtime

> Verze manuálu: 1.0  
> Prostředí: RabbitHollow / BH-LAB  
> Rozsah: lokální simulace image a lifecycle kontejnerů

## 1. Co Docker řeší

Docker umožňuje vytvářet a spouštět kontejnery z image. Kontejner představuje izolované prostředí pro aplikaci a její závislosti. V reálném systému je za jeho běh odpovědný Docker Engine.

V RabbitHollow se žádný skutečný Docker daemon nespouští. Příkazy mění pouze lokální metadata virtuálních kontejnerů uložená v herní aplikaci. Neexistují host procesy, mounty, síťové namespace ani publikované porty.

## 2. Nápověda a verze

```powershell
docker --help
docker version
```

Výstup označuje laboratorní implementaci. Neověřuje instalaci Docker Desktop ani spojení s reálným daemonem.

## 3. Image katalog

```powershell
docker images
```

Dostupné image:

| Image | Velikost | Výukový účel |
|---|---:|---|
| `bh-nginx:training` | 42 MB | Webový server |
| `bh-python:lab` | 68 MB | Python cvičení |
| `bh-analyst:latest` | 95 MB | Analytická pracovní stanice |

Image se nestahují. Katalog je vestavěný a neumožňuje jiné názvy.

## 4. Výpis kontejnerů

```powershell
docker ps
docker ps -a
```

- `docker ps` zobrazí pouze běžící kontejnery.
- `docker ps -a` nebo `docker ps --all` zobrazí běžící i zastavené kontejnery.

Výpis obsahuje ID, image, stav a jméno. Porty nejsou publikované na hostitele.

## 5. Vytvoření a spuštění

```powershell
docker run bh-nginx:training
docker run -d bh-python:lab
docker run --name web bh-nginx:training
docker run -d --name analyst bh-analyst:latest
```

Podporované argumenty:

- `-d` / `--detach` – zaznamená požadavek na detached režim.
- `--name NAME` – nastaví jedinečné jméno kontejneru.
- Jeden image z vestavěného katalogu.

Kontejner se vytvoří ve stavu `running`. Neprobíhá start procesu ani otevření portu. Pokud jméno vynecháš, engine vybere první volné jméno `lab-N`.

### Zakázané volby

```powershell
docker run -p 8080:80 bh-nginx:training
docker run -v C:\data:/data bh-python:lab
docker run --privileged bh-analyst:latest
```

Tyto volby jsou odmítnuté. Laboratoř nepodporuje host port mapping, volumes, privileged mode ani vlastní síťové nastavení.

## 6. Životní cyklus

### Zastavení

```powershell
docker stop web
```

Zastaví běžící fixture kontejner. Zastavení již zastaveného kontejneru vrátí chybu.

### Opětovné spuštění

```powershell
docker start web
```

Spustí zastavený kontejner. Spuštění již běžícího kontejneru vrátí chybu.

### Odstranění

```powershell
docker rm web
```

Odstraní pouze zastavený kontejner. Běžící kontejner nejprve zastav. `docker rm -f` není podporováno.

### Kompletní workflow

```powershell
docker images
docker run -d --name web bh-nginx:training
docker ps
docker stop web
docker ps -a
docker start web
docker stop web
docker rm web
docker ps -a
```

## 7. Chybové stavy

| Situace | Chování |
|---|---|
| Neznámý image | Explicitní chyba a odkaz na `docker images`. |
| Duplicitní jméno | Kontejner se nevytvoří. |
| Neznámé ID/jméno | Příkaz lifecycle vrátí chybu. |
| Stop již zastaveného | Chyba; stav se nemění. |
| Start již běžícího | Chyba; stav se nemění. |
| Odstranění běžícího | Odmítnuto; nejprve použij `docker stop`. |
| Nepodporovaný přepínač | Explicitní chyba, nic se nepředává host shellu. |
| Neuzavřená uvozovka | Chyba tokenizeru. |

## 8. Persistence a propojení s UI

CLI a grafický Docker Lab používají stejný stav kontejnerů. Změna přes `docker run`, `start`, `stop` nebo `rm` se projeví v grafickém panelu. Stav se ukládá do lokálního herního úložiště prohlížeče.

## 9. Přesná kompatibilita

Implementováno: `ps`, `ps -a`, `ps --all`, `images`, `run`, `-d`, `--detach`, `--name`, `start`, `stop`, `rm`, `help`, `version`.

Není implementováno: skutečný Docker Engine/API, image pull/build/push, registry, port publishing, volumes, networks, exec, logs, inspect, compose, privileged režim, resource limits, healthchecks, orchestrace a všechny další upstream volby.

> Jde o výukový lifecycle simulátor. Nejde o Docker kompatibilní runtime a nemůže spouštět kontejnery.
