"use strict";

const $ = (selector) => document.querySelector(selector);
const navItems = [...document.querySelectorAll(".nav-item")];
const logList = $("#log-list");
const toast = $("#toast");
let toastTimer;
let shieldsLowered = false;
let soundEnabled = false;
let scanSequence = 0;
let audioContext;
let alertMode = "normal";
let navCursor = { x: 50, y: 50 };
let coordinateBuffer = "";
let recognition;
let recognitionMode = null;
let recognitionRestartTimer;
let computerListenEnabled = false;
let computerAwaitingCommand = false;
let computerAwaitTimer;
let combadgeChannel = null;
let combadgeOwnsListener = false;
let lastComputerHeard = "No voice request received.";
let lastComputerResponse = "Awaiting a request. The computer does not initiate unscheduled actions.";
const defaultPowerRoutes = { propulsion: 42, shields: 18, sensors: 10, lifeSupport: 20, auxiliary: 10 };
let powerRoutes = { ...defaultPowerRoutes };
let archiveRecords = [];
let liveReferenceResults = [];
let liveReferenceStatus = "STAPI public reference service is ready; no network request has been made.";
let liveReferenceLoading = false;
let liveReferenceError = false;
let liveReferenceQuery = "";
let liveReferenceKind = "character";
let currentClearance = 5;
let stationConfigs = {};

const views = {
  overview: ["COMMAND / STATUS", "Ship overview"],
  systems: ["ENGINEERING / SYSTEMS", "Systems control"],
  navigation: ["FLIGHT / NAVIGATION", "Navigation console"],
  science: ["SCIENCE / ANALYSIS", "Science station"],
  communications: ["NETWORK / SUBSPACE", "Communications"],
  archive: ["COMPUTER CORE / ARCHIVES", "Data archive"],
  stations: ["COMMAND NETWORK / ROUTING", "Station control"],
  computer: ["SHIP COMPUTER / ASSISTANCE", "Computer"]
};

const moduleViews = {
  systems: `
    <p class="module-intro">Engineering control and system diagnostics for the USS Wayfarer. Adjustments are reflected in the ship overview and operations log.</p>
    <div class="module-grid">
      <article class="module-card"><p class="eyebrow">ENGINEERING</p><h3>Primary systems</h3>
        <div class="module-stat"><span>Warp drive</span><span>NOMINAL · 92.8%</span></div>
        <div class="module-stat"><span>Life support</span><span>NOMINAL · 100%</span></div>
        <div class="module-stat"><span>Power distribution</span><span id="power-total-status">STABLE · 100%</span></div>
        <div class="module-stat"><span>Deflector shields</span><span id="module-shield-status">NOMINAL · 100%</span></div>
      </article>
      <article class="module-card"><p class="eyebrow">MAINTENANCE</p><h3>Run system diagnostic</h3><p>Execute a standard scan of propulsion, environmental, and tactical subsystems. Results are recorded in the operations log.</p><button class="module-action" data-action="diagnostic" type="button">RUN FULL DIAGNOSTIC</button></article>
      <article class="module-card"><p class="eyebrow">AUXILIARY POWER GRID</p><h3>Power distribution</h3><div id="power-route-list"></div><label class="module-label" for="power-target">RECEIVING SUBSYSTEM</label><select class="module-input" id="power-target"><option value="shields">Deflector shields</option><option value="propulsion">Warp propulsion</option><option value="sensors">Sensor arrays</option><option value="lifeSupport">Life support</option></select><label class="module-label" for="power-amount">TRANSFER AMOUNT · <output id="power-amount-label">5%</output></label><input id="power-amount" type="range" min="1" max="20" value="5" aria-label="Power transfer amount"><button class="module-action" data-action="reroute-power" type="button">REROUTE AUXILIARY POWER</button><p class="control-note">Life support reserve is protected. Level 3 authorization required.</p></article>
    </div>`,
  navigation: `
    <p class="module-intro">Flight control maintains the vessel's current course and displays local navigational telemetry.</p>
    <div class="module-grid">
      <article class="module-card"><p class="eyebrow">STELLAR CARTOGRAPHY</p><h3>Local space plot</h3><div class="scan-graphic" id="nav-plot" role="img" aria-label="Stylized star chart with current heading"><span class="nav-crosshair" id="nav-crosshair"></span></div><div class="module-stat"><span>Current sector</span><span>ALPHA · 001.7</span></div><div class="module-stat"><span>Selected coordinate</span><span id="nav-coordinate">X 050 / Y 050</span></div><button class="module-action secondary-module-action" data-action="holo" type="button" aria-pressed="false">ENABLE HOLO-PLOT PREVIEW</button></article>
      <article class="module-card"><p class="eyebrow">FLIGHT CONTROL</p><h3>Course telemetry</h3><div class="coordinate-grid"><div><span>HEADING</span><strong>038° 04′</strong></div><div><span>VELOCITY</span><strong>WARP 6.2</strong></div><div><span>DESTINATION</span><strong>KESTREL</strong></div></div><p>Course is clear. No navigational hazards detected in the plotted corridor.</p><div class="touch-control-layout"><div><div class="direction-pad" role="group" aria-label="Directional navigation pad"><button data-direction="up" type="button" aria-label="Move cursor up">▲</button><button data-direction="left" type="button" aria-label="Move cursor left">◀</button><button data-direction="select" type="button" aria-label="Select coordinate">●</button><button data-direction="right" type="button" aria-label="Move cursor right">▶</button><button data-direction="down" type="button" aria-label="Move cursor down">▼</button></div><div class="keypad-hint">TACTILE CURSOR · 5% STEP<br><span>Arrows, touch pad, or keyboard</span></div></div><div class="touch-keypad"><span class="keypad-title">COORDINATE KEYPAD</span><output id="keypad-display">ENTER X / Y</output><div class="num-key-grid"><button data-key="1" type="button">1</button><button data-key="2" type="button">2</button><button data-key="3" type="button">3</button><button data-key="4" type="button">4</button><button data-key="5" type="button">5</button><button data-key="6" type="button">6</button><button data-key="7" type="button">7</button><button data-key="8" type="button">8</button><button data-key="9" type="button">9</button><button data-key="clear" type="button">CLR</button><button data-key="0" type="button">0</button><button data-key="enter" type="button">SET</button></div></div></div><button class="module-action" data-action="course" type="button">CONFIRM COURSE</button></article>
    </div>`,
  science: `
    <p class="module-intro">Science station analysis tools for passive sensor sweeps and long-range spatial readings.</p>
    <div class="module-grid">
      <article class="module-card"><p class="eyebrow">LONG-RANGE SENSORS</p><h3>Sector scan</h3><div class="scan-graphic" id="science-scan-graphic" role="img" aria-label="Sensor scan visualization"></div><div class="module-stat"><span>Sensor array</span><span>CALIBRATED</span></div><div class="module-stat"><span>Last sweep</span><span id="last-sweep">NO RECENT SCAN</span></div><button class="module-action" data-action="scan" type="button">INITIATE SENSOR SWEEP</button><div id="scan-result" class="scan-result" aria-live="polite">Awaiting scan authorization.</div></article>
      <article class="module-card"><p class="eyebrow">ANALYSIS</p><h3>Scan parameters</h3><div class="module-stat"><span>Scan range</span><span>12.4 LIGHT-YEARS</span></div><div class="module-stat"><span>Resolution</span><span>HIGH</span></div><div class="module-stat"><span>Known contacts</span><span id="contact-count">03 TRACKED</span></div><div class="module-stat"><span>Processing core</span><span>PARALLEL / 8 THREADS</span></div><p>Passive sensor mode. Scan returns are locally stored in the ship archive; no external service is contacted.</p><button class="module-action secondary-module-action" data-action="open-archive" type="button">REVIEW SCAN ARCHIVE</button></article>
    </div>`,
  communications: `
    <p class="module-intro">Subspace communications are encrypted and linked to the shipwide network. Compose a local simulated message for the operations log.</p>
    <div class="module-grid">
      <article class="module-card"><p class="eyebrow">SUBSPACE NETWORK</p><h3>Channel status</h3><div class="channel-row"><span>Command channel</span><span>CONNECTED</span></div><div class="channel-row"><span>Starfleet relay</span><span>AVAILABLE</span></div><div class="channel-row"><span>Encryption</span><span>ACTIVE · 256 BIT</span></div><div class="channel-row"><span>Signal integrity</span><span>99.7%</span></div></article>
      <article class="module-card"><p class="eyebrow">OUTGOING MESSAGE</p><h3>Compose transmission</h3><form id="message-form"><label class="module-label" for="message-to">RECIPIENT</label><input class="module-input" id="message-to" name="recipient" value="STARFLEET COMMAND" maxlength="40" required><label class="module-label" for="message-body">MESSAGE</label><textarea class="module-textarea" id="message-body" name="message" maxlength="240" placeholder="Enter message text…" required></textarea><button class="module-action" type="submit">QUEUE TRANSMISSION</button></form></article>
    </div>`,
  archive: `
    <p class="module-intro">Search the ship's local computer core, personnel manifest, cached reference index, and onboard encyclopedia. Use the live STAPI panel for external character, episode, and series data. Local records stay in this browser profile.</p>
    <div class="archive-status-grid">
      <div class="archive-connector"><span class="connector-dot"></span><strong>COMPUTER CORE</strong><small>LOCAL · READ / WRITE</small></div>
      <div class="archive-connector"><span class="connector-dot"></span><strong>CREW MANIFEST</strong><small>LOCAL PERSONNEL INDEX</small></div>
      <div class="archive-connector live"><span class="connector-dot"></span><strong>STAPI REFERENCE API</strong><small id="external-refresh-state">LIVE PUBLIC HTTPS · NO AUTH</small><button class="record-open" data-action="focus-live-reference" type="button">OPEN LIVE SEARCH ↗</button></div>
      <div class="archive-connector"><span class="connector-dot"></span><strong>ENCYCLOPEDIA</strong><small>ONBOARD REFERENCE LIBRARY</small></div>
    </div>
    <div class="module-grid archive-grid">
      <article class="module-card"><p class="eyebrow">ARCHIVE QUERY</p><h3>Search records</h3><form id="archive-search-form"><label class="module-label" for="archive-query">KEYWORDS / IDENTIFIER</label><input class="module-input" id="archive-query" name="query" placeholder="Name, department, record ID, subject…" autocomplete="off"><label class="module-label" for="archive-source">DATA SOURCE</label><select class="module-input" id="archive-source" name="source"><option value="all">All indexed sources</option><option value="core">Computer core</option><option value="crew">Crew manifest</option><option value="medical">Medical / vital records</option><option value="systems">Ship systems</option><option value="mission">Mission / operations logs</option><option value="facilities">Ship facilities</option><option value="external">External database snapshot</option><option value="encyclopedia">Encyclopedia</option><option value="scan">Sensor scan archive</option></select><button class="module-action" type="submit">SEARCH ARCHIVE</button></form></article>
      <article class="module-card"><p class="eyebrow">LOCAL COMPUTER CORE</p><h3>Create a personal note</h3><p>Notes are stored in this browser only; they are not transmitted to a ship or remote server.</p><form id="archive-note-form"><label class="module-label" for="note-title">RECORD TITLE</label><input class="module-input" id="note-title" name="title" maxlength="70" required placeholder="Personal log / reference"><label class="module-label" for="note-body">CONTENT</label><textarea class="module-textarea" id="note-body" name="body" maxlength="500" required placeholder="Add a local note…"></textarea><button class="module-action" type="submit">STORE IN COMPUTER CORE</button></form></article>
    </div>
    <article class="module-card live-reference-card" id="live-reference-panel"><p class="eyebrow">LIVE EXTERNAL REFERENCE · STAPI</p><h3>Query public Star Trek records</h3><p>Search live character, episode, or series metadata over HTTPS. This public service requires no credentials; results are displayed in memory and are not added to your local archive automatically.</p><form id="live-reference-form"><label class="module-label" for="live-reference-kind">RECORD TYPE</label><select class="module-input" id="live-reference-kind"><option value="character">Characters</option><option value="episode">Episodes</option><option value="series">Series</option></select><label class="module-label" for="live-reference-query">NAME OR TITLE</label><input class="module-input" id="live-reference-query" maxlength="100" placeholder="e.g. Spock, Balance of Terror, Voyager" required><button class="module-action" type="submit">QUERY STAPI LIVE</button></form><div class="live-reference-status" id="live-reference-status" aria-live="polite"></div><div class="live-reference-results" id="live-reference-results" aria-live="polite"></div></article>
    <div class="archive-tools"><span>LOCAL ARCHIVE TRANSFER</span><button class="subtle-button" data-action="export-archive" type="button">EXPORT JSON</button><button class="subtle-button" data-action="import-archive" type="button">IMPORT JSON</button><input id="archive-import" type="file" accept=".json,application/json" hidden></div>
    <div class="archive-results-heading"><h3>Indexed records</h3><span id="archive-result-count">0 RECORDS</span></div>
    <div class="archive-results" id="archive-results" aria-live="polite"></div>
    <div class="archive-detail" id="archive-detail" hidden aria-live="polite"></div>`,
  stations: `
    <p class="module-intro">Route simulated commands to bridge stations and mobile terminals. Console layouts can be reassigned only when the active training profile meets the simulated authorization threshold.</p>
    <div class="station-layout">
      <article class="module-card"><p class="eyebrow">COMMAND NETWORK</p><h3>Connected endpoints</h3><div class="station-list" id="station-list"></div></article>
      <article class="module-card"><p class="eyebrow">ENDPOINT CONTROL</p><h3>Route and configure</h3><label class="module-label" for="station-target">TARGET DEVICE</label><select class="module-input" id="station-target"></select><label class="module-label" for="station-profile">CONSOLE CONFIGURATION</label><select class="module-input" id="station-profile"></select><label class="module-label" for="clearance-profile">SIMULATED OPERATOR PROFILE</label><select class="module-input" id="clearance-profile"><option value="2">Science officer · level 2</option><option value="3">Department chief · level 3</option><option value="5" selected>Command officer · level 5</option></select><button class="module-action" data-action="configure-station" type="button">APPLY CONFIGURATION</button><p class="control-note" id="station-auth-status">Authorization is simulated locally for this interface demo.</p></article>
    </div>
    </div>
    <article class="module-card route-card"><p class="eyebrow">COMMAND ROUTER</p><h3>Dispatch to selected endpoint</h3><div class="route-commands"><button class="module-action" data-route="status" type="button">REQUEST STATUS</button><button class="module-action" data-route="scan" type="button">REQUEST SENSOR SWEEP</button><button class="module-action" data-route="diagnostic" type="button">REQUEST DIAGNOSTIC</button><button class="module-action" data-route="shields" type="button">RAISE SHIELDS</button></div><div class="route-output" id="route-output" aria-live="polite">Router standing by. Select an endpoint and dispatch a command.</div></article>`,
  computer: `
    <p class="module-intro">The ship computer is a request-driven tool. Wake-word listening is off until explicitly enabled; no command is executed from background conversation unless it begins with “Computer” or arrives over an open comm channel.</p>
    <div class="computer-status-bar"><span class="computer-lamp" id="computer-lamp"></span><strong id="computer-state">STANDBY · WAKE WORD LISTENING OFF</strong><span>TURN END DETECTED FROM SPEECH PAUSE</span></div>
    <div class="module-grid computer-grid">
      <article class="module-card"><p class="eyebrow">VOICE INTERFACE</p><h3>Wake-up and listening</h3><p>Enable the microphone to listen for “Computer” at the start of a request. After the wake word, the next complete spoken phrase is treated as one request. Ordinary speech is ignored while no comm channel is open.</p><div class="computer-actions"><button class="module-action" data-action="computer-listen" id="computer-listen-button" type="button">ENABLE WAKE-WORD LISTENING</button><label class="speak-toggle"><input id="computer-speech-output" type="checkbox"> SPEAK RESPONSES</label></div><div class="computer-transcript"><span>LAST HEARD</span><p id="computer-last-heard">No voice request received.</p></div></article>
      <article class="module-card"><p class="eyebrow">COMBADGE / COMMUNICATIONS</p><h3>Open routed voice channel</h3><label class="module-label" for="combadge-speaker">SPEAKER IDENTITY</label><select class="module-input" id="combadge-speaker"><option value="Command officer">Command officer</option><option value="Science officer">Science officer</option><option value="Engineering officer">Engineering officer</option><option value="Away-team tricorder">Away-team tricorder</option></select><label class="module-label" for="combadge-recipient">CHANNEL DESTINATION</label><select class="module-input" id="combadge-recipient"><option>Bridge command</option><option>Engineering</option><option>Science station</option><option>Medical bay</option><option>Away team</option><option>Ship computer</option></select><button class="module-action secondary-module-action" data-action="combadge" id="combadge-button" type="button">TAP COMBADGE · OPEN CHANNEL</button><div class="computer-transcript"><span>CHANNEL STATUS</span><p id="combadge-status">Closed. Voice and data are not routed.</p></div><form id="combadge-message-form"><label class="module-label" for="combadge-message">TEXT DATA TRANSMISSION</label><input class="module-input" id="combadge-message" name="message" maxlength="240" placeholder="Open a channel to send a message…" required><button class="module-action" type="submit">TRANSMIT TO CHANNEL</button></form></article>
    </div>
    <div class="module-grid computer-grid">
      <article class="module-card"><p class="eyebrow">REQUEST / RESPONSE</p><h3>Computer interface</h3><form id="computer-request-form"><label class="module-label" for="computer-request-input">ASK OR COMMAND</label><input class="module-input" id="computer-request-input" name="request" maxlength="240" placeholder="Computer, what is the warp core status?" autocomplete="off" required><button class="module-action" type="submit">SUBMIT REQUEST</button></form><div class="computer-response" aria-live="polite"><span>COMPUTER RESPONSE</span><p id="computer-response">Awaiting a request. The computer does not initiate unscheduled actions.</p></div></article>
      <article class="module-card"><p class="eyebrow">ONBOARD DATABASES</p><h3>Indexed knowledge systems</h3><div class="module-stat"><span>Personnel / crew manifest</span><span id="db-crew-count">—</span></div><div class="module-stat"><span>Medical / vital records</span><span id="db-medical-count">—</span></div><div class="module-stat"><span>Engineering / ship systems</span><span id="db-systems-count">—</span></div><div class="module-stat"><span>Mission / operations logs</span><span id="db-mission-count">—</span></div><div class="module-stat"><span>Encyclopedia / reference</span><span id="db-encyclopedia-count">—</span></div><p class="control-note">Local records are clearance-filtered. External reference data is a bundled snapshot, not a live network connection.</p><button class="module-action secondary-module-action" data-action="open-archive" type="button">OPEN COMPUTER ARCHIVE</button></article>
    </div>`
};

