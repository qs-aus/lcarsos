# LCARS OS visual system

Purpose: an explicitly fictional, operable bridge-computer simulator. Every program follows observe → select → act → confirm → inspect, not a collection of static pictures.

Direction: dense, calm, technical and playful. Considered: modern dark instrument dashboard; cinematic viewscreen; screen-authentic LCARS. Chosen: LCARS, because the artifact is the requested product, not decoration.

## References and extraction

- Supplied Voyager video frames 01–23: asymmetric 154px numbered rail, 38px joined top elbow, 26px control pills, black negative space, orange 36px condensed ship identity, 90px clock. Studied all supplied frames (24 was not present).
- Supplied classic database still: retrieval hierarchy, lilac/gold coded source selectors, wide rounded elbow framing; data is the focus, not containers.
- Supplied molecular and access-terminal stills: rotating ball-and-stick centerpiece; horizontal keyboard rows and separate numeric/directional input.
- Deliberate deviation: clearer section routing, labelled confirmation sequences, readable body text and useful mobile stacking.

## Tokens and composition

Ground #000; orange #ff9966, peach #ffcc99, lilac #cc99cc, blue #9999ff, tan #cc9966, red #cc6666, gold #ffcc66. Black text on control colors. Antonio condensed caps (self-hosted, OFL), Arial for long records, monospace for shell. Scale: 12 / 14 / 18 / 25 / 32 / 48 / 90. Spacing: 6px primitive, 12px controls, 24px sections. Pills radius 30px; elbow outer 32px, inner defined by 20px inset. No shadows on operating panels. Home has a clock monument, diagnostic ship drawing and vertical resource bars; programs get task-specific visual centers. TNG switches gold/blue rail emphasis; Voyager peach/lilac.

Responsive: rail collapses to a labelled menu at 700px; two-column instruments stack; inputs remain full-width. Keyboard focus is white, reduced motion is honored. Simulated telemetry is labelled; browser measurements and remote sources explicitly identify provenance.

## One-screen consoles

Engineering, medical, tactical, navigation, science and astrometrics each run entirely from their reference-matched main console (`js/screens/<id>.js`). The console's default state is the reference image. Each console has a data bay (`bay: [x, y, w, h]` in reference pixels) over its own central data area. A sub-system route (`engineering/power`) or any console control that used to lead to another program opens in that bay, styled with the console's sampled colours (`bayColors`). That includes jumps such as CONN → helm course plot or HOME → bridge overview. The **MAIN** pill closes the bay. Controls on a console never leave it. Typed Computer commands and the left rail still navigate as before. Where the bay would be too small to operate (phones), it docks directly under the console.
