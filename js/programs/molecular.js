(() => {
  const { panel, row, btn, select } = L;
  let compound = "water",
    model;
  const compounds = {
    water: {
      name: "WATER",
      formula: "H₂O",
      mass: "18.015",
      atoms: "3",
      angle: "104.5°",
      composition: "Hydrogen 11.19% / Oxygen 88.81%",
    },
    methane: {
      name: "METHANE",
      formula: "CH₄",
      mass: "16.043",
      atoms: "5",
      angle: "109.5°",
      composition: "Carbon 74.87% / Hydrogen 25.13%",
    },
    "carbon-dioxide": {
      name: "CARBON DIOXIDE",
      formula: "CO₂",
      mass: "44.009",
      atoms: "3",
      angle: "180°",
      composition: "Carbon 27.29% / Oxygen 72.71%",
    },
    benzene: {
      name: "BENZENE",
      formula: "C₆H₆",
      mass: "78.114",
      atoms: "12",
      angle: "120°",
      composition: "Carbon 92.26% / Hydrogen 7.74%",
    },
  };
  L.register(
    "molecular",
    "MOLECULAR ANALYSIS",
    "MATERIAL SCIENCES / LAB 02",
    [
      ["model", "Molecular model"],
      ["composition", "Composition"],
      ["analysis", "Spectroscopic analysis"],
    ],
    (sub) => {
      const c = compounds[compound];
      if (sub === "model")
        L.screen(
          `<div class="grid">${panel("Molecular structure / " + c.formula, `<canvas class="display" id="molecule" aria-label="Rotating ${c.name} ball and stick model"></canvas><div class="actions">${btn("PAUSE / ROTATE", "molecule-rotate")}${btn("SCAN MOLECULE", "molecule-scan")}</div>`, "blue", "77 / SCAN")}${panel(
            "Compound identification",
            `${select(
              "compound",
              "Compound library",
              Object.entries(compounds).map(([k, v]) => [k, v.name]),
              compound,
            )}<div class="actions">${btn("LOAD COMPOUND", "molecule-select")}</div>${row("FORMULA", c.formula)}${row("MOLECULAR MASS", c.mass + " U")}${row("ATOM COUNT", c.atoms)}${row("BOND ANGLE", c.angle)}${L.meter(99)}<small>Schematic models, not a chemistry calculation engine.</small>`,
          )}</div>`,
        );
      else if (sub === "composition")
        L.screen(
          `<div class="grid">${panel(c.name + " / composition", `${row("FORMULA", c.formula)}${row("MASS", c.mass + " G/MOL")}${row("COMPOSITION", c.composition)}${row("STRUCTURE", compound === "benzene" ? "AROMATIC RING" : compound === "water" ? "BENT" : compound === "methane" ? "TETRAHEDRAL" : "LINEAR")}${L.numberGrid()}`, "blue")}${panel(
            "Material library",
            `${select(
              "compound",
              "Compound",
              Object.entries(compounds).map(([k, v]) => [k, v.name]),
              compound,
            )}<div class="actions">${btn("LOAD COMPOUND", "molecule-select")}${btn("SAVE ANALYSIS", "molecule-scan")}</div>`,
          )}</div>`,
        );
      else
        L.screen(
          L.panel(
            "Spectroscopic analysis / " + c.name,
            `<canvas class="display" id="molecular-spectrum" aria-label="Illustrative spectroscopic chart"></canvas><div class="actions">${btn("RUN SPECTROSCOPY", "molecule-spectrum")}</div><p id="molecule-output">Awaiting scan. Spectrum is simulated, not measured.</p>`,
            "blue",
          ),
        );
      if (L.$("#molecule"))
        model = L.canvas("molecule", "molecule", { compound });
      if (L.$("#molecular-spectrum")) L.canvas("molecular-spectrum", "chart");
    },
  );
  L.on("molecule-select", () => {
    compound = L.val("compound");
    L.render();
  });
  L.on("molecule-rotate", () => model?.toggle());
  L.on("molecule-scan", () => {
    if (!L.guard(2)) return;
    const c = compounds[compound];
    L.note(
      "Molecular analysis / " + c.name,
      `${c.formula}; mass ${c.mass} u; ${c.composition}; bond angle ${c.angle}. Schematic training analysis.`,
      "scan",
      2,
    );
    L.notify("Molecular analysis saved to sensor archive.", "SCI");
  });
  L.on("molecule-spectrum", () => {
    if (!L.guard(2)) return;
    L.$("#molecule-output").textContent =
      `${compounds[compound].name} signature matched at 99.8% confidence. Illustrative infrared absorption analysis complete.`;
    L.audio.confirm();
  });
})();