const baseArchiveRecords = [
  { id: "CORE-LOG-78124-019", source: "core", title: "Auxiliary power distribution review", date: "78124.6 · ENGINEERING", clearance: 2, summary: "Routine review of non-essential power allocation across decks 5–12. Reserve capacity remains within fleet operating tolerances.", body: "Engineering confirms that auxiliary power distribution is balanced across decks 5–12. Two non-critical holodeck sessions were rescheduled to preserve a 4.8% reserve margin during the current warp transit. No corrective action is required.", tags: ["power", "engineering", "operations"] },
  { id: "CREW-0442", source: "crew", title: "Lieutenant Sera Venn", date: "SCIENCE · DECK 8 · SHIFT B", clearance: 2, summary: "Xenobiology officer. Current assignment: long-range biosignature analysis.", body: "Personnel record: Lieutenant Sera Venn, Xenobiology Division. Primary station: Science Lab 2, Deck 8. Current duty: long-range biosignature analysis. Medical status: fit for duty. Emergency contact data is restricted to medical and command authorization.", tags: ["crew", "science", "xenobiology"] },
  { id: "CREW-0310", source: "crew", title: "Chief Engineer Tomas Rhee", date: "ENGINEERING · DECK 11 · SHIFT A", clearance: 3, summary: "Chief of propulsion and power systems. Command staff designation: department head.", body: "Personnel record: Commander Tomas Rhee, Chief Engineer. Responsible for warp propulsion, power distribution, and damage-control engineering teams. Current duty: Main Engineering, Deck 11. Emergency contact and personal records are access-controlled.", tags: ["crew", "engineering", "propulsion"] },
  { id: "CREW-0217", source: "crew", title: "Commander Imani Okafor", date: "COMMAND · BRIDGE · SHIFT A", clearance: 4, summary: "Executive officer. Coordinates department readiness, watch rotations, and command continuity.", body: "Personnel record: Commander Imani Okafor, Executive Officer. Primary station: Bridge command. Department responsibilities include watch-bill approval, readiness coordination, and command continuity. Current duty status: on shift.", tags: ["crew", "command", "executive officer"] },
  { id: "CREW-0529", source: "crew", title: "Lieutenant Pavel Orlov", date: "FLIGHT CONTROL · BRIDGE · SHIFT B", clearance: 2, summary: "Helm officer assigned to stellar cartography and flight-control watch.", body: "Personnel record: Lieutenant Pavel Orlov, Flight Control. Primary station: Helm. Current assignment: maintain course to Kestrel system and validate local navigation beacons against the onboard atlas.", tags: ["crew", "helm", "navigation"] },
  { id: "CREW-0388", source: "crew", title: "Doctor Nia Sato", date: "MEDICAL · DECK 7 · SHIFT A", clearance: 3, summary: "Chief medical officer. Supervises triage, medical staff, and shipboard health monitoring.", body: "Personnel record: Commander Nia Sato, Chief Medical Officer. Primary station: Sickbay, Deck 7. Responsible for medical readiness, triage protocols, and protected crew health records. Detailed clinical data requires medical authorization.", tags: ["crew", "medical", "sickbay"] },
  { id: "CREW-0612", source: "crew", title: "Chief T'Len", date: "OPERATIONS · DECK 5 · SHIFT C", clearance: 2, summary: "Operations specialist assigned to power routing and shipwide console coordination.", body: "Personnel record: Chief T'Len, Operations Division. Primary station: Operations, Deck 5. Current assignment: monitor EPS load balancing and coordinate console availability during shift transition.", tags: ["crew", "operations", "power"] },
  { id: "CREW-0716", source: "crew", title: "Ensign Mira Chen", date: "COMMUNICATIONS · DECK 6 · SHIFT B", clearance: 1, summary: "Communications officer responsible for subspace relay monitoring and message queue integrity.", body: "Personnel record: Ensign Mira Chen, Communications Division. Primary station: Communications, Deck 6. Current assignment: monitor relay hand-offs and verify outgoing message queue integrity.", tags: ["crew", "communications", "subspace"] },
  { id: "MED-0442-VITALS", source: "medical", title: "Sera Venn — routine vital signs", date: "SICKBAY · 78124.4 · ROUTINE", clearance: 4, summary: "Resting pulse 68 bpm; blood pressure 112/74; oxygen saturation 99%; fit for duty.", body: "Protected medical summary for Lieutenant Sera Venn. Resting pulse: 68 beats/min. Blood pressure: 112/74 mmHg. Oxygen saturation: 99%. Temperature: 36.8 C. Assessment: fit for current duty assignment. This fictional training record is clearance restricted; consult the medical officer for operational decisions.", tags: ["medical", "vitals", "crew", "sera venn"] },
  { id: "MED-0310-VITALS", source: "medical", title: "Tomas Rhee — routine vital signs", date: "SICKBAY · 78123.9 · ROUTINE", clearance: 4, summary: "Resting pulse 72 bpm; blood pressure 118/78; oxygen saturation 98%; fit for duty.", body: "Protected medical summary for Commander Tomas Rhee. Resting pulse: 72 beats/min. Blood pressure: 118/78 mmHg. Oxygen saturation: 98%. Temperature: 36.7 C. Assessment: fit for duty with routine post-shift hydration reminder.", tags: ["medical", "vitals", "crew", "tomas rhee"] },
  { id: "MED-SHIP-STATUS", source: "medical", title: "Crew-wide medical readiness summary", date: "SICKBAY · SHIFT CHANGE", clearance: 3, summary: "642 crew aboard; 631 fit for duty, 8 off-duty/away, 3 under routine observation.", body: "Aggregate readiness report only; individual clinical records are not included. Crew complement: 642 aboard. Fit for duty: 631. Off-duty or assigned away: 8. Under routine observation: 3. No shipwide medical emergency declared.", tags: ["medical", "vitals", "crew readiness"] },
  { id: "SYS-WARP-001", source: "systems", title: "Warp propulsion — operating specification", date: "ENGINEERING DATABASE · REV 18", clearance: 2, summary: "Warp core output 92.8%; current cruise factor 6.2; normal operating envelope confirmed.", body: "Propulsion plant profile: matter/antimatter core with intermix monitoring and distributed plasma conduits. Current simulated output: 92.8%. Cruise factor: warp 6.2. Engineering watch monitors containment, plasma pressure, and nacelle field balance. Redline conditions require chief engineer authorization.", tags: ["systems", "warp core", "propulsion", "engineering"] },
  { id: "SYS-SHIELDS-002", source: "systems", title: "Deflector shield array — configuration", date: "TACTICAL DATABASE · REV 09", clearance: 3, summary: "Six-sector deflector grid; normal stance distributes load across dorsal and ventral emitters.", body: "Shield control profile: six-sector regenerative grid with emitter synchronization. In normal stance, power is balanced across forward, aft, dorsal, ventral, port, and starboard sectors. Tactical changes require command authorization. Current simulated state is displayed on the main tactical panel.", tags: ["systems", "shields", "tactical", "power"] },
  { id: "SYS-LIFE-003", source: "systems", title: "Life support and environmental controls", date: "ENGINEERING DATABASE · REV 14", clearance: 2, summary: "Atmospheric composition, temperature, and pressure maintained within crew-support tolerances.", body: "Environmental control network monitors oxygen/nitrogen balance, humidity, temperature, and pressure by compartment. Current shipwide status: nominal. Life-support reserve is protected from routine auxiliary power transfers; environmental emergencies require engineering and medical coordination.", tags: ["systems", "life support", "environment", "engineering"] },
  { id: "SYS-EPS-004", source: "systems", title: "EPS and auxiliary power routing", date: "ENGINEERING DATABASE · REV 22", clearance: 3, summary: "Emergency power transfer is available through monitored distribution nodes; critical life-support reserve is protected.", body: "Power routing reference: primary generation feeds the electro-plasma system and departmental distribution nodes. Routine transfers should draw auxiliary reserve first, then propulsion margin within operating limits. Life support is protected and cannot be selected as a donor by the training interface. Log every transfer with source, destination, amount, and authorizing operator.", tags: ["systems", "EPS", "power", "engineering"] },
  { id: "SYS-SENSORS-005", source: "systems", title: "Long-range sensor array", date: "SCIENCE DATABASE · REV 11", clearance: 2, summary: "Passive and active sensor suites resolve stellar, subspace, and thermal contacts across the plotted sector.", body: "Sensor suite includes passive optical, gravimetric, thermal, and subspace telemetry. Standard high-resolution sweep range in this simulator is 12.4 light-years. Active scans can reveal the vessel's position; use passive mode unless mission authorization permits active emission.", tags: ["systems", "sensors", "science", "scan"] },
  { id: "MISSION-78124-01", source: "mission", title: "Current mission brief — Kestrel relay survey", date: "78124.6 · COMMAND", clearance: 2, summary: "Survey a subspace relay chain near Kestrel and report signal degradation to Starfleet Operations.", body: "Mission objective: proceed to the Kestrel system at warp 6.2, survey relay nodes in sector Alpha 001.7, and compare signal integrity with the cached Starfleet atlas. Avoid transmitting sensitive personnel data over unverified relays. Executive officer coordinates watch teams; science confirms local anomalies.", tags: ["mission", "kestrel", "relay", "command"] },
  { id: "MISSION-LOG-78124-08", source: "mission", title: "Watch rotation and bridge handover", date: "78124.5 · OPERATIONS", clearance: 1, summary: "Shift rotation complete; bridge, engineering, science, and communications watch teams acknowledged handover.", body: "Routine watch turnover completed. Incoming teams acknowledged vessel status, current course, open maintenance tickets, and communications queue. No unassigned bridge station reported. Operations retains the signed handover summary in the local archive.", tags: ["mission", "log", "crew", "operations"] },
  { id: "MISSION-LOG-78123-16", source: "mission", title: "Subspace relay calibration report", date: "78123.8 · COMMUNICATIONS", clearance: 2, summary: "Relay synchronization offset corrected; signal integrity returned to 99.7%.", body: "Communications watch corrected a minor synchronization offset in the sector relay hand-off table. Post-calibration integrity is 99.7%. Cached external reference data was annotated for follow-up; no external connection is made by this simulator.", tags: ["mission", "communications", "subspace", "log"] },
  { id: "FAC-DECK-07", source: "facilities", title: "Deck 7 — Medical and life-science facilities", date: "SHIP DIRECTORY · REV 07", clearance: 1, summary: "Sickbay, medical labs, isolation suite, and emergency triage station.", body: "Deck 7 facilities: Main Sickbay, Medical Lab 1, Medical Lab 2, isolation suite, and emergency triage station. Primary point of contact: Chief Medical Officer. Emergency transport destination: nearest staffed treatment bay.", tags: ["facilities", "deck 7", "medical", "directory"] },
  { id: "FAC-DECK-11", source: "facilities", title: "Deck 11 — Main Engineering", date: "SHIP DIRECTORY · REV 07", clearance: 1, summary: "Warp core access, propulsion control, EPS junctions, and engineering watch stations.", body: "Deck 11 contains Main Engineering, propulsion control, authorized EPS access, and engineering watch stations. Core containment access is restricted to qualified engineering personnel. Emergency shutdown procedures are held in a separate restricted safety file.", tags: ["facilities", "deck 11", "engineering", "warp core"] },
  { id: "FAC-TRANSPORTER-02", source: "facilities", title: "Transporter room 2 — Deck 6", date: "SHIP DIRECTORY · REV 05", clearance: 2, summary: "Primary personnel transporter room; transporter chief confirms pattern buffer readiness before use.", body: "Transporter Room 2, Deck 6. Standard operations require a verified destination lock, pattern buffer diagnostics, and transporter chief confirmation. This simulator does not control transporter hardware or perform transport operations.", tags: ["facilities", "transporter", "deck 6", "operations"] },
  { id: "CORE-LOG-78124-027", source: "core", title: "EPS load balancing — sensor sweep reserve", date: "78124.6 · OPERATIONS", clearance: 2, summary: "Auxiliary bus reserve increased by 2% before scheduled long-range sensor sweep.", body: "Operations and Engineering approved a temporary 2% transfer from non-critical auxiliary load to the sensor array. Life support remained isolated from the transfer. Rebalance after sweep completion and record the watch officer's authorization.", tags: ["core", "power", "sensor", "log"] },
  { id: "CORE-PROTOCOL-014", source: "core", title: "Computer request and authorization protocol", date: "COMPUTER CORE · REV 14", clearance: 1, summary: "The computer responds to explicit requests and enforces the active training profile for restricted operations.", body: "The ship computer is an operator-directed tool. It does not initiate unscheduled actions, infer authorization from casual conversation, or bypass clearance requirements. Voice commands require the configured wake phrase or an explicitly opened communications channel. Ambiguous requests should be clarified rather than executed.", tags: ["core", "computer", "authorization", "protocol"] },
  { id: "EXT-ALPHA-077", source: "external", title: "Alpha Quadrant stellar atlas — sector 001.7", date: "CACHED SNAPSHOT · 6 HOURS OLD", clearance: 1, summary: "Reference index entry for nearby stellar cartography, pulsar activity, and navigational hazards.", body: "Cached external reference snapshot. Sector 001.7 includes three catalogued class-G systems and a low-density nebular filament. This local copy may be stale; verify with a live Starfleet cartography service before mission-critical navigation. No remote database is contacted by this simulator.", tags: ["external", "cartography", "navigation"] },
  { id: "EXT-KES-121", source: "external", title: "Kestrel system — cached stellar reference", date: "CACHED SNAPSHOT · 6 HOURS OLD", clearance: 1, summary: "Local snapshot lists four planets, a civilian relay station, and a low-traffic subspace corridor.", body: "Cached reference only. Kestrel is catalogued as a four-planet system with one civilian subspace relay and a low-traffic corridor on the outer approach. Database provenance and freshness should be verified before mission-critical action; no live external database is connected.", tags: ["external", "kestrel", "stellar atlas", "navigation"] },
  { id: "ENCYC-1107", source: "encyclopedia", title: "Subspace relay operations", date: "ONBOARD REFERENCE · REV 12", clearance: 1, summary: "Technical overview of relay hand-off, signal integrity, and interstellar network routing.", body: "Subspace relay networks use chained transceiver stations to maintain long-range communications. A hand-off occurs when a vessel leaves the effective range of one relay and establishes synchronization with the next available node. Relay integrity should be confirmed before transmitting time-sensitive data.", tags: ["communications", "subspace", "reference"] },
  { id: "ENCYC-2210", source: "encyclopedia", title: "Dilithium crystal handling", date: "ONBOARD REFERENCE · REV 08", clearance: 2, summary: "Engineering reference on crystal chamber inspection, intermix stability, and radiological safety.", body: "Dilithium is used as a reaction-regulating medium in the matter/antimatter power plant. Inspect crystal matrix integrity and chamber alignment according to the engineering maintenance schedule. Do not adjust intermix controls without qualified engineering authorization.", tags: ["encyclopedia", "dilithium", "warp core", "engineering"] },
  { id: "ENCYC-2211", source: "encyclopedia", title: "Combadge communications and channel etiquette", date: "ONBOARD REFERENCE · REV 05", clearance: 1, summary: "Wearable communicator routing, channel opening, and identity attribution guidance.", body: "A combadge opens an explicit communications channel and associates a transmission with the selected speaker profile and destination. Confirm the recipient before transmitting. A channel can carry voice or short text data; closing it returns the interface to standby. This browser interface only simulates routing.", tags: ["encyclopedia", "combadge", "communications", "protocol"] },
  { id: "ENCYC-2212", source: "encyclopedia", title: "Tricorder field survey procedure", date: "ONBOARD REFERENCE · REV 10", clearance: 1, summary: "Standard away-team scan workflow for environmental, biological, and geological readings.", body: "Before field use, confirm sensor calibration, scan mode, and local storage availability. Record the survey location and time with each result. A tricorder data link can relay the report to the ship computer when an authorized channel is open. The simulator does not interface with physical tricorder equipment.", tags: ["encyclopedia", "tricorder", "science", "away team"] },
  { id: "ENCYC-2213", source: "encyclopedia", title: "Warp field navigation basics", date: "ONBOARD REFERENCE · REV 13", clearance: 1, summary: "Reference on course plotting, sector coordinates, and warp field navigation safety.", body: "Flight control plots a course against stellar cartography, known hazards, and current vessel performance. Course confirmation is an explicit bridge action. Coordinate pad movements adjust the local display cursor and do not alter real navigation or vessel motion.", tags: ["encyclopedia", "warp", "navigation", "helm"] },
  { id: "ENCYC-2214", source: "encyclopedia", title: "Shipboard privacy and medical-record access", date: "ONBOARD REFERENCE · REV 06", clearance: 1, summary: "Crew medical details are protected; use aggregate readiness information unless a clinical need is authorized.", body: "Crew health information is confidential. Aggregate readiness summaries may be available to command roles; individual vital records require the appropriate medical or command clearance. This simulator uses fictional records and a local training authorization profile.", tags: ["encyclopedia", "privacy", "medical", "authorization"] }
];

