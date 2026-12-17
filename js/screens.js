/* Reference-matched main consoles.
 * Each program's primary screen is drawn as a fixed-size composition
 * (SVG in the reference image's own pixel space, plus real <button> hit
 * targets at the same coordinates) and scaled to fit the workspace.
 * Screens self-register from js/screens/<id>.js via L.refScreen.define().
 */
(() => {
  const defs = {};
  const esc = (s) => L.esc(String(s));
  // One-screen consoles: a sub-system (own tab route) or any other function a
  // control points at (a "guest" route of another program) opens inside the
  // console's own data bay instead of leaving the screen.
  let guest = null, // {host, route}
    hosting = false,
    mounted = null;
  // True while handling a click that started on the mounted console (or in a
  // confirmation sequence it opened); typed commands and the rail still navigate.
  const fromScreen = () => {
    const ev = window.event;
    return !!(ev && ev.type === "click" && ev.target?.closest?.(".rs-stage,#sequence"));
  };
  const go0 = L.go;
  const progOf = (path) => String(path).replace(/^#?\/?/, "").split("/")[0];
  // Resolve a route to something renderable inside a bay: a reference
  // console's own main screen cannot nest, so use its first sub-system.
  function resolve(path) {
    let [gid, gsub] = String(path).replace(/^#?\/?/, "").split("/");
    const p = L.programs[gid] || L.programs.home;
    if (!L.programs[gid]) gid = "home";
    const tabs = p.tabs || [];
    if (!tabs.some((t) => t[0] === gsub)) gsub = tabs[0]?.[0] || "";
    if (defs[gid] && gsub === "main") gsub = tabs[1]?.[0] || gsub;
    const tab = tabs.find((t) => t[0] === gsub);
    return { gid, gsub, label: p.name + (tab && tabs.length > 1 ? " / " + tab[1] : "") };
  }
  // Leaving for another program (rail, command line) closes a guest bay.
  window.addEventListener("hashchange", () => {
    if (guest && progOf(location.hash) !== guest.host) guest = null;
  });
  function openGuest(host, path) {
    guest = { host, route: path };
    go0(host + "/main");
  }
  // Controls on a mounted console never navigate away: a jump to another
  // program becomes that program's function shown inside this console.
  L.go = (path) => {
    if (mounted && fromScreen() && progOf(path) !== mounted) return openGuest(mounted, path);
    if (mounted && progOf(path) === mounted) guest = null;
    return go0(path);
  };
  function define(id, def) {
    defs[id] = { ...(defs[id] || {}), ...def };
  }
  // Sub-system compositions (js/subs/<id>.js): each sub-system of a console
  // redraws only the console's own data region(s) as a hand-composed LCARS
  // frame in the reference's pixel space. comps[id] = {region:[[x,y,w,h]..],
  // subs:{name:(S,K)=>K-builder}}.
  const comps = {};
  function compose(id, spec) {
    comps[id] = { ...(comps[id] || {}), ...spec, subs: { ...(comps[id]?.subs || {}), ...spec.subs } };
  }
  // Stepper / readout values survive re-renders (keyed by element id).
  const vals = {};
  const f2 = (n) => +(+n).toFixed(2);
  const kit = {
    vals,
    R: (x, y, w, h, fill, rx = 0, extra = "") =>
      `<rect x="${f2(x)}" y="${f2(y)}" width="${f2(Math.max(0, w))}" height="${f2(Math.max(0, h))}"${rx ? ` rx="${rx}"` : ""} fill="${fill}"${extra}/>`,
    // Pill: ends "both" | "l" | "r" | "none" (radius = half height).
    pill(x, y, w, h, fill, ends = "both", extra = "") {
      const r = Math.min(h / 2, w / 2),
        L0 = ends === "both" || ends === "l",
        R0 = ends === "both" || ends === "r";
      const x1 = x + w,
        y1 = y + h;
      return `<path${extra} fill="${fill}" d="M${f2(L0 ? x + r : x)},${f2(y)}H${f2(R0 ? x1 - r : x1)}${R0 ? `A${f2(r)},${f2(r)} 0 0 1 ${f2(x1 - r)},${f2(y1)}` : `V${f2(y1)}`}H${f2(L0 ? x + r : x)}${L0 ? `A${f2(r)},${f2(r)} 0 0 1 ${f2(x + r)},${f2(y)}` : `V${f2(y)}`}Z"/>`;
    },
    // Text: baseline at y; size = font-size in reference px. Antonio caps.
    txt(x, y, s, o = {}) {
      const { size = 7, fill = "#000", anchor = "start", id = "", len = 0, cls = "", op = 1, show = "" } = o;
      return `<text${id ? ` id="${id}"` : ""}${show ? ` data-show="${show}"` : ""}${cls ? ` class="${cls}"` : ""} x="${f2(x)}" y="${f2(y)}" font-size="${size}" fill="${fill}" text-anchor="${anchor}"${len ? ` textLength="${len}" lengthAdjust="spacingAndGlyphs"` : ""}${op < 1 ? ` opacity="${op}"` : ""}>${esc(s)}</text>`;
    },
    // LCARS elbow in a w x h box: a column `col` wide and a bar `bar` high
    // joined at corner c ("tl","tr","bl","br") with outer radius r, inner ri.
    elbow(x, y, w, h, fill, o = {}) {
      const { c = "tl", col = 20, bar = 10, r = Math.min(h, col * 1.4), ri = Math.min(bar, col) * 0.9 } = o;
      // Draw for "tl" then mirror.
      const d = `M0,${h}V${r}A${r},${r} 0 0 1 ${r},0H${w}V${bar}H${col + ri}A${ri},${ri} 0 0 0 ${col},${bar + ri}V${h}Z`;
      const sx = c === "tr" || c === "br" ? -1 : 1,
        sy = c === "bl" || c === "br" ? -1 : 1;
      const tx = sx < 0 ? x + w : x,
        ty = sy < 0 ? y + h : y;
      return `<path fill="${fill}" transform="translate(${f2(tx)},${f2(ty)}) scale(${sx},${sy})" d="${d}"/>`;
    },
    // Segmented bar stack: n segments, `on` lit. dir "up"|"right".
    bars(x, y, w, h, n, on, o = {}) {
      const { fill = "#fff", off = "#333", gap = 1, dir = "up", hot = null, cls = "" } = o;
      const out = [];
      for (let i = 0; i < n; i++) {
        const lit = i < on;
        const c = lit ? (hot && i >= n - hot.n ? hot.fill : fill) : off;
        if (dir === "up") {
          const sh = (h - gap * (n - 1)) / n;
          out.push(kit.R(x, y + h - (i + 1) * sh - i * gap, w, sh, c, 0, cls ? ` class="${cls}" data-i="${i}"` : ""));
        } else {
          const sw = (w - gap * (n - 1)) / n;
          out.push(kit.R(x + i * (sw + gap), y, sw, h, c, 0, cls ? ` class="${cls}" data-i="${i}"` : ""));
        }
      }
      return out.join("");
    },
    // Number grid: rows of strings at column x positions (end-anchored).
    grid(xs, y0, lh, rows, o = {}) {
      const { size = 5, fills = ["#fff"], anchor = "end", idp = "" } = o;
      return rows
        .map((row, r) =>
          row
            .map((n, c) =>
              kit.txt(xs[c], y0 + r * lh, n, {
                size,
                anchor,
                fill: typeof fills === "function" ? fills(r, c) : fills[r % fills.length],
                id: idp ? `${idp}${r}-${c}` : "",
              }),
            )
            .join(""),
        )
        .join("");
    },
    // Deterministic pseudo-random digits for decorative number fields.
    digits(seed, len) {
      let x = seed * 9301 + 49297,
        s = "";
      for (let i = 0; i < len; i++) {
        x = (x * 9301 + 49297) % 233280;
        s += String(Math.floor((x / 233280) * 10));
      }
      return s;
    },
  };
  // A composition builder: SVG markup, hit targets, text outputs and hidden
  // inputs (the programs' handlers read them through L.val(id)).
  function builder(id) {
    const svg = [],
      hits = [],
      html = [],
      inputs = {},
      mounts = [];
    const b = {
      ...kit,
      id,
      svg(...s) {
        svg.push(...s);
        return b;
      },
      hit(h) {
        hits.push(h);
        return b;
      },
      // A pill/block that operates something: drawn shape + label + hit.
      button(x, y, w, h, label, fill, act, o = {}) {
        const { ends = "both", size = Math.min(h * 0.62, 8), ink = "#000", anchor = "end", title = label, data, cls, on } = o;
        svg.push(ends === "rect" ? kit.R(x, y, w, h, fill) : kit.pill(x, y, w, h, fill, ends));
        const r = ends === "rect" ? 0 : h / 2;
        const pad = anchor === "end" ? (ends === "both" || ends === "r" ? r * 0.9 : 2.5) : anchor === "start" ? (ends === "both" || ends === "l" ? r * 0.9 : 2.5) : 0;
        const tx = anchor === "end" ? x + w - pad : anchor === "start" ? x + pad : x + w / 2;
        if (label) svg.push(kit.txt(tx, y + h / 2 + size * 0.36, label, { size, fill: ink, anchor }));
        const t = typeof act === "string" && act.includes("/") ? { go: act } : act ? { a: act } : {};
        hits.push({ x, y, w, h, r: ends === "rect" ? 0 : Math.min(r, 12), label: title, ...t, data, cls: [cls, on && "rs-on"].filter(Boolean).join(" ") });
        return b;
      },
      // The way back to the default console (closes the sub-system).
      main(x, y, w, h, fill, o = {}) {
        return b.button(x, y, w, h, o.label || "MAIN", fill, null, { ...o, cls: "rs-bay-close", data: undefined, title: "MAIN: return to the default console" }).hit2main();
      },
      hit2main() {
        const h = hits[hits.length - 1];
        h.go = id + "/main";
        return b;
      },
      // Stored value for a stepper / hidden input.
      val(key, d) {
        if (!(key in vals)) vals[key] = d;
        return vals[key];
      },
      input(key, d) {
        inputs[key] = b.val(key, d);
        return inputs[key];
      },
      // Stepper: value readout (svg text #rsv-key) with step pills either side
      // of it handled by the shared rs-step action. o.opts (list) or o.min/max/step.
      // Stepper (styled LCARS pill stepper, never a raw form control):
      // [<][ readout ][>] — readout text carries data-show=key and the step
      // pills run the shared rs-step action. o.opts (list, o.labels) or o.min/max/step.
      stepper(key, d, x, y, w, h, o = {}) {
        const v = b.input(key, d);
        const data = o.opts ? { for: key, opts: o.opts.join("|") } : { for: key, min: o.min, max: o.max, step: o.step || 1 };
        if (o.labels) data.labels = o.labels.join("|");
        if (o.rerender) data.rerender = 1;
        const show = String(o.opts && o.labels ? (o.labels[o.opts.indexOf(String(v))] ?? v) : v).toUpperCase();
        const { cap = "#9acefe", well = "#000", ink = "#fff", size = h * 0.72, pw = Math.max(h * 1.25, 9), name = key, anchor = "end" } = o;
        const [l, r] = o.opts ? ["\u25C2", "\u25B8"] : ["\u2212", "+"];
        b.button(x, y, pw, h, l, cap, "rs-step", { ends: "l", anchor: "middle", size: h * 0.7, title: `${name}: previous`, data: { ...data, dir: -1 } });
        svg.push(kit.R(x + pw + 1, y, w - 2 * pw - 2, h, well));
        svg.push(kit.txt(anchor === "end" ? x + w - pw - 3 : x + pw + 3, y + h / 2 + size * 0.36, show, { size, fill: ink, anchor, show: key }));
        b.button(x + w - pw, y, pw, h, r, cap, "rs-step", { ends: "r", anchor: "middle", size: h * 0.7, title: `${name}: next`, data: { ...data, dir: 1 } });
        return b;
      },
      // Positioned text output (HTML, reference px) that handlers write to.
      out(key, x, y, w, h, text, o = {}) {
        const { size = 6, fill = "#fff", lh = 1.25, cls = "" } = o;
        html.push(`<div class="rs-out${cls ? " " + cls : ""}" id="${esc(key)}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;font-size:${size}px;line-height:${lh};color:${fill}">${esc(text)}</div>`);
        return b;
      },
      html(s) {
        html.push(s);
        return b;
      },
      mount(fn) {
        mounts.push(fn);
        return b;
      },
      _: { svg, hits, html, inputs, mounts },
    };
    return b;
  }
  // Shared stepper action: cycles an option list or steps a number range,
  // updates the hidden input and its readout in place.
  L.on("rs-step", (btn) => {
    const k = btn.dataset.for,
      dir = +btn.dataset.dir || 1;
    let v = vals[k];
    if (btn.dataset.opts) {
      const opts = btn.dataset.opts.split("|");
      v = opts[(opts.indexOf(String(v)) + dir + opts.length) % opts.length];
    } else {
      const step = +btn.dataset.step || 1,
        min = +btn.dataset.min,
        max = +btn.dataset.max;
      v = Math.min(max, Math.max(min, f2((+v || 0) + dir * step)));
    }
    vals[k] = v;
    const inp = document.getElementById(k);
    if (inp) inp.value = v;
    if (btn.dataset.rerender) return L.render();
    const show = btn.dataset.labels && btn.dataset.opts ? btn.dataset.labels.split("|")[btn.dataset.opts.split("|").indexOf(String(v))] : v;
    document.querySelectorAll(`[data-show="${k}"]`).forEach((el) => (el.textContent = String(show).toUpperCase()));
    document.dispatchEvent(new CustomEvent("rs-change", { detail: { key: k, value: v } }));
  });
  // Hit target: {x,y,w,h,r,label, a|go, data:{key:value}, cls}
  function hit(h) {
    const target = h.go
      ? `data-go="${esc(h.go)}"`
      : h.a
        ? `data-a="${esc(h.a)}"`
        : "";
    const data = Object.entries(h.data || {})
      .map(([k, v]) => ` data-${k}="${esc(v)}"`)
      .join("");
    const on = /\brs-on\b/.test(h.cls || "") ? ' aria-current="true"' : "";
    return `<button type="button" class="rs-hit${h.cls ? " " + h.cls : ""}" ${target}${data}${on} aria-label="${esc(h.label)}" title="${esc(h.label)}" style="left:${h.x}px;top:${h.y}px;width:${h.w}px;height:${h.h}px;border-radius:${h.r || 0}px"></button>`;
  }
  function fit(stage, d) {
    const canvas = stage.firstElementChild;
    const bayEl = stage.querySelector(".rs-bay");
    const wrap = stage.querySelector(".rs-compwrap");
    const width = stage.clientWidth || d.w;
    const room = Math.max(window.innerHeight - 24, 240);
    // Fit the width; on wide screens also keep the whole console in view.
    let k = width / d.w;
    if (d.h * k > room && width > 700) k = Math.max(room / d.h, 1);
    const x0 = Math.max(0, (width - d.w * k) / 2);
    canvas.style.transform = `translateX(${x0}px) scale(${k})`;
    stage.dataset.scale = k.toFixed(3);
    if (wrap) {
      // Composition: drawn over the console's own data region at the same
      // scale; on phones it also docks, enlarged, directly under the console.
      const comp = wrap.firstElementChild;
      const [bx, by, bw, bh] = JSON.parse(wrap.dataset.box);
      const docked = k < 0.8;
      stage.classList.toggle("rs-overlaid", !docked);
      wrap.classList.toggle("docked", docked);
      if (docked) {
        const k2 = Math.min(width / bw, 2.4);
        Object.assign(wrap.style, { height: `${Math.ceil(bh * k2)}px`, marginTop: `${Math.ceil(d.h * k) + 6}px` });
        comp.style.transform = `translate(${(width - bw * k2) / 2 - bx * k2}px, ${-by * k2}px) scale(${k2})`;
        stage.style.height = "";
      } else {
        Object.assign(wrap.style, { height: "", marginTop: "" });
        comp.style.transform = canvas.style.transform;
        stage.style.height = `${Math.ceil(d.h * k)}px`;
      }
      return;
    }
    const a = d.bay;
    // The bay sits on the console's own data area when that area is big
    // enough to operate; on narrow screens it docks directly under it.
    const inside = bayEl && a && a[2] * k >= 330 && a[3] * k >= 190;
    stage.classList.toggle("rs-overlaid", !!inside);
    if (bayEl) {
      bayEl.classList.toggle("docked", !inside);
      Object.assign(
        bayEl.style,
        inside
          ? { left: `${x0 + a[0] * k}px`, top: `${a[1] * k}px`, width: `${a[2] * k}px`, height: `${a[3] * k}px`, marginTop: "" }
          : { left: "", top: "", width: "", height: "", marginTop: `${Math.ceil(d.h * k) + 6}px` },
      );
    }
    stage.style.height = bayEl && !inside ? "" : `${Math.ceil(d.h * k)}px`;
  }
  const overlaps = (h, a) =>
    a && h.x < a[0] + a[2] && h.x + h.w > a[0] && h.y < a[1] + a[3] && h.y + h.h > a[1];
  const bbox = (rs) => {
    const x = Math.min(...rs.map((r) => r[0])),
      y = Math.min(...rs.map((r) => r[1]));
    return [x, y, Math.max(...rs.map((r) => r[0] + r[2])) - x, Math.max(...rs.map((r) => r[1] + r[3])) - y];
  };
  // Build a sub-system composition: returns markup and its region rects.
  function composition(id, d, sub, b) {
    const spec = comps[id];
    const fn = spec?.subs?.[sub];
    if (!fn) return null;
    const B = builder(id);
    fn(L.state, B);
    const region = B.region || spec.region || [d.bay];
    // Optional exact outline (path d) for regions with rounded inner corners.
    const shape = B.path || spec.path;
    const fillShape = (fill) => (shape ? `<path d="${shape}" fill="${fill}"/>` : region.map((r) => kit.R(...r, fill)).join(""));
    const { svg, hits, html, inputs, mounts } = B._;
    const box = bbox(region);
    const markup = `<div class="rs-compwrap" data-box="${JSON.stringify(box)}"><section class="rs-comp" id="rs-bay-${id}" data-bay="${esc(b.key)}" data-kind="sub" aria-label="${esc(b.label)}" style="width:${d.w}px;height:${d.h}px"><svg class="rs-svg" viewBox="0 0 ${d.w} ${d.h}" width="${d.w}" height="${d.h}" aria-hidden="true"><style>#rs-bay-${id} text{text-rendering:geometricPrecision;font-kerning:none;font-variant-ligatures:none}</style><defs><clipPath id="rs-clip-${id}">${fillShape("#000")}</clipPath></defs><g class="rs-mask">${fillShape(d.bg || "#000")}</g><g clip-path="url(#rs-clip-${id})">${svg.join("")}</g></svg><div class="rs-comp-body">${hits.map((h) => hit(h)).join("")}${html.join("")}${Object.entries(inputs)
      .map(([k, v]) => `<input type="hidden" id="${esc(k)}" value="${esc(v)}">`)
      .join("")}</div></section></div>`;
    return { markup, region, mounts };
  }
  function bay(id, d, sub) {
    if (guest && guest.host !== id) guest = null;
    if (sub && sub !== "main") guest = null;
    if (!guest && (!sub || sub === "main")) return null;
    if (guest) {
      const r = resolve(guest.route);
      return { kind: "guest", key: r.gid + "/" + r.gsub, label: r.label, r };
    }
    const tab = (L.programs[id]?.tabs || []).find((t) => t[0] === sub);
    return { kind: "sub", key: id + "/" + sub, label: tab ? tab[1] : sub };
  }
  function show(id, sub = "main") {
    const d = defs[id];
    if (!d || hosting) return false;
    const b = bay(id, d, sub);
    const comp = b && b.kind === "sub" ? composition(id, d, sub, b) : null;
    const areas = comp ? comp.region : [d.bay];
    const code = (n) => String(((n * 7919) % 900000) + 100000);
    const bayHtml = comp
      ? comp.markup
      : b
      ? `<section class="rs-bay" id="rs-bay-${id}" style="${Object.entries(d.bayColors || {}).map(([k, v]) => `--bay-${k}:${v}`).join(";")}" data-bay="${esc(b.key)}" data-kind="${b.kind}" aria-label="${esc(b.label)}"><header class="rs-bay-bar"><span class="rs-bay-cap"></span><h4>${esc(b.label)}</h4><span class="rs-bay-fill">${code(b.key.length * 131 + b.key.charCodeAt(0))}</span><button type="button" class="rs-bay-close" data-go="${id}/main" aria-label="Close ${esc(b.label)}: return to main console">MAIN</button></header><div class="rs-bay-body"></div></section>`
      : "";
    L.screen(
      `<div class="rs-stage${b ? " rs-has-bay" : ""}" id="rs-${id}" data-ref-screen="${id}" data-bay="${b ? esc(b.key) : ""}"><div class="rs-canvas" style="width:${d.w}px;height:${d.h}px;background:${d.bg || "#000"}"><h3 class="rs-title">${esc(d.title)}</h3><svg class="rs-svg" viewBox="0 0 ${d.w} ${d.h}" width="${d.w}" height="${d.h}" aria-hidden="true">${d.draw(L.state)}</svg>${(d.hits || [])
        .map((h) => {
          const cls = [h.cls, areas.some((a) => overlaps(h, a)) && "rs-under", b && h.go && (h.go === b.key || h.go === guest?.route) && "rs-on"].filter(Boolean).join(" ");
          return hit({ ...h, cls });
        })
        .join("")}</div>${bayHtml}</div>`,
    );
    const stage = L.$("#rs-" + id);
    mounted = id;
    L.cleanup(() => {
      if (mounted === id) mounted = null;
    });
    // Flag clicks that start on this console so L.go() keeps them inside it.
    stage.addEventListener(
      "click",
      (e) => {
        const t = e.target.closest("button");
        if (!t) return;
        const target = t.dataset.go;
        if (!target) return;
        e.stopPropagation();
        L.audio?.chirp?.();
        L.go(target);
      },
      true,
    );
    const body = document.body;
    const vars = Object.entries(d.palette || {});
    vars.forEach(([k, v]) => body.style.setProperty(k, v));
    body.dataset.refScreen = id;
    const resize = () => fit(stage, d);
    resize();
    const ro = window.ResizeObserver ? new ResizeObserver(resize) : null;
    ro?.observe(stage);
    window.addEventListener("resize", resize);
    L.cleanup(() => {
      ro?.disconnect();
      window.removeEventListener("resize", resize);
      vars.forEach(([k]) => body.style.removeProperty(k));
      delete body.dataset.refScreen;
    });
    const timers = [];
    const api = {
      stage,
      $: (sel) => stage.querySelector(sel),
      $$: (sel) => [...stage.querySelectorAll(sel)],
      every(ms, fn) {
        timers.push(setInterval(fn, ms));
      },
      frame(fn) {
        let on = true;
        const loop = (t) => {
          if (!on) return;
          fn(t);
          requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
        timers.push(() => (on = false));
      },
    };
    L.cleanup(() =>
      timers.forEach((t) => (typeof t === "function" ? t() : clearInterval(t))),
    );
    const extra = d.mount?.(api, L.state);
    if (typeof extra === "function") L.cleanup(extra);
    if (comp) {
      // The program's old sub-system markup goes to a detached sink: the
      // composition is the sub-system's whole interface.
      L.screenInto(document.createElement("div"));
      comp.mounts.forEach((fn) => {
        const x = fn(api, L.state);
        if (typeof x === "function") L.cleanup(x);
      });
    }
    const body0 = comp ? null : stage.querySelector(".rs-bay-body");
    if (body0) {
      L.screenInto(body0);
      if (b.kind === "guest") {
        hosting = true;
        try {
          L.programs[b.r.gid].render(b.r.gsub);
        } finally {
          hosting = false;
        }
        L.screenInto(null);
      }
      resize();
    }
    return true;
  }
  L.refScreen = { define, show, defs, hit, compose, comps, kit, builder, get guest() { return guest; }, resolve };
})();
