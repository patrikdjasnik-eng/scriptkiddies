# Script kiddies 🥱
<p align="center">
  <strong>Learn bug bounty hunting by doing the work.</strong><br />
  A browser-based, free-to-play bug bounty simulation game built around realistic workflows, fictional targets and hands-on learning.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/🎮-Bug%20Bounty%20Simulation-8b5cf6?style=for-the-badge" alt="Bug bounty simulation game" />
  <img src="https://img.shields.io/badge/💸-Free%20to%20Play-16a34a?style=for-the-badge" alt="Free to play" />
  <img src="https://img.shields.io/badge/🌐-Browser%20Based-2563eb?style=for-the-badge" alt="Browser based" />
  <img src="https://img.shields.io/badge/🧪-Interactive%20Hacking%20Lab-f59e0b?style=for-the-badge" alt="Interactive hacking lab" />
  <img src="https://img.shields.io/badge/🛡️-Safe%20Simulation-0f766e?style=for-the-badge" alt="Safe simulation" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Three.js-000000?style=flat-square&logo=threedotjs&logoColor=white" alt="Three.js" />
  <img src="https://img.shields.io/badge/Lucide-Icons-F56565?style=flat-square" alt="Lucide icons" />
  <img src="https://img.shields.io/badge/Status-Active%20Development-orange?style=flat-square" alt="Active development" />
</p>
<img width="1909" height="991" alt="image" src="https://github.com/user-attachments/assets/2e412039-c4eb-49b6-b723-21cbc985ddf6" />

---

## 🧭 Overview

**Bounty Hunter** is a free-to-play educational game that introduces bug bounty hunting through practical, mission-based scenarios. Instead of simply clicking through dashboards, players investigate fictional environments, use command-line tools, inspect synthetic evidence, document findings and submit structured vulnerability reports.

The project combines a simulated operator workstation with a collection of guided security labs. It is designed for beginners who want to understand the workflow as well as more experienced players who want a safe environment to practise analytical thinking.

> **Important:** Bounty Hunter is a game and training simulation, not a real penetration-testing platform. Targets, terminal output, network activity, captures and evidence are fictional and locally simulated.

## 🖥️ Game experience

The game includes a virtual operator workstation inspired by a Linux desktop environment. Players can open applications, explore files, use a simulated terminal, read technical knowledge articles and work through investigation missions.

### What you can do

- 🧑‍💻 **Operate a virtual laptop** — desktop, application dock, windows and a simulated PowerShell-style command runner.
- 🎯 **Complete bug bounty missions** — investigate recon, web/API security, IDOR, SQL injection, cloud exposure, Wi-Fi analysis, incident response, SSRF and TLS configuration scenarios.
- 🛠️ **Practise with simulated tools** — Nmap, dig, whois, traceroute, Gobuster, Nikto, SQLmap, Burp Suite, Aircrack-ng, Wireshark, TShark, YARA, John the Ripper, Hashcat and additional utilities.
- 🌐 **Research in a fictional environment** — use the in-game search and bounty hub with fictional programs and profiles.
- 📁 **Collect and inspect evidence** — work with synthetic files, logs, hashes and investigation artefacts.
- 📝 **Write vulnerability reports** — prepare, validate and submit structured findings.
- 📚 **Learn as you play** — beginner guidance, contextual hints and a local knowledge base explain the purpose of commands and techniques.
- 🏅 **Earn progress through work** — XP and mission progression are tied to investigation objectives and report workflow, not simply launching a command.
- 💾 **Keep local progress** — supported player progress is stored in browser local storage.

## 🧭 Career paths

The first launch begins with a training-track choice. Red, Blue and Purple are professional security team roles; Black Hat is intentionally presented as a separate fictional adversary-perspective storyline, not as a legitimate professional specialization:

- 🔴 **Red Team** — offensive security workflows and vulnerability validation.
- 🔵 **Blue Team** — incident response, log analysis and defensive investigation.
- 🟣 **Purple Team** — adversary emulation paired with detection and validation.
- ⚫ **Black Hat storyline** — fictional adversary-perspective scenarios focused on operational traces, consequences and forensic follow-up.

The selected track is stored locally and changes the recommended mission order. All paths remain inside the fictional training environment.

## 💻 Interactive workstation

The virtual laptop includes an editable workspace with local persistence:

- **VS Code Lab** — create, open, edit and save files; run supported `.ps1` scripts in a restricted educational interpreter.
- **Notepad** — independent notes with automatic local draft persistence and explicit synchronization to `workspace/notes.txt`.
- **Virtual File Explorer** — browse evidence and workspace files.
- **PowerShell Lab** — simulated file commands such as `New-Item`, `Get-Content`, `Set-Content`, `Remove-Item` and `code`.
- **Docker Lab** — manage fictional training images and simulated container start/stop lifecycle.

These applications are functional game simulations, not replacements for native VS Code, Docker Engine or an operating-system shell. Files, virtual directories, notes and container state are stored in browser local storage. The workspace supports safe file creation, directory creation, reading, writing and deletion within `workspace/`. The restricted PowerShell runner processes a documented subset of variable assignment, `Write-Host`/`Write-Output`, `Resolve-DnsName`, `Get-Content` and `pwd`; unsupported commands are reported rather than executed. Docker image names are allowlisted and the simulated lifecycle supports run, start, stop and remove. No host processes, containers, network ports or external services are started.