const stationDevices = [
  { id: "bridge-command", name: "Bridge command console", type: "Bridge console", clearance: 5, defaultProfile: "command" },
  { id: "helm", name: "Flight control / helm", type: "Bridge station", clearance: 3, defaultProfile: "navigation" },
  { id: "tactical", name: "Tactical station", type: "Bridge station", clearance: 4, defaultProfile: "tactical" },
  { id: "science", name: "Science station", type: "Bridge station", clearance: 2, defaultProfile: "science" },
  { id: "engineering", name: "Engineering station", type: "Department console", clearance: 3, defaultProfile: "engineering" },
  { id: "padd-01", name: "PADD 01 · Command", type: "Mobile PADD", clearance: 1, defaultProfile: "operations" },
  { id: "padd-02", name: "PADD 02 · Engineering", type: "Mobile PADD", clearance: 1, defaultProfile: "engineering" },
  { id: "tricorder-14", name: "Tricorder 14 · Away team", type: "Handheld tricorder", clearance: 2, defaultProfile: "science" },
  { id: "desk-3a", name: "Desk terminal 3A", type: "Department terminal", clearance: 1, defaultProfile: "operations" }
];

const stationProfiles = [
  { id: "operations", name: "Operations overview", clearance: 1 },
  { id: "science", name: "Science / sensor analysis", clearance: 2 },
  { id: "navigation", name: "Flight / navigation", clearance: 2 },
  { id: "engineering", name: "Engineering / diagnostics", clearance: 3 },
  { id: "tactical", name: "Tactical / shields", clearance: 4 },
  { id: "command", name: "Command / station routing", clearance: 5 }
];

const powerLabels = {
  propulsion: "Warp propulsion",
  shields: "Deflector shields",
  sensors: "Sensor arrays",
  lifeSupport: "Life support",
  auxiliary: "Auxiliary reserve"
};

let localArchiveRecords = [];

