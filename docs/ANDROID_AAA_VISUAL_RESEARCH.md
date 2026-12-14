# RabbitHollow Android AAA Visual Research & Product Direction

> Research snapshot: 14 December 2026. This is a curated design study of representative high-production-value Android titles, not a claim that every Android game was exhaustively audited. The goal is to extract reusable interaction and presentation principles for RabbitOS / Script Kiddies without copying protected assets, layouts pixel-for-pixel, characters, logos, or distinctive branded artwork.

## 1. Reference set

| Reference title | Useful design lesson | What RabbitHollow can adapt |
|---|---|---|
| Genshin Impact | Strong world identity, readable exploration HUD, layered menus, persistent progression | A recognizable security-world identity, mission map, clear objective hierarchy |
| Wuthering Waves | High-contrast action feedback, cinematic transitions, strong character/ability hierarchy | Crisp feedback for tool execution, findings, evidence collection and mission milestones |
| Honkai: Star Rail | Information-dense but structured menus, strong card hierarchy, clear progression | Program cards, course tracks, report states, credential collection |
| Zenless Zone Zero | Editorial typography, bold graphic panels, distinct visual rhythm | Premium campaign banners, editorial mission briefs, varied panel compositions |
| Diablo Immortal | Loot tiers, inventory, crafting, reward anticipation and readable item comparison | Researcher reputation, gear progression, tool unlocks, credential rewards (not pay-to-win) |
| Call of Duty: Mobile | Fast access to loadouts, clear match status, thumb-friendly controls | Quick launcher, saved tool presets, mission status and bottom navigation |
| PUBG MOBILE | Large-screen map awareness, contextual controls and readable state | Lab topology overview and contextual actions that do not obscure the working surface |
| Delta Force | Tactical information hierarchy and equipment presentation | Operator workstation, equipment loadout, security operation briefings |
| Arena Breakout | High-stakes inventory and extraction loop, strong consequence feedback | Evidence chain-of-custody, mission risk, report acceptance and debrief |
| Destiny: Rising | Sci-fi world-building and strong visual framing | Original RabbitHollow world motifs, faction/program identities and atmospheric hero panels |
| Warframe | Modular equipment identity, dense collection management and long-term mastery | Tool catalog, upgrade paths and specialist career tracks |
| Alien: Isolation | Restrained lighting, diegetic interfaces and tension through sound/space | Dark lab atmosphere, restrained alert states and incident investigation screens |
| GRID Legends | Strong motion, readable telemetry and performance-conscious presentation | Clear system telemetry, network metrics and visual state changes |
| Dead Cells | High-contrast readability and responsive input feedback | Large touch targets, fast feedback and readable compact mobile UI |
| Prince of Persia: The Lost Crown | Strong map/quest readability and contextual navigation | Quest chain, objective breadcrumbs and map-based lab discovery |
| Resident Evil mobile/console ports | Deliberate pacing, clear inventory and contextual interaction | Forensic review, artifact inspection and focused evidence workflows |
| Assassin's Creed Mirage | Environmental storytelling and coherent world navigation | Discoverable lab locations, contextual program details and mission narrative |

The reference set deliberately spans live-service RPGs, tactical shooters, extraction games, premium ports, action games and racing titles. They solve different problems; no single title is a universal UI template.

## 2. Cross-game patterns worth adopting

### Visual identity
- Build a recognizable world, not a generic admin dashboard: consistent material language, iconography, typography, lighting and motion.
- Use one dominant visual focal point per screen. Hero panels should explain the current activity rather than become decorative wallpaper.
- Use restrained glow, gradients, depth and motion as state feedback. Avoid glowing every control at once.
- Distinguish content types through shape and hierarchy: missions, programs, reports, tools, inventory, credentials and ads should not look interchangeable.
- Use original RabbitHollow iconography and fictional organizations. Do not copy game logos, character art, proprietary fonts or exact screen compositions.

### Information architecture
- Separate top-level destinations from contextual actions.
- Make the current objective, active target, progress and next action immediately visible.
- Keep frequently used actions one or two taps away.
- Put advanced settings and rarely used operations behind secondary navigation.
- Use consistent status language across the terminal, browser, proxy, packet viewer, SIEM and report builder.

### Feedback and motion
- Every interaction needs immediate visible feedback: pressed state, loading/progress, success, warning or error.
- Use short transitions for app/window changes and meaningful longer transitions only for major mission or reward moments.
- Never rely on color alone: pair state color with a label, icon and text.
- Avoid animations that delay terminal input or make evidence/report data harder to read.

### Progression and economy
- Borrow the clarity of RPG progression: skill tracks, unlock conditions, equipment tiers, collection pages and mission rewards.
- Keep learning outcomes separate from cosmetic rewards.
- Certification-like credentials in the game must be clearly labelled as in-game records, not real professional qualifications.
- Any reward multiplier should be earned through demonstrated knowledge and must not imply real-world bounty income.

## 3. Android-first adaptation

The mobile target is a dedicated phone experience, not a desktop window scaled down.

### Navigation
- Use a persistent bottom navigation for the primary destinations: Home, Missions, Tools, Academy and Profile.
- Use one focused full-screen app at a time. Avoid overlapping desktop-style windows on narrow screens.
- Provide a compact top bar with current mission, connection/lab state and a clear back action.
- Use bottom sheets for secondary actions and contextual details; use full-screen pages for terminal, browser, report editor and course exams.
- Keep navigation state predictable when the Android Back action is used.