## 🧪 Mission labs

The current mission set includes:

| Mission | Training focus |
| --- | --- |
| First Infrastructure Recon | Asset discovery and reconnaissance |
| Exposed API Documentation | API surface and documentation review |
| Night Incident | Incident response and log analysis |
| Someone Else's Parcel | Insecure Direct Object Reference (IDOR) |
| Suspicious Parameter | SQL injection investigation |
| Public File Storage | Cloud storage exposure |
| Radio Silence | Safe, synthetic Wi-Fi analysis |
| Forgotten Token | API token exposure |
| Webhook Out of Control | SSRF and URL validation |
| Weak TLS | TLS versions, certificates and security headers |

Mission objectives guide the player from initial analysis through evidence collection and reporting. Later steps require the relevant earlier objectives to be completed.

## 🧰 Technology stack

| Technology | Purpose |
| --- | --- |
| React | Component-based user interface |
| TypeScript | Typed application logic |
| Vite | Development server and production bundling |
| Three.js | Lightweight 3D workstation visuals |
| Lucide | Interface icons |
| CSS | Responsive layout and desktop/workstation styling |
| Browser localStorage | Local player progress and selected game state |

## 🏁 Getting started

### Requirements

- Node.js **20.19+** or **22.12+**
- npm
- Git (only if you are cloning the repository)

### 🪟 Windows – PowerShell

Open PowerShell in the project folder (the folder containing `package.json`) and run:

```powershell
# Check Node.js and npm
node --version
npm --version

# Install project dependencies
npm install

# Start the development server
npm run dev
```

Vite prints the local address in the terminal. Open it in your browser (usually `http://localhost:5173/`).

### 🐉 Kali Linux

If you do not have Node.js and npm installed yet, install them first:

```bash
sudo apt update
sudo apt install -y nodejs npm git
```

Check that your Node.js version meets the requirement above. Then, from the project directory, run:

```bash
# Install project dependencies
npm install

# Start the development server
npm run dev
```

Open the local URL printed by Vite in your browser (usually `http://localhost:5173/`).

> **Note:** The project requires Node.js **20.19+** or **22.12+**. The version supplied by a Linux distribution may be older. If `node --version` reports an older release, install a supported Node.js version before continuing.

### Create a production build

On Windows PowerShell or Kali Linux:

```bash
npm run build
```

The build runs TypeScript checks, creates the production bundle in `dist/` and checks the configured asset budget.

### Check the asset budget separately

After creating the build:

```bash
npm run check:assets
```

The production package has a configured maximum size budget of **10 GB**. The build checks the `dist/` directory, warns from 80% of the limit and fails if the configured maximum is exceeded. See [docs/ASSET_BUDGET.md](docs/ASSET_BUDGET.md) and [game.config.json](game.config.json) for the budget rules.

## 📚 Practical tool manuals and lab checks

The Czech practical manuals describe the exact behavior currently implemented by the compatibility engines:

- [Nmap — practical Czech manual](docs/NMAP_PRACTICAL_MANUAL_CS.md)
- [sqlmap — practical Czech manual](docs/SQLMAP_PRACTICAL_MANUAL_CS.md)
- [CLI compatibility matrix](docs/LAB_CLI_COMPATIBILITY.md)

Run the deterministic CLI regression checks before changing an engine:

```bash
npm run test:lab
```

The tests cover supported fixture behavior, invalid arguments, unsupported output options and the external-target boundary. They do not replace the full TypeScript/Vite production build.

## 🔒 Safety and simulation boundaries

Safety is a core design requirement:

- All organizations, users, programs, hosts and findings are fictional.
- Targets use reserved or fictional namespaces such as `.test` and `.lab`.
- Commands are handled by an in-game interpreter and deterministic local fixtures; they are **not** executed by the host operating system.
- Network discovery, scans, HTTP responses, packet captures and tool output are simulated. The game does not send requests to external targets.
- Wi-Fi and password-analysis scenarios use synthetic training data. They do not capture real traffic, deauthenticate devices or crack real credentials.
- The in-game bounty hub and search are local game features, not integrations with real bounty platforms.

Do not use the game as a substitute for authorised security testing, professional tooling or a real-world security assessment.

## 🗺️ Roadmap

The project is under active development. Planned areas include:

- More investigation scenarios and progressively harder objectives.
- Deeper terminal workflows and richer simulated command output.
- More realistic evidence handling and report-quality evaluation.
- Additional knowledge-base content and contextual learning.
- Further polish to the virtual workstation and responsive experience.

## 🤝 Contributing

Ideas, bug reports and improvements are welcome. When contributing, please keep the simulation boundary intact: new labs and tools should use fictional targets and local synthetic data rather than contacting real systems.

## 📜 Project status

Bounty Hunter is an actively developed prototype. Features, mission content and interfaces may change as the game evolves.

---

<p align="center">
  <strong>Explore. Investigate. Verify. Report.</strong><br />
  Learn the bug bounty workflow — safely, one mission at a time.
</p>
