# LCARS OS

A complete, static, TNG/Voyager-inspired **browser starship simulator**. Black-screen LCARS geometry, numbered control rails, condensed type, warm/cool segmented bars and an instrument for every station aboard the fictional **USS Wayfarer, NX-74209**.

This is an original fan interface, not a real operating system, ship-control system, proprietary LCARS47 reproduction, or official Star Trek product. Ship telemetry, personnel, messages, weapons and clearances are fictional training data. Real browser measurements and public web sources are labelled separately.

## Run — no build or runtime dependencies

Open `index.html` directly in a modern browser, or serve the directory:

```sh
python3 -m http.server 8000
```

Visit `http://localhost:8000`. GitHub Pages works without configuration changes: https://qs-aus.github.io/lcarsos/

Touch **INITIALISE** to boot and unlock Web Audio. No microphone permission is requested until you explicitly enable voice. Classic scripts (not ES modules), embedded audio buffers and a self-hosted font deliberately support `file://`; no npm install or build step is needed to use the app. External reference queries still require internet access.

## Programs

Every program has working controls; most have multiple hash-routed sections.

| Program                  | Sections / operations                                                                                                                                                                                                                   |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Master Situation Display | Live local clock/date/stardate, simulated ship resource bars, clickable SVG deck cross-section, program directory, operations ticker                                                                                                    |
| Engineering              | Animated warp core, intermix adjustment, containment fluctuation/recovery, three-stage ejection, power/EPS transfers, six shield facings, deflector calibration, structural fields, bio-neural nodes, damage-team dispatch, diagnostics |
| Computer                 | Local command/request interface, conversation history, STAPI/Wikipedia/weather sources, actual uplink reachability tests, opt-in wake-word recognition, speech synthesis, audio controls                                                |
| Astrometrics             | Pannable/zoomable canvas map, star selection, planet/system metadata, long-range overlay, stellar catalogue, course analysis and handoff to helm                                                                                        |
| Long Range Scan          | Animated sweep, active/passive mode and range, contact analysis, locally archived scan reports                                                                                                                                          |
| Navigation / Helm        | Destination/heading/mark/warp plotting, staged engagement, all stop, TNG/Voyager warp approximation and travel calculator, six-digit coordinate keypad, d-pad / arrow keys                                                              |
| Tactical                 | Six-facing shields, staged target locks and weapon firing, phaser capacitor / torpedo inventory, green/yellow/red/blue conditions, three-officer self-destruct training countdown and abort                                             |
| Sickbay / Medical        | Patient selector, protected vitals, animated illustrative biobed ECG, clearance-gated clinical records, EMH activation and protocols                                                                                                    |
| LCARS Database           | Original personnel/medical/systems/mission/facilities/technical indexes, query and record viewer, computer-core notes, live STAPI character/episode/series retrieval, explicit metadata saving, validated JSON import/export            |
| Molecular Analysis       | Rotating/pauseable water, methane, carbon dioxide and benzene ball-and-stick models; composition, bond angles, illustrative spectroscopy, analysis archiving                                                                            |
| Communications           | Hailing frequencies, identification, persistent local message queue with simulated delivery, combadge voice/data routing, relay selection/calibration                                                                                   |
| Science / Visual Sensors | Animated procedural viewscreen, magnification, spectral filters, frame metadata capture, spectral analysis and field-tricorder surveys                                                                                                  |
| Holodeck                 | Five programs, staged program start, end/arch controls, matrix resolution/recompile, safety interlock authorisation                                                                                                                     |
| Chronometer              | Local/world clocks with IANA time zones, bidirectional stardate conversion, countdown timers and future alarms                                                                                                                          |
| Calculator               | Safe parsed scientific arithmetic, powers, factorial, percent, trig, roots/logs, degree/radian switch, answer/memory, history                                                                                                           |
| Sketchpad                | Touch/mouse drawing, seven LCARS colors, stroke width, eraser, undo, clear, local save/reload and PNG export                                                                                                                            |
| Files                    | Browser-local virtual text filesystem, create/open/edit/save/rename, staged deletion, text downloads                                                                                                                                    |
| Terminal                 | `help`, `ls`, `cat`, `touch`, `write`, `rm`, `clear`, `date`, `whoami`; shared virtual files, command history and ship commands; no eval or real OS shell                                                                               |
| System Monitor           | Measured FPS, JS heap when available, logical cores, approximate device memory, connection data, optional battery telemetry, browser capabilities, operations log/export                                                                |
| Tri-Grid                 | Solvable 5×5 Lights Out strategy puzzle, move count, five difficulty levels, saved best score                                                                                                                                           |
| Blackjack                | Shuffled 52-card rounds, ace handling, hit/stand/double, dealer stands on 17, local training credits, rules                                                                                                                             |
| Web Viewer               | HTTPS URL bar, sandboxed iframe, external-tab fallback, persistent bookmarks; many sites block framing                                                                                                                                  |
| Personal Log             | Stardate-stamped entries, optional one-phrase dictation, archive/deletion, JSON export                                                                                                                                                  |
| Crew Manifest            | Clearance-filtered fictional crew directory, duty assignments and search                                                                                                                                                                |
| Access Terminal          | On-screen F1–F12, alphanumeric, punctuation, numeric and directional keys; inserts into the last focused input, shortcuts reference                                                                                                     |
| Command Network          | Original bridge/PADD/tricorder/desk endpoints, clearance-checked station commands and console profile reassignment                                                                                                                      |
| Standby                  | Slowly drifting clock, suspend/resume, microphone shutdown                                                                                                                                                                              |
| Status / Settings        | Clearances 1–5 with staged officer login, theme, mute/volume, diagnostic links, shutdown/reinitialisation, attribution                                                                                                                  |

