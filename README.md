# LCARS OS

A static, TNG/Voyager-inspired starship console for the fictional **USS Wayfarer, NX-74209**. Boot the computer, explore 28 programs, issue text or voice commands, and run simulated ship operations—all in your browser, with no build step.

![LCARS OS during startup](docs/screenshots/start.png)

*Startup at 1366 × 768 in Chromium, midway through initialisation.*

## Start the console

- **Live site:** <https://qs-aus.github.io/lcarsos/>. GitHub Pages serves the deployed revision; an unmerged branch may differ.
- **Direct file:** download or clone this repository and open `index.html`.
- **Static server:** serve the repository with any static server, for example:

  ```sh
  python -m http.server 8000
  ```

  Open <http://localhost:8000/>.

Select **TOUCH TO INITIALISE** to start the short boot sequence and enable interface audio. The first screen after boot is the Master Situation Display (MSD), unless you opened a program's hash route. No npm install, application server, API keys, or runtime packages are required. External lookups need internet access.

![Master Situation Display immediately after boot](docs/screenshots/home.png)

## Controls and navigation

The left rail opens primary stations. The MSD's **Program access** directory and additional buttons below it expose the remaining programs. On narrow screens, use **STATION MENU**. Section tabs appear within programs.

| Top pill | Action |
| --- | --- |
| MAIN | Return to the MSD |
| SUSPEND | Show the standby clock and stop microphone listening; use **RESUME OPERATIONS** to return |
| FULL SCREEN | Enter or exit browser fullscreen, if the browser permits it |
| THEME | Toggle the TNG and Voyager palettes |
| COMMAND | Open Computer |
| STATUS | Open Status / Settings, including clearance login and preferences |

Routes use `#/program/section`, for example `#/engineering/warp-core` or `#/computer/voice`. Browser Back/Forward works; unknown programs fall back to the MSD and unknown sections to that program's first section. Hash routes work with direct files, static servers, and GitHub Pages subpaths.

| Key | Action |
| --- | --- |
| `/` | Focus the bottom command field |
| `Alt+H` / `Alt+E` / `Alt+C` | Main / Engineering / Computer |
| `Alt+N` / `Alt+D` / `Alt+S` | Navigation / Database / Settings |
| `Escape` | Close the on-screen keyboard, cancel a confirmation dialog, or resume a suspended console |
| Arrow keys | Move the navigation cursor on the Coordinate keypad section |
| `Space` | Return home from the Standby program when not typing |
| Tab / Enter / Space | Focus and operate standard controls |

Global navigation shortcuts are ignored while typing, during boot, and during confirmation dialogs. **KEYS** opens the tactile keyboard; its F1–F12 keys select primary stations.

## Programs

All **28 programs** and their section labels are listed below. The route column is the program ID; append a section's route ID as shown in the navigation example above. Ship operations and records are fictional unless explicitly identified as browser measurements or public-source results.