function readLocalState(key, fallback) {
  try {
    const raw = localStorage.getItem(`lcars47.${key}`);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (error) {
    console.error(`Unable to read local ${key} state.`, error);
    showToast(`Local ${key} storage is unavailable or invalid.`, true);
    return fallback;
  }
}

function writeLocalState(key, value) {
  try {
    localStorage.setItem(`lcars47.${key}`, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Unable to save local ${key} state.`, error);
    showToast(`Could not save ${key} data in this browser.`, true);
    return false;
  }
}

function loadPersistentState() {
  const savedRecords = readLocalState("archive", []);
  localArchiveRecords = Array.isArray(savedRecords) ? savedRecords : [];
  archiveRecords = [...baseArchiveRecords, ...localArchiveRecords];
  const savedStations = readLocalState("stations", {});
  stationConfigs = savedStations && typeof savedStations === "object" && !Array.isArray(savedStations) ? savedStations : {};
  const savedClearance = Number(readLocalState("clearance", 5));
  currentClearance = [2, 3, 5].includes(savedClearance) ? savedClearance : 5;
  updateOperatorDisplay();
  const savedPowerRoutes = readLocalState("power-routes", defaultPowerRoutes);
  const powerKeys = Object.keys(defaultPowerRoutes);
  const powerValues = savedPowerRoutes && typeof savedPowerRoutes === "object" && !Array.isArray(savedPowerRoutes)
    ? powerKeys.map((key) => savedPowerRoutes[key]) : [];
  powerRoutes = powerValues.length === powerKeys.length &&
    powerValues.every((value) => Number.isInteger(value) && value >= 0) &&
    Object.keys(savedPowerRoutes).length === powerKeys.length &&
    powerValues.reduce((total, value) => total + value, 0) === 100
    ? savedPowerRoutes : { ...defaultPowerRoutes };
  scanSequence = archiveRecords.filter((record) => record.source === "scan").length;
}

function saveArchiveRecord(record) {
  localArchiveRecords.unshift(record);
  archiveRecords.unshift(record);
  return writeLocalState("archive", localArchiveRecords);
}

function exportArchive() {
  try {
    const file = new Blob([JSON.stringify({ format: "lcars47-local-archive", version: 1, exportedAt: new Date().toISOString(), records: localArchiveRecords }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = `lcars-computer-core-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    addLog("DATA", `${localArchiveRecords.length} local archive records exported to a JSON file.`, "blue");
    showToast("Local archive export started.");
  } catch (error) {
    console.error("Could not export the local archive.", error);
    showToast("Archive export failed in this browser.", true);
  }
}

async function importArchiveFile(file) {
  if (!file) return;
  if (file.size > 2_000_000) {
    showToast("Archive import is limited to 2 MB.", true);
    return;
  }
  try {
    const payload = JSON.parse(await file.text());
    const records = Array.isArray(payload) ? payload : payload?.records;
    const validSources = ["core", "crew", "medical", "systems", "mission", "facilities", "external", "encyclopedia", "scan"];
    if (!Array.isArray(records) || records.length > 1000) throw new Error("Expected an archive containing at most 1,000 records.");
    const invalidRecord = records.find((record) =>
      !record || typeof record.id !== "string" || record.id.length > 80 ||
      typeof record.title !== "string" || !record.title.trim() || record.title.length > 100 ||
      !validSources.includes(record.source) || typeof record.date !== "string" ||
      typeof record.summary !== "string" || typeof record.body !== "string" ||
      !Number.isInteger(record.clearance) || record.clearance < 1 || record.clearance > 5 ||
      !Array.isArray(record.tags) || record.tags.length > 20 ||
      record.tags.some((tag) => typeof tag !== "string" || tag.length > 50)
    );
    if (invalidRecord) throw new Error("The file contains a record with an invalid or unsupported format.");
    const existingIds = new Set(archiveRecords.map((record) => record.id));
    const additions = records.filter((record) => !existingIds.has(record.id));
    if (!additions.length) {
      showToast("No new records found in the selected archive.");
      return;
    }
    const nextLocalRecords = [...additions, ...localArchiveRecords];
    if (!writeLocalState("archive", nextLocalRecords)) return;
    localArchiveRecords = nextLocalRecords;
    archiveRecords = [...baseArchiveRecords, ...localArchiveRecords];
    renderArchiveResults($("#archive-query").value, $("#archive-source").value);
    addLog("DATA", `${additions.length} records imported from a local JSON archive.`, "blue");
    showToast(`${additions.length} archive record${additions.length === 1 ? "" : "s"} imported.`);
  } catch (error) {
    console.error("Could not import archive data.", error);
    showToast(`Archive import failed: ${error.message}`, true);
  }
}

function sourceName(source) {
  return ({
    core: "COMPUTER CORE",
    crew: "CREW MANIFEST",
    medical: "MEDICAL RECORDS",
    systems: "SHIP SYSTEMS",
    mission: "MISSION / LOGS",
    facilities: "SHIP FACILITIES",
    external: "EXTERNAL SNAPSHOT",
    encyclopedia: "ENCYCLOPEDIA",
    scan: "SENSOR ARCHIVE"
  })[source] || source.toUpperCase();
}

function renderArchiveResults(query = "", source = "all") {
  const results = $("#archive-results");
  if (!results) return;
  const matching = findArchiveRecords(query, source);
  $("#archive-result-count").textContent = `${matching.length} RECORD${matching.length === 1 ? "" : "S"}`;
  results.replaceChildren();
  if (!matching.length) {
    const empty = document.createElement("p");
    empty.className = "module-intro";
    empty.textContent = "No matching records in the selected local index.";
    results.append(empty);
    return;
  }
  for (const record of matching) {
    const restricted = record.clearance > currentClearance;
    const card = document.createElement("article");
    card.className = "archive-record";
    const header = document.createElement("header");
    const title = document.createElement("h4");
    title.textContent = restricted ? "Restricted record" : record.title;
    const source = document.createElement("span");
    source.className = "record-source";
    source.textContent = sourceName(record.source);
    header.append(title, source);
    const meta = document.createElement("div");
    meta.className = "record-meta";
    meta.textContent = `${record.id} · ${record.date} · CLEARANCE ${record.clearance}`;
    const summary = document.createElement("p");
    summary.textContent = restricted ? `Access requires clearance level ${record.clearance}.` : record.summary;
    const open = document.createElement("button");
    open.type = "button";
    open.className = "record-open";
    open.dataset.recordId = record.id;
    open.disabled = restricted;
    open.textContent = restricted ? "ACCESS RESTRICTED" : "OPEN RECORD →";
    card.append(header, meta, summary, open);
    results.append(card);
  }
}

function formatLiveReference(kind, item) {
  if (kind === "character") {
    return {
      title: item.name || "Unnamed character",
      details: [
        item.gender ? `Gender: ${item.gender}` : "",
        item.deceased ? "Status: deceased" : "",
        item.hologram ? "Type: hologram" : "",
        item.uid ? `Record UID: ${item.uid}` : ""
      ].filter(Boolean).join(" · ")
    };
  }
  if (kind === "episode") {
    const episode = [item.seasonNumber ? `Season ${item.seasonNumber}` : "", item.episodeNumber ? `Episode ${item.episodeNumber}` : ""].filter(Boolean).join(" · ");
    return {
      title: item.title || "Untitled episode",
      details: [item.series?.title, episode, item.usAirDate, item.uid ? `Record UID: ${item.uid}` : ""].filter(Boolean).join(" · ")
    };
  }
  return {
    title: item.title || "Untitled series",
    details: [
      item.abbreviation,
      item.productionStartYear && item.productionEndYear ? `${item.productionStartYear}–${item.productionEndYear}` : "",
      item.episodesCount ? `${item.episodesCount} episodes` : "",
      item.uid ? `Record UID: ${item.uid}` : ""
    ].filter(Boolean).join(" · ")
  };
}

function renderLiveReferenceState() {
  const status = $("#live-reference-status");
  const results = $("#live-reference-results");
  if (!status || !results) return;
  status.textContent = liveReferenceStatus;
  status.classList.toggle("error", liveReferenceError);
  const connectorStatus = $("#external-refresh-state");
  if (connectorStatus) {
    connectorStatus.textContent = liveReferenceLoading ? "LIVE QUERY IN PROGRESS" :
      liveReferenceError ? "LIVE SERVICE ERROR" :
        liveReferenceResults.length ? `LIVE · ${liveReferenceResults.length} RESULTS` : "LIVE PUBLIC HTTPS · NO AUTH";
  }
  results.replaceChildren();
  for (const [index, item] of liveReferenceResults.entries()) {
    const formatted = formatLiveReference(liveReferenceKind, item);
    const card = document.createElement("article");
    card.className = "live-reference-result";
    const title = document.createElement("h4");
    title.textContent = formatted.title;
    const details = document.createElement("p");
    details.textContent = formatted.details || "No additional public metadata.";
    const save = document.createElement("button");
    save.type = "button";
    save.className = "record-open";
    save.dataset.stapiSave = String(index);
    save.textContent = "SAVE METADATA TO LOCAL ARCHIVE";
    card.append(title, details, save);
    results.append(card);
  }
  const query = $("#live-reference-query");
  if (query && liveReferenceQuery) query.value = liveReferenceQuery;
  const kind = $("#live-reference-kind");
  if (kind) kind.value = liveReferenceKind;
  const submit = $("#live-reference-form button[type=submit]");
  if (submit) {
    submit.disabled = liveReferenceLoading;
    submit.textContent = liveReferenceLoading ? "QUERYING STAPI…" : "QUERY STAPI LIVE";
  }
}

async function queryLiveReference(kind, query) {
  const route = {
    character: { path: "character/search", parameter: "name", collection: "characters" },
    episode: { path: "episode/search", parameter: "title", collection: "episodes" },
    series: { path: "series/search", parameter: "title", collection: "series" }
  }[kind];
  if (!route) {
    showToast("Select a supported public reference category.", true);
    return;
  }
  if (!query.trim()) {
    showToast("Enter a name or title for the live reference search.", true);
    return;
  }
  liveReferenceKind = kind;
  liveReferenceQuery = query.trim();
  liveReferenceResults = [];
  liveReferenceLoading = true;
  liveReferenceError = false;
  liveReferenceStatus = `Searching STAPI for “${liveReferenceQuery}”…`;
  renderLiveReferenceState();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const parameters = new URLSearchParams({ pageNumber: "0", pageSize: "10" });
    const body = new URLSearchParams({ [route.parameter]: liveReferenceQuery });
    const response = await fetch(`https://stapi.co/api/v1/rest/${route.path}?${parameters}`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: controller.signal
    });
    if (!response.ok) throw new Error(`STAPI returned HTTP ${response.status}.`);
    const payload = await response.json();
    const data = Array.isArray(payload.data) ? payload.data[0] : payload.data;
    const entries = payload[route.collection] || data?.[route.collection];
    if (!Array.isArray(entries)) throw new Error("STAPI returned an unexpected response shape.");
    liveReferenceResults = entries.slice(0, 10);
    liveReferenceStatus = `${liveReferenceResults.length} live ${kind} record${liveReferenceResults.length === 1 ? "" : "s"} returned by STAPI.`;
  } catch (error) {
    liveReferenceError = true;
    liveReferenceStatus = error.name === "AbortError"
      ? "STAPI request timed out after 15 seconds. Check the connection and retry."
      : `Live STAPI lookup failed: ${error.message}`;
    console.error("Live STAPI reference lookup failed.", error);
  } finally {
    clearTimeout(timeout);
    liveReferenceLoading = false;
    renderLiveReferenceState();
  }
}

function saveLiveReference(index) {
  const item = liveReferenceResults[index];
  if (!item) {
    showToast("This live result is no longer available.", true);
    return;
  }
  const formatted = formatLiveReference(liveReferenceKind, item);
  const id = `STAPI-${item.uid || `${liveReferenceKind}-${Date.now()}-${index}`}`;
  if (archiveRecords.some((record) => record.id === id)) {
    showToast("This STAPI record is already in the local archive.");
    return;
  }
  const details = formatted.details || "No additional public metadata.";
  const record = {
    id,
    source: "external",
    title: formatted.title,
    date: `STAPI LIVE LOOKUP · ${new Date().toLocaleString("en-GB")}`,
    clearance: 1,
    summary: details,
    body: `${details}\n\nRetrieved from the public STAPI reference API on ${new Date().toISOString()}.`,
    tags: ["stapi", "external", liveReferenceKind, liveReferenceQuery.toLowerCase()]
  };
  const saved = saveArchiveRecord(record);
  if (saved) {
    renderArchiveResults($("#archive-query")?.value || "", $("#archive-source")?.value || "all");
    showToast("Live reference metadata saved to the local archive.");
  }
}

function findArchiveRecords(query = "", source = "all") {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return archiveRecords.filter((record) => {
    if (source !== "all" && record.source !== source) return false;
    const searchable = `${record.id} ${record.title} ${record.summary} ${record.body} ${(record.tags || []).join(" ")}`.toLowerCase();
    return terms.every((term) => searchable.includes(term));
  });
}

function openArchiveRecord(recordId) {
  const record = archiveRecords.find((item) => item.id === recordId);
  if (!record) {
    showToast("Archive record is no longer available.", true);
    return;
  }
  if (record.clearance > currentClearance) {
    showToast(`Access denied. Clearance ${record.clearance} is required.`, true);
    return;
  }
  const detail = $("#archive-detail");
  detail.replaceChildren();
  const title = document.createElement("h3");
  title.textContent = record.title;
  const metadata = document.createElement("div");
  metadata.className = "record-meta";
  metadata.textContent = `${record.id} · ${sourceName(record.source)} · ${record.date} · LEVEL ${record.clearance}`;
  const content = document.createElement("p");
  content.textContent = record.body;
  const close = document.createElement("button");
  close.type = "button";
  close.className = "record-open";
  close.textContent = "CLOSE RECORD";
  close.addEventListener("click", () => { detail.hidden = true; });
  detail.append(title, metadata, content, close);
  detail.hidden = false;
  addLog("DATA", `Archive record ${record.id} accessed.`, "blue");
}

function persistStationState() {
  writeLocalState("stations", stationConfigs);
  writeLocalState("clearance", currentClearance);
}

