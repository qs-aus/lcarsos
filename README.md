# LCARS Operations Console

A standalone, browser-based LCARS-inspired starship operations simulator. This is an original interface prototype, not a general-purpose computer operating system or a reproduction of proprietary LCARS47 software.

## Run

Open `index.html` directly in a modern browser, or serve this directory:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Included simulator features

- Overview with live clock, telemetry, system status, and operations log.
- Systems, navigation, science, communications, data archive, and station-control screens.
- Shield strength slider, raise/lower control, and recharge action.
- Searchable computer-core notes, crew manifest, encyclopedia, cached external-reference snapshot, and persisted scan records. Data is saved in browser `localStorage`.
- Built-in personnel, protected medical/vitals, ship-systems, engineering, mission-log, facilities, and technical-reference indexes with clearance-filtered retrieval.
- Command routing to simulated bridge stations, PADDs, tricorders, and desk terminals; console profiles are gated by a clearly labeled simulated clearance level.
- Sensor sweeps generate detailed local analysis records. Red and blue alert modes recolor the interface and can be activated from the alert control or command line.
- Engineering power transfers with donor reserves, minimum operating margins, and protected life support.
- Request-driven Computer console with opt-in “Computer” wake-word listening, complete-utterance boundaries, optional spoken responses, and explicit combadge voice/data channels.
- Natural-language command input, optional browser speech recognition (requires browser support and microphone permission), keyboard arrows, touch directional pad, and an on-screen coordinate keypad.
- Holographic chart preview, system diagnostics, course confirmation, and a local simulated message queue.
- Responsive layout for desktop and mobile, with no external runtime dependencies.

The Archive has a real, read-only integration with the public STAPI REST API for character, episode, and series searches. It sends HTTPS form-encoded requests directly to `stapi.co`; results are not saved unless you explicitly add them to the local archive. Other external snapshots and ship endpoints remain simulated: this app does not connect to real ship systems or Starfleet services. Clearance profiles are training controls, not security authentication.

## Example commands

- `open science`
- `run diagnostics`
- `scan sector`
- `search crew manifest for Venn`
- `Computer, what are Sera's vital signs?` (requires sufficient simulated medical clearance)
- `Computer, reroute 5 percent power to shields`
- `route status to helm`
- `raise red alert`, `blue alert`, or `clear alert`