| Program / route | Sections | What it does |
| --- | --- | --- |
| Master Situation Display · `home` | Single display | Local clock, date and stardate; simulated resource bars; ship overview and program directory. |
| Engineering · `engineering` | Warp core; Power / EPS; Shields; Deflector; Structure; Bio-neural; Damage control; Diagnostics | Adjust intermix, transfer power, manage shields, calibrate systems, dispatch teams, and stage core ejection. |
| Computer · `computer` | Interface; Remote uplinks; Voice / audio | Run local requests, query public sources, check reachability, and configure opt-in voice and audio. |
| Astrometrics · `astrometrics` | Star chart; Stellar catalogue; Course analysis | Pan/zoom the illustrative star map, select stars, analyse a course, and hand it to helm. |
| Long Range Scan · `long-range-scan` | Sensor sweep; Contacts; Analysis records | Run simulated sweeps, analyse contacts, and retain scan reports in the local archive. |
| Navigation / Helm · `navigation` | Course plot; Warp analysis; Coordinate keypad | Plot and engage courses, stop, calculate approximate warp travel, and enter coordinates. |
| Tactical · `tactical` | Defense; Weapons; Alert conditions; Command protocols | Control shields, stage target locks and firing, change alerts, and run/abort a self-destruct simulation. |
| Sickbay / Medical · `medical` | Biobed; Medical records; EMH matrix | Select patients, retrieve clearance-protected fictional vitals and records, and operate the simulated EMH. |
| LCARS Database · `database` | Local indexes; STAPI live; Computer-core notes; Import / export | Search onboard records, retrieve live metadata, save notes, and transfer validated JSON archives. |
| Molecular Analysis · `molecular` | Molecular model; Composition; Spectroscopic analysis | Select and rotate illustrative molecules, inspect composition, and archive analysis. |
| Communications · `communications` | Hailing frequencies; Message queue; Combadge; Subspace relay | Simulate hails and message delivery, route voice/text locally, and adjust relays. |
| Science / Visual Sensors · `science` | Viewscreen; Spectral analysis; Field survey | Adjust a procedural viewscreen, capture frame metadata, and run simulated spectral/survey analysis. |
| Holodeck · `holodeck` | Program library; Holomatrix; Safety protocols | Stage holographic programs, manage the matrix, and authorise simulated safety overrides. |
| Chronometer · `chronometer` | World clocks; Stardate converter; Timers / alarms | View clocks, convert dates/stardates, and set session timers and alarms. |
| Calculator · `calculator` | Scientific; History | Evaluate scientific expressions with degree/radian modes, memory and calculation history. |
| Sketchpad · `sketchpad` | Drawing canvas; Saved drawing | Draw with mouse/touch, erase or undo, save locally, and export a PNG. |
| Files · `files` | File browser; Text editor | Create, edit, rename, delete, and export browser-local virtual text files. |
| Terminal · `terminal` | Shell; Command reference | Use a local shell for virtual files and pass ship requests to Computer. |
| System Monitor · `system-monitor` | Live telemetry; Capabilities; Operations log | Inspect browser-exposed measurements/capabilities and view or export the session operations log. |
| Blackjack · `blackjack` | Card table; Rules | Deal, hit, stand, and double with simulated training credits. |
| Tri-grid · `tri-grid` | Play; Rules / record | Play the grid puzzle, change difficulty, and retain a best-move record. |
| Web Viewer · `web-viewer` | Web viewport; Bookmarks | Load HTTPS pages in a sandboxed iframe, manage local bookmarks, or open an external tab. |
| Personal Log · `personal-log` | Record entry; Log archive | Save stardate-stamped entries, optionally dictate one phrase, delete entries, and export JSON. |
| Crew Manifest · `crew` | Manifest; Duty assignments | Search clearance-filtered fictional crew records and view assignments. |
| Access Terminal · `access-terminal` | Keyboard; Keyboard shortcuts | Use the tactile on-screen keyboard and read the shortcut reference. |
| Command Network · `stations` | Route commands; Console profiles | Dispatch local station commands and change clearance-checked endpoint profiles. |
| Standby · `standby` | Standby | Suspend the console with a drifting clock and resume operations. |
| Status / Settings · `settings` | System status; Clearance login; Preferences; About | Inspect console state, select a training clearance, change preferences, or shut down/reinitialise. |

## Computer: text and voice

Type into the bottom **COMPUTER ACCESS** field, Computer's **Interface** with **auto** selected, or Terminal. The parser is a local command/record matcher, not a generative assistant. A leading “Computer” is optional for typed commands.

These examples are executed by `tests/smoke.py`, which reads this block directly. Use clearance 5 to try the complete set. Commands that stage an action do not commit it until you finish their on-screen confirmations.

<!-- smoke-commands:start -->
```text
open science
run diagnostics
scan sector
search crew manifest for Venn
Computer, what are Sera's vital signs?
Computer, reroute 5 percent power to shields
route status to helm
raise red alert
blue alert
clear alert
```
<!-- smoke-commands:end -->