function populateStationModule() {
  const target = $("#station-target");
  if (!target) return;
  target.replaceChildren();
  for (const device of stationDevices) {
    const option = document.createElement("option");
    option.value = device.id;
    option.textContent = `${device.name} · L${device.clearance}`;
    target.append(option);
  }
  target.value = stationDevices.some((device) => device.id === stationConfigs.activeTarget) ? stationConfigs.activeTarget : "bridge-command";
  const profile = $("#station-profile");
  profile.replaceChildren();
  for (const item of stationProfiles) {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = `${item.name} · L${item.clearance}`;
    profile.append(option);
  }
  $("#clearance-profile").value = String(currentClearance);
  updateStationSelection();
}

function updateStationAuthorization() {
  const target = $("#station-target");
  if (!target) return;
  const device = stationDevices.find((item) => item.id === target.value);
  if (!device) return;
  const profile = stationProfiles.find((item) => item.id === $("#station-profile").value);
  const required = Math.max(device.clearance, profile?.clearance || 1);
  const authorized = currentClearance >= required;
  $("#station-auth-status").textContent = authorized
    ? `AUTHORIZED · Operator level ${currentClearance}; endpoint/profile requires level ${required}. Demo authorization is local only.`
    : `ACCESS DENIED · Operator level ${currentClearance}; endpoint/profile requires level ${required}.`;
}

function updateOperatorDisplay() {
  const rank = ({ 2: "SCIENCE OFFICER", 3: "DEPARTMENT CHIEF", 5: "COMMAND" })[currentClearance];
  if ($("#operator-role")) $("#operator-role").textContent = rank;
  if ($("#operator-clearance")) $("#operator-clearance").textContent = `Clearance level ${currentClearance}`;
}

function updateStationSelection(preserveProfile = false) {
  const target = $("#station-target");
  if (!target) return;
  const device = stationDevices.find((item) => item.id === target.value);
  if (!device) return;
  stationConfigs.activeTarget = device.id;
  const configured = stationConfigs[device.id] || device.defaultProfile;
  const profile = $("#station-profile");
  if (!preserveProfile) profile.value = configured;
  const list = $("#station-list");
  list.replaceChildren();
  for (const endpoint of stationDevices) {
    const row = document.createElement("div");
    row.className = "station-row";
    const info = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = endpoint.name;
    const type = document.createElement("small");
    type.textContent = `${endpoint.type.toUpperCase()} · CLEARANCE ${endpoint.clearance} · ${(stationConfigs[endpoint.id] || endpoint.defaultProfile).toUpperCase()}`;
    info.append(name, type);
    const state = document.createElement("span");
    state.className = "station-state";
    state.textContent = currentClearance >= endpoint.clearance ? "ONLINE" : "LOCKED";
    if (currentClearance < endpoint.clearance) state.style.color = "#ff8187";
    row.append(info, state);
    list.append(row);
  }
  updateStationAuthorization();
}

function populateComputerModule() {
  const counts = {
    crew: archiveRecords.filter((record) => record.source === "crew").length,
    medical: archiveRecords.filter((record) => record.source === "medical").length,
    systems: archiveRecords.filter((record) => record.source === "systems" || record.source === "facilities").length,
    mission: archiveRecords.filter((record) => record.source === "mission" || record.source === "core").length,
    encyclopedia: archiveRecords.filter((record) => record.source === "encyclopedia" || record.source === "external").length
  };
  for (const [source, count] of Object.entries(counts)) {
    const node = $(`#db-${source}-count`);
    if (node) node.textContent = `${count} RECORDS`;
  }
  const heard = $("#computer-last-heard");
  if (heard) heard.textContent = lastComputerHeard;
  const response = $("#computer-response");
  if (response) response.textContent = lastComputerResponse;
  updateComputerStatus();
}

function updateComputerStatus() {
  const state = $("#computer-state");
  if (state) {
    state.textContent = computerAwaitingCommand
      ? "WAKE WORD ACCEPTED · AWAITING REQUEST"
      : computerListenEnabled ? "LISTENING FOR WAKE WORD · MICROPHONE ACTIVE" : "STANDBY · WAKE WORD LISTENING OFF";
  }
  const lamp = $("#computer-lamp");
  if (lamp) {
    lamp.classList.toggle("active", computerListenEnabled);
    lamp.classList.toggle("awaiting", computerAwaitingCommand);
  }
  const listenButton = $("#computer-listen-button");
  if (listenButton) listenButton.textContent = computerListenEnabled ? "DISABLE WAKE-WORD LISTENING" : "ENABLE WAKE-WORD LISTENING";
  const channelStatus = $("#combadge-status");
  if (channelStatus) {
    channelStatus.textContent = combadgeChannel
      ? `OPEN · ${combadgeChannel.speaker} → ${combadgeChannel.recipient}. Voice and data are routed to this simulated channel.`
      : "Closed. Voice and data are not routed.";
  }
  const channelButton = $("#combadge-button");
  if (channelButton) channelButton.textContent = combadgeChannel ? "END COMBADGE CHANNEL" : "TAP COMBADGE · OPEN CHANNEL";
  const message = $("#combadge-message");
  if (message) message.disabled = !combadgeChannel;
  const transmit = $("#combadge-message-form button[type=submit]");
  if (transmit) transmit.disabled = !combadgeChannel;
}

function renderPowerAllocations() {
  const list = $("#power-route-list");
  if (!list) return;
  list.replaceChildren();
  for (const [system, amount] of Object.entries(powerRoutes)) {
    const row = document.createElement("div");
    row.className = "module-stat";
    const name = document.createElement("span");
    name.textContent = powerLabels[system];
    const value = document.createElement("span");
    value.textContent = `${amount}%`;
    row.append(name, value);
    list.append(row);
  }
  const total = $("#power-total-status");
  if (total) total.textContent = `STABLE · ${Object.values(powerRoutes).reduce((sum, value) => sum + value, 0)}%`;
}

function reroutePower(target, amount = 5) {
  if (currentClearance < 3) {
    showToast("Power routing denied. Engineering clearance level 3 is required.", true);
    addLog("AUTH", "Power transfer rejected; operator clearance below level 3.", "red");
    return false;
  }
  if (!Object.hasOwn(powerRoutes, target) || target === "auxiliary") {
    showToast("Select a valid receiving subsystem.", true);
    return false;
  }
  const requested = Math.max(1, Math.min(20, Math.round(Number(amount) || 5)));
  const next = { ...powerRoutes };
  let remaining = requested;
  const donorMinimum = { auxiliary: 0, propulsion: 24, sensors: 5, shields: 10, lifeSupport: 20 };
  for (const donor of ["auxiliary", "propulsion", "sensors", "shields"]) {
    if (donor === target) continue;
    const transferable = Math.max(0, next[donor] - donorMinimum[donor]);
    const moved = Math.min(transferable, remaining);
    next[donor] -= moved;
    remaining -= moved;
    if (remaining === 0) break;
  }
  if (remaining > 0) {
    showToast("Transfer exceeds available reserve; protected operating margins would be breached.", true);
    return false;
  }
  next[target] += requested;
  if (Object.values(next).reduce((sum, value) => sum + value, 0) !== 100) {
    showToast("Power transfer rejected: distribution integrity check failed.", true);
    console.error("Power routing invariant failed; allocation was not applied.");
    return false;
  }
  powerRoutes = next;
  const saved = writeLocalState("power-routes", powerRoutes);
  renderPowerAllocations();
  addLog("PWR", `${requested}% transferred to ${powerLabels[target]}; life-support reserve protected.`, "yellow");
  showToast(saved
    ? `${requested}% power routed to ${powerLabels[target]}.`
    : "Power route changed for this session; browser storage failed.", !saved);
  return true;
}

function showToast(message, isError = false) {
  toast.textContent = message;
  toast.classList.toggle("error", isError);
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
  if (soundEnabled) {
    const AudioContextType = window.AudioContext || window.webkitAudioContext;
    if (AudioContextType) {
      audioContext ||= new AudioContextType();
      const oscillator = audioContext.createOscillator();
      const volume = audioContext.createGain();
      oscillator.frequency.value = isError ? 250 : 680;
      volume.gain.setValueAtTime(0.035, audioContext.currentTime);
      volume.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.09);
      oscillator.connect(volume);
      volume.connect(audioContext.destination);
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.09);
    }
  }
}

function addLog(tag, message, tone = "green") {
  const entry = document.createElement("div");
  entry.className = "log-entry";
  const time = document.createElement("time");
  time.textContent = new Date().toLocaleTimeString("en-GB", { hour12: false });
  const tagNode = document.createElement("span");
  tagNode.className = `log-tag tag-${tone}`;
  tagNode.textContent = tag;
  const text = document.createElement("p");
  text.textContent = message;
  entry.append(time, tagNode, text);
  logList.prepend(entry);
  while (logList.children.length > 8) logList.lastElementChild.remove();
}

function updateClock() {
  $("#clock").textContent = new Date().toLocaleTimeString("en-GB", { hour12: false });
}

function updateNavigationCursor() {
  const crosshair = $("#nav-crosshair");
  if (!crosshair) return;
  crosshair.style.left = `${navCursor.x}%`;
  crosshair.style.top = `${navCursor.y}%`;
  $("#nav-coordinate").textContent = `X ${String(navCursor.x).padStart(3, "0")} / Y ${String(navCursor.y).padStart(3, "0")}`;
  const keypadDisplay = $("#keypad-display");
  if (keypadDisplay) keypadDisplay.textContent = coordinateBuffer
    ? `${coordinateBuffer.padEnd(6, "·").slice(0, 3)} / ${coordinateBuffer.padEnd(6, "·").slice(3)}`
    : "ENTER X / Y";
}

function handleCoordinateKey(key) {
  if (/^\d$/.test(key)) {
    if (coordinateBuffer.length < 6) coordinateBuffer += key;
    updateNavigationCursor();
    return;
  }
  if (key === "clear") {
    coordinateBuffer = "";
    updateNavigationCursor();
    return;
  }
  if (key === "enter") {
    if (!coordinateBuffer.length) {
      showToast("Enter coordinate digits before setting a chart position.", true);
      return;
    }
    const digits = coordinateBuffer.padEnd(6, "0");
    navCursor.x = Math.min(100, Number(digits.slice(0, 3)));
    navCursor.y = Math.min(100, Number(digits.slice(3, 6)));
    coordinateBuffer = "";
    updateNavigationCursor();
    addLog("NAV", `Coordinate keypad set chart cursor to X ${navCursor.x}, Y ${navCursor.y}.`, "blue");
    showToast(`Chart cursor set to ${navCursor.x}, ${navCursor.y}.`);
  }
}

function moveNavigationCursor(direction) {
  if (direction === "up") navCursor.y = Math.max(5, navCursor.y - 5);
  if (direction === "down") navCursor.y = Math.min(95, navCursor.y + 5);
  if (direction === "left") navCursor.x = Math.max(5, navCursor.x - 5);
  if (direction === "right") navCursor.x = Math.min(95, navCursor.x + 5);
  updateNavigationCursor();
  if (direction === "select") {
    addLog("NAV", `Chart coordinate selected: X ${navCursor.x}, Y ${navCursor.y}.`, "blue");
    showToast(`Chart coordinate selected: ${navCursor.x}, ${navCursor.y}.`);
  }
}

function setAlertMode(mode, reason = "Command authorization") {
  const requiredClearance = mode === "red" ? 5 : mode === "blue" ? 2 : 1;
  if (currentClearance < requiredClearance) {
    addLog("AUTH", `${mode.toUpperCase()} alert denied; clearance level ${requiredClearance} is required.`, "red");
    showToast(`Alert command denied. Clearance level ${requiredClearance} is required.`, true);
    return false;
  }
  alertMode = mode;
  document.body.classList.toggle("alert-red", mode === "red");
  document.body.classList.toggle("alert-blue", mode === "blue");
  const strip = $("#alert-strip");
  if (strip) {
    strip.classList.toggle("is-alert", mode === "red");
    strip.classList.toggle("is-blue", mode === "blue");
    $("#alert-title").textContent = mode === "red"
      ? "RED ALERT — COMMAND PRIORITY"
      : mode === "blue" ? "BLUE ALERT — SCIENCE / SYSTEMS" : "ALL SYSTEMS NOMINAL";
    $("#alert-copy").textContent = mode === "red"
      ? "Priority response active. All hands report to assigned stations; tactical readiness elevated."
      : mode === "blue" ? "Science or system event requires analysis. Sensor and engineering teams review active data."
        : "No priority alerts. All departments reporting within operating parameters.";
    $("#alert-code").textContent = mode === "red" ? "STATUS 04" : mode === "blue" ? "STATUS 02" : "STATUS 00";
  }
  $("#connection-label").textContent = mode === "red" ? "RED ALERT" : mode === "blue" ? "BLUE ALERT" : "SYSTEM ONLINE";
  $("#alert-button").innerHTML = `<span class="action-indicator"></span>${mode === "normal" ? "Raise alert" : mode === "red" ? "Change to blue alert" : "Clear alert"}`;
  if (mode !== "normal") addLog("ALERT", `${mode.toUpperCase()} alert activated. ${reason}.`, mode === "red" ? "red" : "blue");
  else addLog("INFO", "Alert condition cleared by command.", "green");
  showToast(mode === "normal" ? "Alert condition cleared." : `${mode === "red" ? "Red" : "Blue"} alert active.`);
  return true;
}

