(() => {
  let color = "#ff9966",
    width = 4,
    tool = "pen",
    undo = [];
  const colors = [
    "#ff9966",
    "#ffcc99",
    "#cc99cc",
    "#9999ff",
    "#cc9966",
    "#cc6666",
    "#ffcc66",
  ];
  L.register(
    "sketchpad",
    "SKETCHPAD",
    "GRAPHIC INPUT / PADD",
    [
      ["canvas", "Drawing canvas"],
      ["saved", "Saved drawing"],
    ],
    (sub) => {
      L.screen(
        L.panel(
          sub === "canvas" ? "Graphic input surface" : "Stored drawing",
          `${sub === "canvas" ? `<div class="swatches">${colors.map((c) => `<button data-a="sketch-color" data-color="${c}" style="background:${c}" aria-label="Draw with ${c}"></button>`).join("")}</div><div class="actions">${L.btn("PEN", "sketch-pen")}${L.btn("ERASER", "sketch-eraser")}${L.btn("UNDO", "sketch-undo")}${L.btn("CLEAR CANVAS", "sketch-clear")}${L.btn("SAVE DRAWING", "sketch-save")}${L.btn("EXPORT PNG", "sketch-export")}</div>${L.input("sketch-width", "Stroke width", width, "range")}` : "<small>One local drawing is stored. Load the drawing canvas to edit it.</small>"}<canvas id="sketch-canvas" class="display" style="height:350px;margin-top:18px;background:#000" aria-label="LCARS drawing canvas"></canvas>`,
          "blue",
        ),
      );
      const canvas = L.$("#sketch-canvas"),
        ctx = canvas.getContext("2d");
      canvas.width = 1200;
      canvas.height = 600;
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, 1200, 600);
      const saved = L.read("sketch", null);
      if (saved) {
        const image = new Image();
        image.onload = () => ctx.drawImage(image, 0, 0, 1200, 600);
        image.src = saved;
      }
      if (sub === "saved") return;
      let drawing = false;
      const pos = (e) => {
        const r = canvas.getBoundingClientRect();
        return [
          ((e.clientX - r.left) * canvas.width) / r.width,
          ((e.clientY - r.top) * canvas.height) / r.height,
        ];
      };
      canvas.onpointerdown = (e) => {
        undo.push(ctx.getImageData(0, 0, 1200, 600));
        if (undo.length > 10) undo.shift();
        drawing = true;
        canvas.setPointerCapture(e.pointerId);
        ctx.beginPath();
        ctx.moveTo(...pos(e));
        ctx.lineWidth = width;
        ctx.strokeStyle = tool === "eraser" ? "#000" : color;
        ctx.lineCap = "round";
      };
      canvas.onpointermove = (e) => {
        if (!drawing) return;
        ctx.lineTo(...pos(e));
        ctx.stroke();
      };
      canvas.onpointerup = canvas.onpointercancel = () => (drawing = false);
      L.$("#sketch-width").oninput = (e) => {
        width = Math.max(1, +e.target.value);
      };
    },
  );
  L.on("sketch-color", (b) => {
    color = b.dataset.color;
    tool = "pen";
    L.notify("Drawing colour selected.");
  });
  L.on("sketch-pen", () => {
    tool = "pen";
    L.notify("Pen tool selected.");
  });
  L.on("sketch-eraser", () => {
    tool = "eraser";
    L.notify("Eraser selected.");
  });
  L.on("sketch-undo", () => {
    const d = undo.pop();
    if (d) L.$("#sketch-canvas").getContext("2d").putImageData(d, 0, 0);
  });
  L.on("sketch-clear", () => {
    const c = L.$("#sketch-canvas"),
      x = c.getContext("2d");
    undo.push(x.getImageData(0, 0, c.width, c.height));
    x.fillStyle = "#000";
    x.fillRect(0, 0, c.width, c.height);
  });
  L.on("sketch-save", () => {
    L.save("sketch", L.$("#sketch-canvas").toDataURL("image/png"));
    L.notify("Drawing saved in this browser.", "PADD");
  });
  L.on("sketch-export", () => {
    const a = document.createElement("a");
    a.download = "lcars-sketch.png";
    a.href = L.$("#sketch-canvas").toDataURL("image/png");
    a.click();
  });
})();
