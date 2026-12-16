/* Reference-matched main consoles.
 * Each program's primary screen is drawn as a fixed-size composition
 * (SVG in the reference image's own pixel space, plus real <button> hit
 * targets at the same coordinates) and scaled to fit the workspace.
 * Screens self-register from js/screens/<id>.js via L.refScreen.define().
 */
(() => {
  const defs = {};
  const esc = (s) => L.esc(String(s));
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
    return `<button type="button" class="rs-hit${h.cls ? " " + h.cls : ""}" ${target}${data} aria-label="${esc(h.label)}" title="${esc(h.label)}" style="left:${h.x}px;top:${h.y}px;width:${h.w}px;height:${h.h}px;border-radius:${h.r || 0}px"></button>`;
  }
  function fit(stage, d) {
    const canvas = stage.firstElementChild;
    const width = stage.clientWidth || d.w;
    const room = Math.max(window.innerHeight - 24, 240);
    // Fit the width; on wide screens also keep the whole console in view.
    let k = width / d.w;
    if (d.h * k > room && width > 700) k = Math.max(room / d.h, 1);
    stage.style.height = `${Math.ceil(d.h * k)}px`;
    canvas.style.transform = `translateX(${Math.max(0, (width - d.w * k) / 2)}px) scale(${k})`;
    stage.dataset.scale = k.toFixed(3);
  }
  function show(id) {
    const d = defs[id];
    if (!d) return false;
    L.screen(
      `<div class="rs-stage" id="rs-${id}" data-ref-screen="${id}"><div class="rs-canvas" style="width:${d.w}px;height:${d.h}px;background:${d.bg || "#000"}"><h3 class="rs-title">${esc(d.title)}</h3><svg class="rs-svg" viewBox="0 0 ${d.w} ${d.h}" width="${d.w}" height="${d.h}" aria-hidden="true">${d.draw(L.state)}</svg>${(d.hits || []).map(hit).join("")}</div></div>`,
    );
    const stage = L.$("#rs-" + id);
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
    return true;
  }
  L.refScreen = { define, show, defs, hit };
})();
