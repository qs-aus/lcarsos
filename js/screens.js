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
    defs[id] = def;
  }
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
    const width = stage.clientWidth || d.w;
    const room = Math.max(window.innerHeight - 24, 240);
    // Fit the width; on wide screens also keep the whole console in view.
    let k = width / d.w;
    if (d.h * k > room && width > 700) k = Math.max(room / d.h, 1);
    const x0 = Math.max(0, (width - d.w * k) / 2);
    canvas.style.transform = `translateX(${x0}px) scale(${k})`;
    stage.dataset.scale = k.toFixed(3);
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
    const area = d.bay;
    const code = (n) => String(((n * 7919) % 900000) + 100000);
    const bayHtml = b
      ? `<section class="rs-bay" id="rs-bay-${id}" style="${Object.entries(d.bayColors || {}).map(([k, v]) => `--bay-${k}:${v}`).join(";")}" data-bay="${esc(b.key)}" data-kind="${b.kind}" aria-label="${esc(b.label)}"><header class="rs-bay-bar"><span class="rs-bay-cap"></span><h4>${esc(b.label)}</h4><span class="rs-bay-fill">${code(b.key.length * 131 + b.key.charCodeAt(0))}</span><button type="button" class="rs-bay-close" data-go="${id}/main" aria-label="Close ${esc(b.label)}: return to main console">MAIN</button></header><div class="rs-bay-body"></div></section>`
      : "";
    L.screen(
      `<div class="rs-stage${b ? " rs-has-bay" : ""}" id="rs-${id}" data-ref-screen="${id}" data-bay="${b ? esc(b.key) : ""}"><div class="rs-canvas" style="width:${d.w}px;height:${d.h}px;background:${d.bg || "#000"}"><h3 class="rs-title">${esc(d.title)}</h3><svg class="rs-svg" viewBox="0 0 ${d.w} ${d.h}" width="${d.w}" height="${d.h}" aria-hidden="true">${d.draw(L.state)}</svg>${(d.hits || [])
        .map((h) => {
          const cls = [h.cls, overlaps(h, area) && "rs-under", b && h.go && (h.go === b.key || h.go === guest?.route) && "rs-on"].filter(Boolean).join(" ");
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
    const body0 = stage.querySelector(".rs-bay-body");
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
  L.refScreen = { define, show, defs, hit, get guest() { return guest; }, resolve };
})();