### Touch ergonomics
- Give primary actions comfortable touch targets (aim for at least 48 dp on Android).
- Place frequently used controls within natural thumb reach; keep destructive actions separated from common actions.
- Prefer direct taps on cards and objects over tiny toolbar icons.
- Provide clear pressed, selected, disabled and loading states.
- Make forms keyboard-aware: scroll focused fields into view and keep submit actions reachable.

### Screen and device adaptation
- Respect Android status/navigation bars, display cutouts and safe insets.
- Support narrow portrait screens first, then landscape/tablet layouts without clipping.
- Avoid fixed pixel heights for content panels; use flexible rows and scrollable regions.
- Keep code and terminal text horizontally scrollable, selectable and legible.
- Offer text scaling, reduced motion and high-contrast options.
- Preserve progress across app restarts and handle storage quota / unavailable storage safely.

### Performance
- Prioritize stable frame pacing and low input latency over unnecessary visual effects.
- Lazy-render secondary application screens and large course/program lists.
- Use CSS transforms and opacity for small transitions; avoid expensive full-screen blur or continuously animated backgrounds.
- Provide quality tiers: Low (minimal effects), Balanced (default), High (additional atmosphere).
- Profile on real Android hardware for sustained sessions, memory pressure, thermal behavior and battery use. A successful desktop build is not proof of Android readiness.

## 4. RabbitHollow art direction

**Direction:** "Tactical cyberpunk field workstation" — a restrained mix of premium sci-fi RPG presentation, tactical shooter information hierarchy and a believable analyst desktop.

- Base palette: graphite / ink navy; secondary surfaces in slate; muted violet for identity; teal for verified/defensive states; amber for attention; red only for dangerous or failed states.
- Typography: strong compact display face for mission titles; highly legible neutral sans for UI; monospaced text only for commands, evidence IDs, hashes and technical output.
- Surfaces: layered panels with subtle borders, low-intensity inner highlights and controlled depth. Avoid glassmorphism on every panel.
- Motifs: signal traces, topographic network maps, telemetry ticks, scan rings, evidence stamps and original RabbitHollow insignia.
- Motion: subtle boot sequence, scanner sweep on mission launch, evidence capture confirmation, report status transition and credential reveal.
- Audio: optional, short UI confirmations and warning cues; all information must remain understandable with sound muted.

## 5. Product screens to build

1. **Operator Home:** current rank, daily contract, active mission, quick launch, academy progress and a restrained sponsored tile.
2. **Mission Board:** client/program identity, scope badge, difficulty, reward range, estimated effort and prerequisite skills.
3. **Notebook:** focused full-screen terminal/browser/editor/files; shared runtime and shared evidence state.
4. **Tool Catalog:** searchable categories, compatibility status, examples and a clear "supported in this lab build" indicator.
5. **Academy:** learning path, lessons, timed or untimed knowledge checks, attempt history and local game credentials.
6. **Disclosure Network:** program directory, scope, out-of-scope assets, safe-harbor policy, report composer, triage states and reputation.
7. **Evidence Vault:** chain-of-custody metadata, hashes, timestamps, artifact preview and redaction controls.
8. **Profile / Loadout:** career track, skills, credentials, tool presets, inventory and accessibility settings.

## 6. Design guardrails

- Never reproduce another game's logo, art, characters, maps, music, text or exact screen composition.
- Do not use real bug bounty platform branding as if this were affiliated with them. Use original names and fictional companies.
- Label fictional advertisements as "SPONSORED · FICTIONAL IN-GAME AD"; never disguise them as real endorsements.
- Label all bounty amounts and rewards as virtual in-game credits/XP. Do not imply real payouts.
- Label all Academy credentials as local game credentials, not accredited certificates.
- Keep the security sandbox isolated. UI polish must not imply that a simulated scan touched a real network.
- Make the Android experience functional on the target device before calling it complete: test navigation, keyboard, scrolling, orientation, safe areas, persistence and long-session performance.

## 7. Research references

- Android Developers — game engine overview and Unity/Unreal guidance: https://developer.android.com/games/engines/engines-overview
- Android Developers — controller ergonomics, grouped UI, focus and input practices: https://developer.android.com/games/sdk/game-controller/recommended-practices
- Android Developers — gamepad/UI behavior and input contexts: https://developer.android.com/games/sdk/game-controller/essential-design-considerations
- Unity — video game UI/UX, HUD, feedback, menus, accessibility and playtesting: https://unity.com/blog/video-game-ui-ux-basics
- Android Developers Blog — graphics/performance, Vulkan and Android Dynamic Performance Framework: https://android-developers.googleblog.com/2025/03/building-excellent-games-with-better-graphics-and-performance.html
- Android Central — curated premium Android game selection (2026): https://www.androidcentral.com/best-premium-android-games
- VGTimes — curated list of AAA/console-quality mobile ports and games (2026): https://vgtimes.com/top-and-the-best/166194-pc-console-games-on-android-iphone.html

These references are starting points for design review, not a complete catalogue of all Android games or a controlled benchmark of every title.