- Sera's vital-sign request returns **68 bpm** at clearance 4 or 5; lower levels receive an access denial.
- The power request opens four steps: donor, receiver, amount, final confirmation. Life support cannot donate power, donor margins are protected, and a successful transfer keeps the distribution at 100%.
- Red and blue alerts open a three-step sequence: select, confirm, enter the displayed `ALPHA-47` training code. **Clear alert** returns to green immediately.
- Station routing is a local simulation, not a connection to another device.

For voice, open **Computer → Voice / audio → ENABLE / STOP WAKE LISTENING** (or use **MIC**). Permission is requested only when you enable listening. Begin requests with **“Computer”**; saying the wake word alone arms the next complete utterance for eight seconds. Interim speech results do not execute. Ordinary background conversation is ignored unless a combadge channel is open. Single-command listening and opt-in spoken replies are also available.

Recognition depends on browser support and microphone permissions and may send audio to the browser vendor's service. The app does not store audio recordings. Text controls remain available when recognition is unsupported. Suspending or shutting down stops listening.

## Clearances, alerts, and sound sequences

Clearance is a **training filter, not real authentication or encryption**. A fresh browser starts at level 5; use **STATUS → Clearance login** (or **ACCESS** on the rail) to change it. Select an officer, then enter the openly displayed code.

| Level | Profile / training code | Examples of access |
| --- | --- | --- |
| 1 | Ensign Mira Chen · `CHEN-1` | Guest/basic access and unrestricted records |
| 2 | Lieutenant Sera Venn · `VENN-2` | Personnel/scans and blue alert |
| 3 | Commander Tomas Rhee · `RHEE-3` | Engineering diagnostics and power transfers |
| 4 | Doctor Nia Sato · `SATO-4` | Individual medical vitals, shields, and weapons |
| 5 | Commander Imani Okafor · `OKAFOR-5` | Command protocols, core ejection, and red alert |

Individual records and station endpoints can impose their own minimum levels. Higher levels satisfy lower-level gates. The guest button sets level 1 without a login sequence.

Tactical offers green, yellow, red, and blue conditions. Red/blue use the authorisation sequence above; yellow uses a two-step confirmation. The three-officer self-destruct sequence and its `ABORT-47` abort code affect only simulated state—not files or real equipment.

**Staged sequences** also cover course engagement, core ejection, power transfer, officer login, target lock, weapon firing, holodeck start/safety override, and deletion through Files, Personal Log, or Terminal. Shutdown asks for confirmation too. Codes and prompts are intentionally visible; cancel before the final step to leave the operation uncommitted.

**Sound credit:** Connor, the repository owner, supplied **LCARSLoad.au** and **Terminate.au**. Converted MP3/OGG assets live in `assets/sounds/`; `js/sound-data.js` embeds MP3 data so Web Audio can decode it when opened directly from disk.

- Boot and control chirps use LCARSLoad.
- Each intermediate confirmation uses a rising playback rate.
- Final confirmation plays three pitched slices in sequence.
- Invalid steps/access denials use a low-pitched sound; cancellation uses Terminate.
- Volume and mute are available in Computer and Settings and persist locally. Visual confirmations remain usable without audio.

## Themes and saved data

**Voyager** is the default palette; **THEME** switches to **TNG** and back. This changes interface styling, not the program inventory. Layout adapts to smaller screens and CSS follows the operating system's reduced-motion preference.

Persistent data uses the `lcars47.*` **localStorage** namespace: clearance, theme, volume/mute, power allocation, station profiles, archive records/notes, virtual files, personal logs, messages, bookmarks, saved sketch, and the Tri-grid record. It is scoped to the browser/profile/origin, not synchronised or backed up by a server. Session state such as Computer chat, alerts, timers, and active ship operations resets on reload.

Export important records before clearing site data or changing browsers. Direct-file storage behavior can vary by browser; a static server gives a consistent origin. Private browsing, blocked storage, or storage quotas may prevent saving.

Database archive import validates JSON before committing, accepts an array or a `{ "records": [...] }` wrapper, and limits input to 2 MB and 1,000 combined local records. It rejects invalid fields, ignores duplicate IDs, and does not replace built-in records. Exported archives include restricted fictional local records; clearance does not make their contents secret.

## Live data, without keys