function performSensorScan() {
  if (currentClearance < 2) {
    addLog("AUTH", "Sensor scan denied; science-station clearance level 2 is required.", "red");
    showToast("Sensor scan denied. Clearance level 2 is required.", true);
    return null;
  }
  scanSequence += 1;
  const time = new Date().toLocaleTimeString("en-GB", { hour12: false });
  const contacts = 2 + Math.floor(Math.random() * 6);
  const thermal = (18 + Math.random() * 7).toFixed(1);
  const subspace = (0.18 + Math.random() * 0.62).toFixed(2);
  const anomaly = scanSequence % 5 === 0;
  const result = anomaly
    ? `SWEEP ${String(scanSequence).padStart(2, "0")} · ${time} — ${contacts} contacts resolved. Subspace variance ${subspace}σ exceeds baseline; classification pending. Blue alert recommended.`
    : `SWEEP ${String(scanSequence).padStart(2, "0")} · ${time} — ${contacts} contacts resolved. Thermal variance ${thermal}%; subspace noise ${subspace}σ. No actionable anomaly.`;
  const timestamp = new Date().toISOString();
  const record = {
    id: `SCAN-${Date.now()}`,
    source: "scan",
    title: `Sector 001.7 sensor sweep ${String(scanSequence).padStart(2, "0")}`,
    date: `${time} · ALPHA QUADRANT`,
    clearance: 1,
    summary: `${contacts} contacts · ${anomaly ? "variance detected" : "nominal"} · ${thermal}% thermal variance`,
    body: `${result}\n\nRange: 12.4 light-years. Resolution: high. Sensor array: long-range passive. Record time: ${timestamp}.`,
    tags: ["scan", "sensor", "alpha quadrant", anomaly ? "anomaly" : "nominal"]
  };
  const saved = saveArchiveRecord(record);
  const resultElement = $("#scan-result");
  if (resultElement) resultElement.textContent = result;
  const graphic = $("#science-scan-graphic");
  if (graphic) {
    graphic.classList.add("scan-active");
    setTimeout(() => graphic.classList.remove("scan-active"), 3200);
  }
  if ($("#last-sweep")) $("#last-sweep").textContent = time;
  if ($("#contact-count")) $("#contact-count").textContent = `${String(contacts).padStart(2, "0")} TRACKED`;
  addLog("SCI", result, anomaly ? "yellow" : "blue");
  if (anomaly && alertMode === "normal") setAlertMode("blue", "sensor variance detected");
  else showToast(anomaly
    ? `Scan complete. Variance detected; review recommended.${saved ? "" : " Result is available in memory but was not saved."}`
    : `Sensor sweep complete. ${saved ? "Result saved to archive." : "Result is in memory only; browser storage failed."}`);
  return record;
}

function configureStation() {
  const device = stationDevices.find((item) => item.id === $("#station-target").value);
  const profile = stationProfiles.find((item) => item.id === $("#station-profile").value);
  if (!device || !profile) {
    showToast("Select a valid station and configuration.", true);
    return;
  }
  const required = Math.max(device.clearance, profile.clearance);
  if (currentClearance < required) {
    $("#station-auth-status").textContent = `ACCESS DENIED · Level ${currentClearance} cannot configure this endpoint/profile; level ${required} is required.`;
    addLog("AUTH", `Configuration denied for ${device.name}; level ${required} required.`, "red");
    showToast(`Authorization denied. Clearance level ${required} is required.`, true);
    return;
  }
  stationConfigs[device.id] = profile.id;
  stationConfigs.activeTarget = device.id;
  persistStationState();
  updateStationSelection();
  addLog("ROUTE", `${device.name} reconfigured for ${profile.name}.`, "blue");
  showToast(`${device.name} configured for ${profile.name}.`);
}

function dispatchStationCommand(command) {
  const device = stationDevices.find((item) => item.id === ($("#station-target")?.value || stationConfigs.activeTarget));
  if (!device) {
    showToast("No command endpoint is selected.", true);
    return;
  }
  const required = command === "shields" ? 4 : command === "diagnostic" ? 3 : command === "scan" ? 2 : 1;
  if (currentClearance < Math.max(device.clearance, required)) {
    const message = `Route rejected: ${device.name} requires clearance ${Math.max(device.clearance, required)}.`;
    if ($("#route-output")) $("#route-output").textContent = message;
    addLog("AUTH", message, "red");
    showToast(message, true);
    return;
  }
  let response;
  if (command === "status") {
    response = `${device.name} reports online. Current profile: ${(stationConfigs[device.id] || device.defaultProfile).toUpperCase()}. Link integrity 99.7%.`;
    addLog("ROUTE", `Status request routed to ${device.name}. Endpoint online.`, "blue");
  } else if (command === "scan") {
    response = `Sensor sweep request accepted by ${device.name}. Analysis sequence started.`;
    addLog("ROUTE", `Sensor sweep request routed to ${device.name}.`, "blue");
    const scienceNav = document.querySelector('.nav-item[data-view="science"]');
    if (scienceNav) scienceNav.click();
    performSensorScan();
  } else if (command === "diagnostic") {
    response = `Diagnostic request accepted by ${device.name}.`;
    addLog("ROUTE", `Diagnostic request routed to ${device.name}.`, "blue");
    $("#diagnostic-button").click();
  } else {
    response = `Tactical command accepted by ${device.name}. Deflector shield array raised to full strength.`;
    addLog("ROUTE", `Shield command routed to ${device.name}.`, "blue");
    if (Number($("#shield-slider").value) < 100) $("#shield-toggle").click();
    else showToast("Shield array is already at full strength.");
  }
  if ($("#route-output")) $("#route-output").textContent = response;
  if (command !== "shields") showToast(response);
}

function switchView(view) {
  const target = document.querySelector(`.nav-item[data-view="${view}"]`);
  if (target) target.click();
}

function updateComputerReply(message, request = "") {
  if (request) {
    lastComputerHeard = request;
    const heard = $("#computer-last-heard");
    if (heard) heard.textContent = request;
  }
  lastComputerResponse = message;
  const response = $("#computer-response");
  if (response) response.textContent = message;
  else showToast(message);
  if ($("#computer-speech-output")?.checked && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(message));
  }
}

function openComputerArchiveQuery(query, source = "all") {
  switchView("archive");
  $("#archive-query").value = query;
  $("#archive-source").value = source;
  renderArchiveResults(query, source);
}

function executePowerRequest(command) {
  const destination = command.match(/\b(?:to|into)\s+(?:the\s+)?(life support|shield(?:s| array)?|sensor(?:s| array)?|warp(?: drive| propulsion)?|propulsion)\b/);
  if (!destination) {
    updateComputerReply("Power-routing request is incomplete. Specify a destination such as shields, propulsion, sensors, or life support.");
    showToast("Specify a power-routing destination.", true);
    return;
  }
  const destinationMap = {
    "life support": "lifeSupport",
    shield: "shields",
    shields: "shields",
    "shield array": "shields",
    sensor: "sensors",
    sensors: "sensors",
    "sensor array": "sensors",
    warp: "propulsion",
    "warp drive": "propulsion",
    "warp propulsion": "propulsion",
    propulsion: "propulsion"
  };
  const target = destinationMap[destination[1]];
  const amountMatch = command.match(/\bby\s+(\d{1,2})(?:\s*percent|\s*%)?/) || command.match(/\b(\d{1,2})\s*percent\b/);
  const amount = amountMatch ? Number(amountMatch[1]) : 5;
  if (reroutePower(target, amount)) {
    updateComputerReply(`${amount}% power transfer to ${powerLabels[target]} completed. Distribution verified at 100%; life-support minimum preserved.`);
  } else {
    updateComputerReply("Power transfer was not executed. Review authorization and available reserve.");
  }
}