Routes such as `#/engineering/warp-core` support browser back/forward and Pages deep links. Invalid routes fall back to the main display. Phone layout replaces the left rail with **STATION MENU**. Reduced motion follows the operating system preference. Focusable controls use visible keyboard focus.

## Computer commands

Use the bottom command field, Computer, or Terminal:

- `open science`
- `run diagnostics`
- `scan sector`
- `search crew manifest for Venn`
- `Computer, what are Sera's vital signs?` (clearance 4 or 5; returns resting pulse **68 bpm**)
- `Computer, reroute 5 percent power to shields` (stages the transfer; complete its four confirmations)
- `route status to helm`
- `raise red alert` (stages alert selection, confirmation and `ALPHA-47` authorisation)
- `blue alert` (same staged workflow)
- `clear alert`

Vital-sign and personnel subjects are tokenized, punctuation and straight/curly possessive `'s` are removed, and stopwords are matched as whole words. Names are never mangled by substring removal.

**Voice:** Computer → Voice/audio → enable listening. Only final utterances beginning with “Computer” execute commands; a wake word alone arms the next complete utterance for eight seconds. Ordinary conversation is ignored unless an explicit combadge channel is open. Browser speech recognition support/permissions vary and may use the browser vendor's remote speech service. The app never stores audio recordings. Speech output is opt-in.

## Confirmation sounds and safety

Sound files supplied by the repo owner: `LCARSLoad.au` and `Terminate.au`, converted to small MP3 + OGG assets. `js/sound-data.js` embeds the MP3 bytes for direct-file compatibility. Audio is decoded **once**, after touch, using Web Audio; playback uses `AudioBufferSourceNode`, never HTML audio. Every control chirps. Each staged confirmation rises in playback rate; the final commit layers three pitched slices into a confirmation chord. Wrong codes play a low-pitched denial; cancellation uses Terminate. Mute/volume and theme persist.

Staged actions include alerts, course plotting/engagement, warp-core ejection, clearance login, source/target/amount/confirm power transfer, three-officer self-destruct, holodeck start and safety override, file/log deletion, target lock and firing. Codes are deliberately displayed for this training simulator. Countdown abort code: `ABORT-47`; countdown completes only a simulation and deletes no records.