Choose a source in **Computer → Interface**; **auto** uses local commands. STAPI is also available in **Database → STAPI live**.

| Source | Actual use |
| --- | --- |
| [STAPI](https://stapi.co/) | Star Trek character, episode, and series metadata via form-encoded POST search; Computer's STAPI source searches characters |
| [Wikipedia](https://en.wikipedia.org/) | REST article summaries for the submitted article title |
| [Open-Meteo](https://open-meteo.com/) | City geocoding followed by current Earth weather: temperature, wind speed, and WMO weather code |

No API keys are required. The selected service receives the query you submit. **Remote uplinks → TEST REACHABILITY** makes real requests; it is not a ship network. Failures/timeouts are reported without fabricated fallback answers. STAPI is metadata retrieval, not a Memory Alpha chatbot.

## Repository layout

```text
index.html             Shell markup and classic-script loading order
styles.css             LCARS layout, themes, responsive and reduced-motion rules
app.js                 Boot sequence, shell controls, and global shortcuts
js/
  core.js              Shared state, storage, routing, sequences, audio, API helpers
  data.js              Fictional seed records and catalogues
  commands.js          Text parser and opt-in speech recognition
  visuals.js           Canvas/SVG visual instruments and lifecycle handling
  sound-data.js        Embedded owner-supplied audio
  programs/            One registration/render/control file per program
assets/
  fonts/               Self-hosted Antonio font and OFL license
  sounds/              Converted sound assets
docs/screenshots/      Startup, home, station, theme, and phone captures
tests/
  requirements.txt     Pinned development-only Playwright dependency
  smoke.py             Direct-file boot, routes, README commands, safety regressions
  interactions.py      Control-level interaction and persistence tests
.github/workflows/
  test.yml             Chromium browser tests and JavaScript syntax checks
DESIGN.md              Interface design notes
```

Classic scripts deliberately support `file://`; there is no build pipeline.

## Run the tests

Python and Chromium/Playwright are development-only dependencies:

```sh
python -m pip install -r tests/requirements.txt
python -m playwright install --with-deps chromium
python tests/smoke.py
python tests/interactions.py
```

Run the same JavaScript syntax check as CI with Node.js (CI uses Node 22):

```sh
for f in app.js js/*.js js/programs/*.js; do node --check "$f" || exit 1; done
```

GitHub Actions runs these checks on push and pull request using Ubuntu 24.04. There is no separate lint, type-check, or build command.

- **Smoke:** opens `file://`, traverses all registered programs/sections, executes the README command block, checks medical-name parsing and clearance, and tests alert authorisation, sound-event progression, and power invariants.
- **Interactions:** exercises controls, staged actions, shared virtual files, persistence/reload, imports, games, timers, keyboard/mobile layout, HTTP subpath hosting, and public API request/response contracts.
- Network fixtures make API tests deterministic; they do **not** prove public-service uptime. Audio-event tests do **not** establish speaker output or subjective sound quality.

## Browser support and limits

Automated coverage uses **headless Chromium** at desktop and phone-sized viewports. Other current browsers may run the static interface, but Firefox/Safari and physical phones have not been certified by this suite. Speech recognition, battery/memory telemetry, fullscreen, audio decoding, and iframe embedding depend on browser capabilities and policy. Many websites refuse to load inside Web Viewer; use its external-tab option.

This is a fan-built browser simulation—not an operating system, real medical tool, authenticated service, or actual ship-control network. Ship sensors, resource bars, telemetry, personnel, messages, weapons, molecule/spectral displays, and star maps are simulated or illustrative. System Monitor labels browser-derived measurements separately. Warp travel and stardate conversion are approximations. There is no real authentication, multiplayer backend, server-side storage, or automatic backup.

Real microphone/speaker behavior, every device's fullscreen permissions, assistive-technology behavior beyond the tested keyboard controls, and ongoing third-party availability require manual verification.

Antonio is by Vernon Adams under the [SIL Open Font License](assets/fonts/OFL.txt). Star Trek names belong to their respective owners; this is an unofficial fan interface.