function answerComputerRequest(rawRequest) {
  const request = rawRequest.trim().replace(/^computer(?:[\s,.:;!?-]+|$)/i, "").replace(/'s\b/gi, "").trim();
  if (!request) {
    updateComputerReply("No request was received. Please state a complete command or question.");
    return;
  }
  const normalized = request.toLowerCase().replace(/[’']/g, "'");
  lastComputerHeard = request;
  if ($("#computer-last-heard")) $("#computer-last-heard").textContent = request;
  addLog("COMP", `Computer request received: ${request}`, "blue");

  if (/^(help|what can you do|available commands)\b/.test(normalized)) {
    updateComputerReply("Available functions: report ship or subsystem status; search crew, medical, engineering, mission, facilities, or encyclopedia records; run diagnostics; start a sensor sweep; route commands; and request authorized power transfers.");
    return;
  }
  if (/who am i|my clearance|operator profile/.test(normalized)) {
    const rank = ({ 2: "Science officer", 3: "Department chief", 5: "Command officer" })[currentClearance];
    updateComputerReply(`Active training profile: ${rank}, clearance level ${currentClearance}. Authorization is simulated locally and is not a real security credential.`);
    return;
  }
  if (/reroute|transfer.*power|power.*transfer/.test(normalized)) {
    executePowerRequest(normalized);
    return;
  }
  if (/red alert/.test(normalized)) {
    const authorized = currentClearance >= 5;
    if (authorized) setAlertMode("red", "computer request");
    updateComputerReply(authorized ? "Red alert established. Command staff and all hands have been notified." : "Request denied. Red alert requires command clearance level 5.");
    return;
  }
  if (/blue alert/.test(normalized)) {
    const authorized = currentClearance >= 2;
    if (authorized) setAlertMode("blue", "computer request");
    updateComputerReply(authorized ? "Blue alert established for science and systems review." : "Request denied. Blue alert requires clearance level 2.");
    return;
  }
  if (/(clear|cancel|stand down).{0,15}alert/.test(normalized)) {
    setAlertMode("normal", "computer request");
    updateComputerReply("Alert condition cleared by command.");
    return;
  }
  if (/(raise|deploy|restore|lower|drop|recharge).{0,18}shields/.test(normalized)) {
    if (currentClearance < 4) {
      updateComputerReply("Tactical command denied. Clearance level 4 is required to change shield status.");
      return;
    }
    processCommand(request);
    updateComputerReply("Tactical command accepted. Review shield status on the ship overview.");
    return;
  }
  if (/vital signs|medical status|health status/.test(normalized)) {
    const subject = normalized.replace(/(?:what are|what is|show me|report|show|read|computer|the|vital signs|medical status|health status|of|for|please|crew member|me|are|is)/g, " ").replace(/\s+/g, " ").trim();
    const records = findArchiveRecords(subject, "medical");
    const authorized = records.filter((record) => record.clearance <= currentClearance);
    if (authorized.length) {
      openComputerArchiveQuery(subject, "medical");
      updateComputerReply(authorized.map((record) => `${record.title}: ${record.summary}`).join(" "));
    } else {
      const restricted = records[0];
      updateComputerReply(restricted
        ? `Access denied. ${restricted.title} requires medical or command clearance level ${restricted.clearance}; current profile is level ${currentClearance}.`
        : "No matching vital-sign record was found in the local medical index.");
    }
    return;
  }
  if (/crew manifest|crew roster|crew complement|how many crew|who is aboard|who is on board/.test(normalized)) {
    const subject = normalized.replace(/(?:show|show me|list|read|search|the|crew manifest|crew roster|crew complement|crew count|how many crew|who is|aboard|on board|members?|for|please|me|are)/g, " ").replace(/\s+/g, " ").trim();
    const records = findArchiveRecords(subject, "crew").filter((record) => record.clearance <= currentClearance);
    openComputerArchiveQuery(subject, "crew");
    const response = records.length
      ? `${records.length} matching personnel record${records.length === 1 ? "" : "s"}: ${records.map((record) => record.title).join("; ")}. Total ship complement: 642.`
      : `No matching personnel records. Total ship complement: 642; detailed manifest entries are clearance-filtered.`;
    updateComputerReply(response);
    return;
  }
  if (/warp core|propulsion|ship status|systems status|status report|shield strength|shields? status/.test(normalized)) {
    const shieldStrength = $("#shield-slider").value;
    if (/warp core|propulsion/.test(normalized) && !/ship status|systems status/.test(normalized)) {
      updateComputerReply(`Warp core output is 92.8 percent; propulsion status nominal. Simulated auxiliary power allocation to propulsion is ${powerRoutes.propulsion} percent.`);
    } else if (/shield/.test(normalized)) {
      updateComputerReply(`Deflector shield strength is ${shieldStrength} percent. Tactical system state: ${shieldStrength === "0" ? "offline" : "active"}.`);
    } else {
      updateComputerReply(`Ship status nominal. Warp core 92.8 percent; shields ${shieldStrength} percent; hull integrity 98.4 percent; crew complement 642; current simulated alert state ${alertMode}.`);
    }
    return;
  }
  if (/diagnostic|systems check/.test(normalized)) {
    if (currentClearance < 3) {
      updateComputerReply("Diagnostic request denied. Department-chief clearance level 3 is required.");
      return;
    }
    processCommand("run diagnostic");
    updateComputerReply("Primary systems diagnostic initiated. Results will be entered in the shipwide operations log.");
    return;
  }
  if (/sensor sweep|scan sector|initiate scan|run scan/.test(normalized)) {
    if (currentClearance < 2) {
      updateComputerReply("Sensor sweep denied. Science-station clearance level 2 is required.");
      return;
    }
    if (/last scan|latest scan|recent scan/.test(normalized)) {
      const lastScan = findArchiveRecords("", "scan").filter((record) => record.clearance <= currentClearance)[0];
      if (lastScan) {
        openComputerArchiveQuery(lastScan.id, "scan");
        updateComputerReply(`Latest sensor result: ${lastScan.summary} ${lastScan.body}`);
      } else {
        updateComputerReply("No sensor scan has been stored in the onboard archive.");
      }
      return;
    }
    switchView("science");
    performSensorScan();
    updateComputerReply("Sensor sweep complete. The analysis and detailed scan record are available in the Science station and local archive.");
    return;
  }
  const category = normalized.includes("medical") || normalized.includes("vital") ? "medical"
    : normalized.includes("engineering") || normalized.includes("warp") || normalized.includes("shield") ? "systems"
      : normalized.includes("mission") || normalized.includes("log") ? "mission"
        : normalized.includes("facility") || normalized.includes("deck") ? "facilities"
          : normalized.includes("encyclopedia") || normalized.includes("what is") || normalized.includes("tell me about") ? "encyclopedia"
            : "all";
  const query = normalized.replace(/^(what is|what are|tell me about|information on|define|search for|find|look up)\s+/, "")
    .replace(/\b(the|a|an|please|computer|me|this|that)\b/g, " ").replace(/[?.,!]/g, " ").replace(/\s+/g, " ").trim();
  const results = findArchiveRecords(query, category);
  const accessible = results.filter((record) => record.clearance <= currentClearance);
  if (accessible.length) {
    openComputerArchiveQuery(query, category);
    updateComputerReply(`${accessible.length} matching record${accessible.length === 1 ? "" : "s"} found in ${sourceName(category)}. Highest-ranked result: ${accessible[0].title}. ${accessible[0].summary}`);
    return;
  }
  if (results.length) {
    updateComputerReply(`Access denied. Matching records require clearance level ${Math.min(...results.map((record) => record.clearance))}; current profile is level ${currentClearance}.`);
    return;
  }
  if (/red alert|blue alert|raise shields|lower shields|recharge shields|route |open |show |go to /.test(normalized)) {
    processCommand(request);
    updateComputerReply("Request processed. Review the active station display or operations log for the result.");
    return;
  }
  updateComputerReply("No matching onboard record or authorized action was found. Please rephrase the request or specify a database.");
}

function processCommand(rawCommand) {
  const command = rawCommand.trim();
  const normalized = command.toLowerCase();
  if (!normalized) return;
  if (/^computer(?:[\s,.:;!?-]|$)/i.test(command)) {
    answerComputerRequest(command);
    return;
  }
  addLog("CMD", `Command received: ${command}`, "blue");

  if (/reroute|transfer.*power|power.*transfer/.test(normalized)) {
    executePowerRequest(normalized);
    return;
  }
  const routeMatch = normalized.match(/^route\s+(.+?)\s+to\s+(.+)$/);
  if (routeMatch) {
    const endpoint = stationDevices.find((item) => item.id === routeMatch[2] || item.name.toLowerCase().includes(routeMatch[2]));
    if (!endpoint) {
      showToast(`No station matches "${routeMatch[2]}".`, true);
      return;
    }
    switchView("stations");
    $("#station-target").value = endpoint.id;
    updateStationSelection();
    const routed = routeMatch[1];
    const action = /scan/.test(routed) ? "scan" : /diagnostic/.test(routed) ? "diagnostic" : /shield/.test(routed) ? "shields" : "status";
    dispatchStationCommand(action);
    return;
  }
  if (/red alert/.test(normalized)) {
    setAlertMode("red", "voice or command input");
    return;
  }
  if (/blue alert/.test(normalized)) {
    setAlertMode("blue", "voice or command input");
    return;
  }
  if (/(clear|cancel|stand down).{0,15}alert/.test(normalized)) {
    setAlertMode("normal");
    return;
  }
  if (/(raise|deploy|restore).{0,18}shields/.test(normalized)) {
    if (Number($("#shield-slider").value) < 100) $("#shield-toggle").click();
    else showToast("Deflector shields are already at full strength.");
    return;
  }
  if (/(lower|drop).{0,18}shields/.test(normalized)) {
    if (!shieldsLowered) $("#shield-toggle").click();
    else showToast("Deflector shields are already lowered.");
    return;
  }
  if (/recharge.{0,18}shields/.test(normalized)) {
    $("#recharge-button").click();
    return;
  }
  if (/diagnostic|run systems check/.test(normalized)) {
    $("#diagnostic-button").click();
    return;
  }
  if (/sensor sweep|scan (sector|area|surroundings)|initiate scan|run scan/.test(normalized)) {
    switchView("science");
    performSensorScan();
    return;
  }
  if (/^(search|find|look up)\b/.test(normalized) || /crew manifest|medical records|ship systems|mission logs|facilities/.test(normalized)) {
    switchView("archive");
    let query = normalized.replace(/^(search|find|look up)\s*(for\s*)?/, "");
    query = query.replace(/^(the\s+)?(crew manifest|medical records|ship systems|mission logs|facilities|computer core|encyclopedia|external database)\s*(for\s*)?/, "");
    const source = /crew manifest/.test(normalized) ? "crew"
      : /medical records/.test(normalized) ? "medical"
        : /ship systems/.test(normalized) ? "systems"
          : /mission logs/.test(normalized) ? "mission"
            : /facilities/.test(normalized) ? "facilities"
      : /computer core/.test(normalized) ? "core"
        : /encyclopedia/.test(normalized) ? "encyclopedia"
          : /external database/.test(normalized) ? "external" : "all";
    $("#archive-source").value = source;
    $("#archive-query").value = query.trim();
    renderArchiveResults(query.trim(), source);
    addLog("DATA", `Archive query dispatched to ${source === "all" ? "all indexes" : sourceName(source)}.`, "blue");
    showToast("Archive search complete.");
    return;
  }
  const viewAliases = {
    overview: ["overview", "ship status", "status"],
    systems: ["systems", "system control", "engineering"],
    navigation: ["navigation", "helm", "flight control"],
    science: ["science", "sensor analysis", "science station"],
    communications: ["communications", "comms", "subspace"],
    archive: ["archive", "archives", "data", "files"],
    stations: ["stations", "terminals", "command network"],
    computer: ["computer", "ship computer"]
  };
  const view = Object.entries(viewAliases).find(([, aliases]) =>
    aliases.some((alias) => normalized === alias || new RegExp(`\\b(?:open|show|show me|go to|switch to|navigate to|take me to)\\s+(?:the\\s+)?${alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:\\s+(?:station|console|screen))?\\b`).test(normalized))
  )?.[0];
  if (view) {
    switchView(view);
    return;
  }
  if (/^help$|available commands/.test(normalized)) {
    showToast("Try: Computer, report ship status; open science; search medical records; reroute power to shields; or route status to helm.");
    return;
  }
  showToast("Command not recognized. Try “help” for supported commands.", true);
  addLog("CMD", "Command not recognized by the local intent parser.", "yellow");
}

function updateShields(value) {
  const strength = Math.max(0, Math.min(100, Number(value)));
  $("#shield-value").textContent = strength;
  $("#shield-row-value").textContent = `${strength}%`;
  $("#shield-control-value").innerHTML = `${strength}<span>%</span>`;
  $("#shield-meter").style.width = `${strength}%`;
  $("#shield-slider").value = strength;
  $("#shield-state").textContent = strength === 100 ? "Full capacity" : `${strength}% capacity`;
  $("#control-state").textContent = strength === 0 ? "OFFLINE" : strength < 30 ? "LOW" : "ACTIVE";
  const moduleStatus = $("#module-shield-status");
  if (moduleStatus) moduleStatus.textContent = `${strength === 0 ? "OFFLINE" : "NOMINAL"} · ${strength}%`;
}

navItems.forEach((button) => {
  button.addEventListener("click", () => {
    navItems.forEach((item) => item.classList.toggle("active", item === button));
    const [kicker, title] = views[button.dataset.view];
    $("#view-kicker").textContent = kicker;
    $("#view-title").innerHTML = `${title}<span class="heading-period">.</span>`;
    const isOverview = button.dataset.view === "overview";
    $("#overview-view").hidden = !isOverview;
    $("#module-view").hidden = isOverview;
    $("#module-view").innerHTML = isOverview ? "" : moduleViews[button.dataset.view];
    if (button.dataset.view === "archive") {
      renderArchiveResults();
      renderLiveReferenceState();
    }
    if (button.dataset.view === "stations") populateStationModule();
    if (button.dataset.view === "systems") renderPowerAllocations();
    if (button.dataset.view === "computer") populateComputerModule();
    if (button.dataset.view === "navigation") updateNavigationCursor();
    if (!isOverview) showToast(`${title} selected.`);
  });
});

document.querySelectorAll("[data-view].panel-link").forEach((button) => {
  button.addEventListener("click", () => document.querySelector(`.nav-item[data-view="${button.dataset.view}"]`).click());
});

$("#shield-slider").addEventListener("input", (event) => {
  if (currentClearance < 4) {
    event.target.value = $("#shield-value").textContent;
    showToast("Tactical clearance level 4 is required to adjust shields.", true);
    return;
  }
  shieldsLowered = Number(event.target.value) < 100;
  updateShields(event.target.value);
  $("#shield-toggle").textContent = shieldsLowered ? "RAISE SHIELDS" : "LOWER SHIELDS";
});

$("#shield-toggle").addEventListener("click", () => {
  if (currentClearance < 4) {
    showToast("Tactical clearance level 4 is required to change shields.", true);
    addLog("AUTH", "Shield command denied; clearance level 4 is required.", "red");
    return;
  }
  shieldsLowered = !shieldsLowered;
  updateShields(shieldsLowered ? 0 : 100);
  $("#shield-toggle").textContent = shieldsLowered ? "RAISE SHIELDS" : "LOWER SHIELDS";
  $("#shield-note").textContent = shieldsLowered ? "Warning: defensive screen is offline." : "Defensive screen restored to full capacity.";
  addLog("TACT", shieldsLowered ? "Deflector shields lowered by command." : "Deflector shields raised to full strength.", shieldsLowered ? "red" : "green");
  showToast(shieldsLowered ? "Deflector shields lowered." : "Deflector shields raised to 100%.");
});

$("#recharge-button").addEventListener("click", () => {
  if (currentClearance < 4) {
    showToast("Tactical clearance level 4 is required to recharge shields.", true);
    return;
  }
  if (!shieldsLowered && Number($("#shield-slider").value) === 100) {
    showToast("Shield array is already at maximum capacity.");
    return;
  }
  shieldsLowered = false;
  updateShields(100);
  $("#shield-toggle").textContent = "LOWER SHIELDS";
  $("#shield-note").textContent = "Shield array recharged to full capacity.";
  addLog("TACT", "Shield recharge sequence complete. Strength at 100%.", "blue");
  showToast("Shield array recharged to 100%.");
});

$("#alert-button").addEventListener("click", () => {
  setAlertMode(alertMode === "normal" ? "red" : alertMode === "red" ? "blue" : "normal", "command console");
});

$("#diagnostic-button").addEventListener("click", () => {
  if (currentClearance < 3) {
    showToast("Diagnostic denied. Department-chief clearance level 3 is required.", true);
    addLog("AUTH", "Systems diagnostic denied; clearance level 3 is required.", "red");
    return;
  }
  const button = $("#diagnostic-button");
  button.disabled = true;
  button.innerHTML = '<span class="action-indicator"></span> Diagnosing…';
  showToast("Running primary systems diagnostic…");
  setTimeout(() => {
    button.disabled = false;
    button.innerHTML = '<span class="action-indicator"></span> Run diagnostic';
    addLog("DIAG", "Primary systems diagnostic complete: all systems nominal.", "green");
    showToast("Diagnostic complete. No faults detected.");
  }, 1400);
});

$("#telemetry-button").addEventListener("click", () => {
  showToast("Telemetry lock confirmed: Alpha Quadrant, sector 001.7.");
  addLog("NAV", "Vessel telemetry report requested by command.", "blue");
});

function speechRecognitionType() {
  return window.SpeechRecognition || window.webkitSpeechRecognition;
}

function routeCombadgeSpeech(transcript) {
  if (!combadgeChannel) return;
  if (combadgeChannel.recipient === "Ship computer") {
    answerComputerRequest(transcript);
    return;
  }
  addLog("COMMS", `${combadgeChannel.speaker} → ${combadgeChannel.recipient}: ${transcript}`, "blue");
  updateComputerReply(`Transmission routed from ${combadgeChannel.speaker} to ${combadgeChannel.recipient}: “${transcript}”`, transcript);
}

function processComputerTranscript(transcript) {
  const phrase = transcript.trim();
  if (!phrase) return;
  const wakeWord = phrase.match(/^\s*computer(?:[\s,.:;!?-]+|$)/i);
  if (wakeWord) {
    const request = phrase.slice(wakeWord[0].length).trim();
    clearTimeout(computerAwaitTimer);
    if (request) {
      computerAwaitingCommand = false;
      updateComputerStatus();
      answerComputerRequest(request);
    } else {
      computerAwaitingCommand = true;
      lastComputerHeard = "Wake word detected; waiting for a complete request.";
      if ($("#computer-last-heard")) $("#computer-last-heard").textContent = lastComputerHeard;
      updateComputerStatus();
      computerAwaitTimer = setTimeout(() => {
        computerAwaitingCommand = false;
        updateComputerStatus();
        updateComputerReply("Wake word received, but no complete request followed. Please rephrase when ready.");
      }, 8000);
    }
    return;
  }
  if (computerAwaitingCommand) {
    clearTimeout(computerAwaitTimer);
    computerAwaitingCommand = false;
    updateComputerStatus();
    answerComputerRequest(phrase);
    return;
  }
  if (combadgeChannel) routeCombadgeSpeech(phrase);
}

function createRecognition(mode) {
  const SpeechRecognitionType = speechRecognitionType();
  if (!SpeechRecognitionType || recognition) return false;
  const instance = new SpeechRecognitionType();
  recognition = instance;
  recognitionMode = mode;
  instance.lang = "en-US";
  instance.continuous = mode === "computer";
  instance.interimResults = mode === "computer";
  instance.maxAlternatives = 1;
  instance.onstart = () => {
    if (mode === "computer") updateComputerStatus();
    else {
      $("#voice-button").classList.add("listening");
      $("#voice-button").textContent = "LISTENING";
    }
  };
  instance.onresult = (event) => {
    if (mode === "computer") {
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        if (result.isFinal) processComputerTranscript(result[0].transcript);
      }
    } else {
      const transcript = event.results[event.resultIndex][0].transcript;
      $("#command-input").value = transcript;
      processCommand(transcript);
      $("#command-input").value = "";
    }
  };
  instance.onerror = (event) => {
    if (event.error === "no-speech") return;
    if (mode === "computer" && ["not-allowed", "service-not-allowed", "audio-capture"].includes(event.error)) {
      computerListenEnabled = false;
      updateComputerStatus();
    }
    if (mode === "computer") updateComputerReply(`Voice input unavailable: ${event.error}. Check microphone permission or use the text console.`);
    else showToast(`Voice input error: ${event.error}. Check microphone permission or use the command field.`, true);
  };
  instance.onend = () => {
    if (recognition === instance) {
      recognition = null;
      recognitionMode = null;
    }
    if (mode === "computer") {
      if (computerListenEnabled) {
        clearTimeout(recognitionRestartTimer);
        recognitionRestartTimer = setTimeout(() => createRecognition("computer"), 350);
      } else {
        updateComputerStatus();
      }
    } else {
      $("#voice-button").classList.remove("listening");
      $("#voice-button").textContent = "MIC";
    }
  };
  try {
    instance.start();
    return true;
  } catch (error) {
    if (recognition === instance) {
      recognition = null;
      recognitionMode = null;
    }
    console.error(`Could not start ${mode} speech recognition.`, error);
    if (mode === "computer") {
      computerListenEnabled = false;
      updateComputerStatus();
      updateComputerReply("Wake-word listening could not start. Check microphone permission and try again.");
    } else {
      showToast("Could not start voice input. Check microphone permission.", true);
    }
    return false;
  }
}

function startComputerListening() {
  if (!speechRecognitionType()) {
    showToast("Wake-word listening is not supported by this browser. Use the Computer request field instead.", true);
    updateComputerReply("This browser does not support continuous speech recognition. Typed Computer requests remain available.");
    return false;
  }
  computerListenEnabled = true;
  clearTimeout(recognitionRestartTimer);
  if (recognition) {
    const previous = recognition;
    recognition = null;
    recognitionMode = null;
    previous.stop();
    recognitionRestartTimer = setTimeout(() => createRecognition("computer"), 350);
    updateComputerStatus();
    return true;
  }
  return createRecognition("computer");
}

function stopComputerListening() {
  computerListenEnabled = false;
  computerAwaitingCommand = false;
  clearTimeout(computerAwaitTimer);
  clearTimeout(recognitionRestartTimer);
  if (recognitionMode === "computer" && recognition) {
    const current = recognition;
    recognition = null;
    recognitionMode = null;
    current.stop();
  }
  updateComputerStatus();
}

function toggleComputerListening() {
  if (computerListenEnabled) {
    stopComputerListening();
    showToast("Computer wake-word listening stopped.");
    return;
  }
  if (recognitionMode === "direct" && recognition) {
    const current = recognition;
    recognition = null;
    recognitionMode = null;
    current.stop();
    setTimeout(() => startComputerListening(), 350);
    return;
  }
  if (startComputerListening()) showToast("Listening for “Computer”. Say the wake word before a request.");
}

function toggleCombadgeChannel() {
  if (combadgeChannel) {
    combadgeChannel = null;
    if (combadgeOwnsListener) stopComputerListening();
    combadgeOwnsListener = false;
    updateComputerStatus();
    addLog("COMMS", "Combadge channel closed by operator.", "blue");
    showToast("Combadge channel closed.");
    return;
  }
  const speaker = $("#combadge-speaker").value;
  const recipient = $("#combadge-recipient").value;
  combadgeChannel = { speaker, recipient };
  combadgeOwnsListener = !computerListenEnabled;
  updateComputerStatus();
  addLog("COMMS", `Combadge channel opened: ${speaker} → ${recipient}.`, "blue");
  showToast(`Voice channel open to ${recipient}.`);
  if (combadgeOwnsListener) startComputerListening();
}

$("#module-view").addEventListener("click", (event) => {
  const action = event.target.closest("[data-action]")?.dataset.action;
  if (!action) return;
  if (action === "diagnostic") {
    $("#diagnostic-button").click();
  } else if (action === "course") {
    addLog("NAV", "Course confirmed: Kestrel system, heading 038 mark 4.", "blue");
    showToast("Course confirmed. Navigation plot updated.");
  } else if (action === "scan") {
    performSensorScan();
  } else if (action === "open-archive") {
    switchView("archive");
  } else if (action === "holo") {
    const plot = $("#nav-plot");
    const enabled = plot.classList.toggle("holo-mode");
    event.target.setAttribute("aria-pressed", String(enabled));
    event.target.textContent = enabled ? "DISABLE HOLO-PLOT PREVIEW" : "ENABLE HOLO-PLOT PREVIEW";
    showToast(enabled ? "Holographic chart preview enabled." : "Holographic chart preview disabled.");
  } else if (action === "configure-station") {
    configureStation();
  } else if (action === "reroute-power") {
    reroutePower($("#power-target").value, $("#power-amount").value);
  } else if (action === "computer-listen") {
    toggleComputerListening();
  } else if (action === "combadge") {
    toggleCombadgeChannel();
  } else if (action === "focus-live-reference") {
    $("#live-reference-panel").scrollIntoView({ behavior: "smooth", block: "start" });
    $("#live-reference-query").focus();
  } else if (action === "export-archive") {
    exportArchive();
  } else if (action === "import-archive") {
    $("#archive-import").click();
  } else if (event.target.closest("[data-direction]")) {
    moveNavigationCursor(event.target.closest("[data-direction]").dataset.direction);
  }
});

$("#module-view").addEventListener("click", (event) => {
  const route = event.target.closest("[data-route]")?.dataset.route;
  if (route) dispatchStationCommand(route);
  const recordId = event.target.closest("[data-record-id]")?.dataset.recordId;
  if (recordId) openArchiveRecord(recordId);
  const stapiIndex = event.target.closest("[data-stapi-save]")?.dataset.stapiSave;
  if (stapiIndex !== undefined) saveLiveReference(Number(stapiIndex));
  const direction = event.target.closest("[data-direction]")?.dataset.direction;
  if (direction) moveNavigationCursor(direction);
  const key = event.target.closest("[data-key]")?.dataset.key;
  if (key) handleCoordinateKey(key);
});

$("#module-view").addEventListener("change", (event) => {
  if (event.target.id === "archive-import") {
    importArchiveFile(event.target.files[0]);
    event.target.value = "";
  } else if (event.target.id === "station-target") {
    stationConfigs.activeTarget = event.target.value;
    updateStationSelection();
    persistStationState();
  } else if (event.target.id === "clearance-profile") {
    currentClearance = Number(event.target.value);
    persistStationState();
    updateOperatorDisplay();
    updateStationSelection(true);
    renderArchiveResults($("#archive-query")?.value || "", $("#archive-source")?.value || "all");
    showToast(`Training authorization profile set to level ${currentClearance}.`);
  } else if (event.target.id === "station-profile") {
    updateStationAuthorization();
  }
});

$("#module-view").addEventListener("input", (event) => {
  if (event.target.id === "power-amount") $("#power-amount-label").textContent = `${event.target.value}%`;
});

$("#module-view").addEventListener("submit", (event) => {
  if (event.target.id === "computer-request-form") {
    event.preventDefault();
    const request = $("#computer-request-input").value.trim();
    event.target.reset();
    answerComputerRequest(request);
    return;
  }
  if (event.target.id === "combadge-message-form") {
    event.preventDefault();
    const message = $("#combadge-message").value.trim();
    if (!combadgeChannel) {
      showToast("Open a combadge channel before transmitting.", true);
      return;
    }
    if (!message) return;
    routeCombadgeSpeech(message);
    $("#combadge-message").value = "";
    return;
  }
  if (event.target.id === "archive-search-form") {
    event.preventDefault();
    const query = $("#archive-query").value.trim();
    const source = $("#archive-source").value;
    renderArchiveResults(query, source);
    addLog("DATA", `Archive search executed across ${source === "all" ? "all indexes" : sourceName(source)}.`, "blue");
    showToast("Archive query complete.");
  }
  if (event.target.id === "live-reference-form") {
    event.preventDefault();
    queryLiveReference($("#live-reference-kind").value, $("#live-reference-query").value.trim());
    return;
  }
  if (event.target.id === "archive-note-form") {
    event.preventDefault();
    const title = $("#note-title").value.trim();
    const body = $("#note-body").value.trim();
    if (!title || !body) {
      showToast("A record title and note content are required.", true);
      return;
    }
    const record = {
      id: `NOTE-${Date.now()}`,
      source: "core",
      title,
      date: `${new Date().toLocaleString("en-GB")} · PERSONAL NOTE`,
      clearance: currentClearance,
      summary: body.slice(0, 150),
      body,
      tags: ["personal", "note"]
    };
    const saved = saveArchiveRecord(record);
    renderArchiveResults($("#archive-query").value, $("#archive-source").value);
    event.target.reset();
    addLog("DATA", `Personal record ${record.id} stored in local browser archive.`, "green");
    showToast(saved ? "Personal note stored in this browser." : "Note is available for this session but browser storage failed.", !saved);
  }
});

$("#module-view").addEventListener("submit", (event) => {
  if (event.target.id !== "message-form") return;
  event.preventDefault();
  const recipient = $("#message-to").value.trim();
  const message = $("#message-body").value.trim();
  if (!recipient || !message) {
    showToast("Enter a recipient and message before queuing.", true);
    return;
  }
  addLog("COMMS", `Transmission queued for ${recipient.toUpperCase()}.`, "green");
  event.target.reset();
  $("#message-to").value = "STARFLEET COMMAND";
  showToast("Transmission queued on the secure channel.");
});

$("#clear-log").addEventListener("click", () => {
  logList.replaceChildren();
  showToast("Operations log cleared.");
});

$("#sound-toggle").addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  $("#sound-toggle").setAttribute("aria-pressed", String(soundEnabled));
  $(".sound-label").textContent = soundEnabled ? "SOUND ON" : "SOUND OFF";
  showToast(soundEnabled ? "Interface sound indicator enabled." : "Interface sound indicator disabled.");
});

$("#command-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = $("#command-input");
  processCommand(input.value);
  input.value = "";
});

$("#voice-button").addEventListener("click", () => {
  if (recognitionMode === "direct" && recognition) {
    const current = recognition;
    recognition = null;
    recognitionMode = null;
    current.stop();
    return;
  }
  if (computerListenEnabled) stopComputerListening();
  if (!speechRecognitionType()) {
    showToast("Voice recognition is not available in this browser. Use the command field or touch controls.", true);
    return;
  }
  if (createRecognition("direct")) showToast("Listening for one direct command…");
});

document.addEventListener("keydown", (event) => {
  if ($("#module-view").hidden || !$("#nav-crosshair")) return;
  const directions = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", Enter: "select" };
  const direction = directions[event.key];
  if (direction) {
    event.preventDefault();
    moveNavigationCursor(direction);
  }
});

loadPersistentState();
updateClock();
setInterval(updateClock, 1000);