Life support cannot donate power. Other donors retain minimum margins (propulsion 24%, sensors 5%, shields 10%, auxiliary 0%); distribution always totals 100%. All checks happen before a transfer commits.

## Storage, imports and integrations

Local data uses the original `lcars47.*` localStorage namespace. Original archive notes, power allocation, clearance and station profiles are retained where valid. Files, personal logs, bookmarks, sketch and audio preferences are browser-local too. Clearing site data or switching profiles loses them: **export important records**. Clearance is not encryption or real security; exported archives contain fictional restricted records.

Archive import: JSON array or `{ "records": [...] }`, at most 2 MB, 1,000 records **including existing local records**, supported sources, clearance 1–5, valid bounded strings/tags. Duplicate IDs are ignored; built-in records cannot be replaced. Invalid imports do not partially commit. Virtual text files are limited to 200 files / 100,000 characters each.

Real, read-only public APIs (no API key):

- **STAPI**: form-encoded POST `https://stapi.co/api/v1/rest/{character,episode,series}/search`; `name` for characters, `title` otherwise. Metadata only, not a generative Memory Alpha chatbot.
- **Wikipedia**: REST page summaries at `https://en.wikipedia.org/api/rest_v1/page/summary/<title>`.
- **Open-Meteo**: city geocoding, then current weather by latitude/longitude.

These services see the query you explicitly submit. Network failures/timeouts are shown without invented fallback answers. Uplink checks perform actual CORS requests. All other ship connections/messages are local simulations. Canvas spectra, star positions, molecule geometry and ship telemetry are illustrative. The warp-speed formula is a documented approximation; stardate uses SD 41000 at 1987-01-01 UTC plus 1,000 units per Julian year, consistently across the app.

## Keyboard

`/` focuses command input. `Alt+H/E/C/N/D/S` opens main/engineering/computer/navigation/database/settings. Escape closes keyboard, cancels a dialog or resumes standby. Arrow keys move the navigation cursor on its keypad section. Standard Tab, Enter and Space operate buttons. On-screen F1–F12 open the primary stations.

## Test

Python Playwright is a **development-only** dependency:

```sh
python -m pip install -r tests/requirements.txt
python -m playwright install --with-deps chromium
python tests/smoke.py
python tests/interactions.py
```

Optional JavaScript syntax check (Node 22+, no npm packages):

```sh
for f in app.js js/*.js js/programs/*.js; do node --check "$f" || exit 1; done
```

GitHub Actions uses Ubuntu 24.04 on push and pull request. Smoke boots via `file://`, renders all 28 programs / 78 sections, runs every example command, tests Sera/punctuation/possessive/name boundaries and denied clearance, stages red alert with wrong-code denial, verifies rising/confirm audio events with playback mocked, and checks power invariants. Interaction tests exercise real controls, persistence, imports, filesystem shell, games, timers, keyboard, staged actions, external API contracts with deterministic fixtures, mobile layout and HTTP subpath hosting. Fixtures test request shape/UI behavior, not public service uptime. No build/lint/typechecker exists beyond syntax checking and browser tests.

Screenshots: `docs/screenshots/` includes the original main, rebuilt home, multiple programs and a phone view (under 5 MB). **Not verified automatically:** physical microphone/speakers, subjective audio quality, real fullscreen permissions on every device, assistive technology beyond keyboard/semantic controls, or every third-party API/iframe availability.

## Code map

`app.js` bootstraps the shell only. `js/core.js` owns shared state, validation, routing, transactions, persistence and sound; `js/commands.js` owns parser/voice; `js/visuals.js` owns lifecycle-managed canvas/SVG instruments; **one file per program** lives in `js/programs/`. `styles.css` is the responsive LCARS design system. No runtime dependencies or code copied from the visual reference site.

Antonio by Vernon Adams is self-hosted under SIL OFL (`assets/fonts/OFL.txt`). Audio credit: **sound files supplied by the repo owner**. Star Trek names belong to their respective owners. The exploration emblem and ship drawings are original SVG geometry.
