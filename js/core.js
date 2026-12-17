/* Shared state, safe persistence, audio buffers and staged command transactions. */
window.L = (() => {
  const $ = (s, el = document) => el.querySelector(s),
    $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  function read(k, f) {
    try {
      const x = JSON.parse(localStorage.getItem("lcars47." + k));
      return x ?? f;
    } catch {
      return f;
    }
  }
  function save(k, v) {
    try {
      localStorage.setItem("lcars47." + k, JSON.stringify(v));
      return true;
    } catch {
      toast("Browser storage unavailable. Export important records.");
      return false;
    }
  }
  const defaultPower = {
    propulsion: 42,
    shields: 18,
    sensors: 10,
    lifeSupport: 20,
    auxiliary: 10,
  };
  const savedPower = read("power-routes", defaultPower);
  const validPower = (p) =>
    p &&
    Object.keys(p).sort().join() === Object.keys(defaultPower).sort().join() &&
    Object.values(p).every((x) => Number.isInteger(x) && x >= 0) &&
    Object.values(p).reduce((a, b) => a + b, 0) === 100 &&
    p.lifeSupport >= 20;
  let storedArchive = read("archive", []);
  const boundedArray = (x, n) =>
    Array.isArray(x)
      ? x.filter((v) => v && typeof v === "object").slice(0, n)
      : [];
  const safeFiles = (x) =>
    x && typeof x === "object" && !Array.isArray(x)
      ? Object.fromEntries(
          Object.entries(x)
            .filter(
              ([k, v]) =>
                /^\/[a-zA-Z0-9_\-/. ]+$/.test(k) &&
                !k.includes("..") &&
                typeof v === "string" &&
                v.length <= 100000,
            )
            .slice(0, 200),
        )
      : { "/notes/welcome.txt": "Welcome aboard the USS Wayfarer." };
  const stationState = read("stations", {});
  const state = {
    clearance: Math.min(5, Math.max(1, Number(read("clearance", 5)) || 5)),
    theme: read("theme", "voyager") === "tng" ? "tng" : "voyager",
    volume: Math.min(1, Math.max(0, Number(read("volume", 0.4)) || 0)),
    muted: !!read("muted", false),
    alert: "normal",
    power: validPower(savedPower) ? savedPower : { ...defaultPower },
    localRecords: boundedArray(storedArchive, 1000).filter(
      (x) =>
        typeof x.id === "string" &&
        typeof x.title === "string" &&
        typeof x.body === "string" &&
        typeof x.summary === "string" &&
        Array.isArray(x.tags) &&
        Number.isInteger(x.clearance) &&
        x.clearance >= 1 &&
        x.clearance <= 5,
    ),
    stations:
      stationState &&
      typeof stationState === "object" &&
      !Array.isArray(stationState)
        ? stationState
        : {},
    shields: [100, 100, 100, 100, 100, 100],
    coreOnline: true,
    containment: 99.8,
    intermix: 50,
    warp: 6.2,
    heading: 38,
    mark: 4,
    destination: "Kestrel",
    distance: 12.4,
    engaged: false,
    cursor: { x: 50, y: 50 },
    scans: [],
    messages: boundedArray(read("messages", []), 200).filter(
      (x) => typeof x.to === "string" && typeof x.body === "string",
    ),
    files: safeFiles(
      read("files", {
        "/notes/welcome.txt":
          "Welcome aboard the USS Wayfarer.\nType help in Terminal for available commands.",
      }),
    ),
    personal: boundedArray(read("personal", []), 500).filter(
      (x) => typeof x.title === "string" && typeof x.body === "string",
    ),
    logs: [],
    holodeck: null,
    emh: false,
    channel: null,
    speech: false,
    destruct: null,
    damage: {},
    target: null,
    torpedoes: 38,
    phaser: 100,
    chat: [
      {
        who: "COMPUTER",
        text: "Computer online. Awaiting your request. Ship operations and crew are fictional; external sources are identified when used.",
      },
    ],
  };
  const programs = {},
    handlers = {},
    cleanups = [];
  let screenTarget = null;
  let route = { id: "home", sub: "" },
    toastTimer,
    seq = null,
    focused = null;
  const sd = (date = new Date()) =>
    (41000 + (date.getTime() - Date.UTC(1987, 0, 1)) / 31557600).toFixed(1);
  function toast(text) {
    $("#toast").textContent = text;
    $("#toast").classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $("#toast").classList.remove("show"), 3800);
  }
  function log(text, tag = "OPS") {
    const item = {
      time: new Date().toLocaleTimeString("en-GB", { hour12: false }),
      tag,
      text,
    };
    state.logs.unshift(item);
    state.logs = state.logs.slice(0, 100);
    $("#ticker").textContent = `${item.time}  /  ${tag}  /  ${text}`;
    return text;
  }
  function notify(text, tag) {
    log(text, tag);
    toast(text);
    return text;
  }
  function guard(level) {
    if (state.clearance >= level) return true;
    audio.deny();
    notify(`Access denied. Clearance level ${level} required.`, "AUTH");
    return false;
  }
  const audio = {
    ctx: null,
    buffers: {},
    ready: null,
    events: [],
    async init() {
      if (this.ready) return this.ready;
      this.ready = (async () => {
        const A = window.AudioContext || window.webkitAudioContext;
        if (!A) return;
        this.ctx = new A();
        await this.ctx.resume();
        for (const name of ["LCARSLoad", "Terminate"]) {
          try {
            const bytes = Uint8Array.from(atob(LCARS_AUDIO[name]), (c) =>
              c.charCodeAt(0),
            );
            this.buffers[name] = await this.ctx.decodeAudioData(bytes.buffer);
          } catch {
            toast(
              "Audio decoding unavailable; visual confirmations remain active.",
            );
          }
        }
      })();
      return this.ready;
    },
    play(
      name = "LCARSLoad",
      rate = 1,
      duration = 0.065,
      delay = 0,
      offset = 0.02,
    ) {
      this.events.push({ name, rate, duration });
      if (this.events.length > 100) this.events.shift();
      if (state.muted || !this.ctx || !this.buffers[name]) return;
      const s = this.ctx.createBufferSource(),
        g = this.ctx.createGain();
      s.buffer = this.buffers[name];
      s.playbackRate.value = rate;
      const t = this.ctx.currentTime + delay;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(state.volume * 0.55, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.001, t + duration);
      s.connect(g);
      g.connect(this.ctx.destination);
      s.start(
        t,
        Math.min(offset, s.buffer.duration / 3),
        Math.min(duration * rate, s.buffer.duration - offset),
      );
      s.stop(t + duration + 0.02);
    },
    chirp(step = null) {
      this.play(
        "LCARSLoad",
        step === null ? 0.9 + Math.random() * 0.22 : 0.95 + step * 0.19,
        0.055,
      );
    },
    confirm() {
      [1, 1.25, 1.5].forEach((r, i) =>
        this.play("LCARSLoad", r, 0.13, i * 0.055),
      );
    },
    deny() {
      this.play("LCARSLoad", 0.45, 0.23);
    },
    cancel() {
      this.play("Terminate", 0.8, 0.4);
    },
    boot() {
      this.play("LCARSLoad", 1, 0.85, 0, 0);
    },
  };
  function cancelSequence() {
    if (!seq) return;
    seq = null;
    $("#sequence").close();
    audio.cancel();
    notify("Command sequence cancelled. No changes applied.", "AUTH");
  }
  function sequence(title, steps, done, level = 1) {
    if (!guard(level)) return;
    seq = { title, steps, done, level, index: 0, values: [] };
    $("#sequence-title").textContent = title;
    stepView();
    $("#sequence").showModal();
  }
  function stepView() {
    const s = seq.steps[seq.index];
    $("#sequence-count").textContent = `${seq.index + 1} / ${seq.steps.length}`;
    $("#sequence-error").textContent = "";
    $("#sequence-step").innerHTML =
      `<p>${esc(s.label)}</p>${s.options ? `<label for="sequence-value">SELECT</label><select id="sequence-value">${s.options.map((v) => `<option value="${esc(Array.isArray(v) ? v[0] : v)}">${esc(Array.isArray(v) ? v[1] : v)}</option>`).join("")}</select>` : s.input ? `<label for="sequence-value">${esc(s.hint || "AUTHORISATION CODE")}</label><input id="sequence-value" autocomplete="off" value="${esc(s.value || "")}" ${s.type === "number" ? 'type="number"' : ""}>` : ""}${s.note ? `<div class="sequence-codes">${esc(s.note)}</div>` : ""}`;
    $("#sequence-next").textContent =
      seq.index === seq.steps.length - 1
        ? "AUTHORISE / EXECUTE"
        : "CONFIRM / NEXT";
    setTimeout(() => ($("#sequence-value") || $("#sequence-next")).focus(), 20);
  }
  $("#sequence-form").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!seq) return;
    const v = $("#sequence-value")?.value ?? "confirmed",
      s = seq.steps[seq.index];
    try {
      if (s.validate && !s.validate(v, seq.values))
        throw Error(
          s.error || "Incorrect entry. Check the displayed authorisation code.",
        );
      seq.values.push(v);
      audio.chirp(seq.index + 1);
      if (++seq.index < seq.steps.length) {
        stepView();
        return;
      }
      const completed = seq;
      seq = null;
      $("#sequence").close();
      if (!guard(completed.level)) return;
      completed.done(completed.values);
      audio.confirm();
    } catch (err) {
      audio.deny();
      if (seq) $("#sequence-error").textContent = err.message;
      else notify(err.message, "ERROR");
    }
  });
  $("#sequence-cancel").onclick = cancelSequence;
  $("#sequence").addEventListener("cancel", (e) => {
    e.preventDefault();
    cancelSequence();
  });
  function register(id, name, section, tabs, render) {
    programs[id] = { name, section, tabs, render };
  }
  function go(path) {
    const next = "#/" + path;
    if (location.hash === next) render();
    else location.hash = next;
  }
  function on(name, fn) {
    handlers[name] = fn;
  }
  function cleanup(fn) {
    cleanups.push(fn);
  }
  function render() {
    screenTarget = null;
    while (cleanups.length) {
      try {
        cleanups.pop()();
      } catch {}
    }
    let [id, sub] = location.hash.replace(/^#\/?/, "").split("/");
    if (!programs[id]) id = "home";
    const p = programs[id];
    if (!p.tabs.some((x) => x[0] === sub)) sub = p.tabs[0]?.[0] || "";
    route = { id, sub };
    $("#workspace").scrollTop = 0;
    $("#page-title").textContent = p.name;
    $("#section-label").textContent = p.section;
    // One-screen programs: every sub-system opens inside the reference console,
    // so they carry no separate tab strip.
    $("#subnav").innerHTML =
      p.tabs.length > 1 && !L.refScreen?.defs?.[id]
        ? p.tabs
            .map(
              ([k, n]) =>
                `<button data-go="${id}/${k}" aria-current="${sub === k ? "page" : "false"}">${esc(n)}</button>`,
            )
            .join("")
        : "";
    $$("#rail-nav button").forEach((b) =>
      b.setAttribute(
        "aria-current",
        b.dataset.go.split("/")[0] === id ? "page" : "false",
      ),
    );
    $("#screen").innerHTML = "";
    p.render(sub);
    $(".rail").classList.remove("open");
    $(".mobile-menu").setAttribute("aria-expanded", "false");
  }
  function screen(html) {
    (screenTarget || $("#screen")).innerHTML = html;
  }
  // Redirect the next L.screen() calls of this render into a host element
  // (a reference console's sub-system bay). Reset on every render.
  function screenInto(el) {
    screenTarget = el || null;
  }
  const btn = (label, action, cls = "") =>
    `<button type="button" class="${cls}" data-a="${esc(action)}">${label}</button>`;
  const panel = (title, html, tone = "", code = "") =>
    `<section class="panel ${tone}"><div class="panel-title"><h3>${title}</h3><span>${code || "47 / 009"}</span></div>${html}</section>`;
  const row = (a, b) =>
    `<div class="row"><span>${esc(a)}</span><strong>${esc(b)}</strong></div>`;
  const meter = (n) =>
    `<div class="meter"><i style="width:${Math.min(100, Math.max(0, n))}%"></i></div>`;
  const input = (id, label, value = "", type = "text") =>
    `<label for="${id}">${label}</label><input id="${id}" type="${type}" value="${esc(value)}">`;
  const select = (id, label, items, value) =>
    `<label for="${id}">${label}</label><select id="${id}">${items
      .map((x) => {
        const [v, n] = Array.isArray(x) ? x : [x, x];
        return `<option value="${esc(v)}" ${v === value ? "selected" : ""}>${esc(n)}</option>`;
      })
      .join("")}</select>`;
  const field = (id, label, value = "") =>
    `<label for="${id}">${label}</label><textarea id="${id}">${esc(value)}</textarea>`;
  document.addEventListener("input", (e) => {
    if (e.target.id === "volume")
      e.target.setAttribute("aria-valuetext", e.target.value + " percent");
  });
  const val = (id) => $("#" + id)?.value || "";
  function download(name, text, type = "text/plain") {
    const u = URL.createObjectURL(new Blob([text], { type }));
    const a = document.createElement("a");
    a.href = u;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  }
  function records() {
    return [...LCARS_SEED, ...state.localRecords];
  }
  function search(q = "", source = "all") {
    const terms = tokenize(q);
    return records().filter(
      (r) =>
        (source === "all" || r.source === source) &&
        terms.every((t) =>
          tokenize(
            `${r.id} ${r.title} ${r.summary} ${r.body} ${(r.tags || []).join(" ")}`,
          )
            .join(" ")
            .includes(t),
        ),
    );
  }
  function tokenize(q) {
    return (
      String(q)
        .normalize("NFKC")
        .toLowerCase()
        .replace(/[’‘]/g, "'")
        .replace(/'s\b/g, "")
        .match(/[\p{L}\p{N}]+(?:'[\p{L}]+)*/gu) || []
    );
  }
  function addRecord(record) {
    if (state.localRecords.length >= 1000)
      throw Error(
        "Local archive limit: 1,000 records. Export and remove records first.",
      );
    state.localRecords.unshift(record);
    save("archive", state.localRecords);
    return record;
  }
  function note(title, body, source = "core", clearance = state.clearance) {
    return addRecord({
      id: `${source.toUpperCase()}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      source,
      title: String(title).slice(0, 100),
      date: `SD ${sd()} · ${new Date().toISOString()}`,
      clearance,
      summary: body.slice(0, 150),
      body: String(body).slice(0, 100000),
      tags: [source, "local"],
    });
  }
  function setAlert(mode) {
    const level = mode === "red" ? 5 : mode === "blue" ? 2 : 1;
    if (!guard(level)) return false;
    state.alert = mode;
    document.body.dataset.alert = mode;
    $("#condition").innerHTML =
      `CONDITION ${mode === "normal" ? "GREEN" : esc(mode.toUpperCase())} <b>${mode === "red" ? "04" : "00"}</b>`;
    notify(
      `Alert condition ${mode === "normal" ? "green" : mode} established.`,
      "ALERT",
    );
    return true;
  }
  function alertSequence(mode) {
    sequence(
      `${mode.toUpperCase()} ALERT`,
      [
        { label: "Select alert condition", options: [mode.toUpperCase()] },
        {
          label: `Confirm ${mode} alert. All simulated stations will be notified.`,
        },
        {
          label: "Enter command authorisation",
          input: true,
          note: "Training code: ALPHA-47",
          validate: (v) => v.toUpperCase() === "ALPHA-47",
        },
      ],
      () => {
        setAlert(mode);
        render();
      },
      mode === "red" ? 5 : 2,
    );
  }
  function transfer(source, target, amount) {
    if (!guard(3)) return false;
    amount = Number(amount);
    const p = { ...state.power },
      min = {
        auxiliary: 0,
        propulsion: 24,
        sensors: 5,
        shields: 10,
        lifeSupport: 20,
      };
    if (
      !Object.hasOwn(p, target) ||
      target === "auxiliary" ||
      source === target ||
      source === "lifeSupport" ||
      !Number.isInteger(amount) ||
      amount < 1 ||
      amount > 20
    )
      throw Error(
        "Invalid transfer. Amount 1–20; life support is never a donor.",
      );
    let remaining = amount;
    for (const s of source === "auto"
      ? ["auxiliary", "propulsion", "sensors", "shields"]
      : [source]) {
      if (!Object.hasOwn(p, s)) throw Error("Unknown donor.");
      if (s === target) continue;
      let take = Math.min(remaining, Math.max(0, p[s] - min[s]));
      p[s] -= take;
      remaining -= take;
    }
    if (remaining)
      throw Error(
        "Insufficient reserve. Protected operating margins would be breached.",
      );
    p[target] += amount;
    if (!validPower(p)) throw Error("Distribution integrity failed.");
    state.power = p;
    save("power-routes", p);
    notify(
      `${amount}% transferred to ${target}. Total 100%; life support protected.`,
      "PWR",
    );
    return true;
  }
  function powerSequence(target = "shields", amount = 5) {
    sequence(
      "EPS POWER TRANSFER",
      [
        {
          label: "Select donor bus. Life support is protected.",
          options: [
            ["auto", "Automatic reserve-first"],
            ["auxiliary", "Auxiliary reserve"],
            ["propulsion", "Propulsion margin"],
            ["sensors", "Sensor margin"],
            ["shields", "Shield margin"],
          ],
        },
        {
          label: "Select receiving system",
          options: [
            target,
            ...Object.keys(state.power).filter(
              (k) => k !== target && k !== "auxiliary",
            ),
          ],
        },
        {
          label: "Transfer amount: 1–20 percent",
          input: true,
          type: "number",
          value: String(amount),
          validate: (v) => Number.isInteger(+v) && +v >= 1 && +v <= 20,
          error: "Enter an integer from 1 to 20.",
        },
        {
          label:
            "Confirm atomic transfer. Operating margins will be validated.",
        },
      ],
      (v) => {
        try {
          transfer(v[0], v[1], v[2]);
          render();
        } catch (e) {
          audio.deny();
          notify(e.message, "PWR");
        }
      },
      3,
    );
  }
  function scan() {
    if (!guard(2)) return null;
    const n = state.scans.length + 1,
      contacts = 3 + (n % 4),
      body = `Sweep ${n}: ${contacts} contacts resolved. Thermal variance ${(18 + Math.random() * 7).toFixed(1)}%; subspace ${(Math.random() * 0.6).toFixed(2)} sigma. Range 12.4 light-years. ${n % 5 === 0 ? "Variance detected; analysis recommended." : "No actionable anomaly."}`;
    const r = note(`Sector 001.7 sensor sweep ${n}`, body, "scan", 1);
    state.scans.unshift(r);
    notify(body, "SCI");
    if (n % 5 === 0) setAlert("blue");
    return r;
  }
  async function jsonFetch(url, options = {}) {
    const controller = new AbortController(),
      timer = setTimeout(() => controller.abort(), 12000);
    try {
      const r = await fetch(url, { ...options, signal: controller.signal });
      if (!r.ok) throw Error(`Service returned HTTP ${r.status}`);
      return await r.json();
    } finally {
      clearTimeout(timer);
    }
  }
  async function stapi(kind, q) {
    if (!["character", "episode", "series"].includes(kind))
      throw Error("Unsupported record type");
    const data = await jsonFetch(
      `https://stapi.co/api/v1/rest/${kind}/search?pageNumber=0&pageSize=10`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          [kind === "character" ? "name" : "title"]: q,
        }),
      },
    );
    const coll =
      kind === "character"
        ? "characters"
        : kind === "episode"
          ? "episodes"
          : "series";
    const items =
      data[coll] ||
      (Array.isArray(data.data) ? data.data[0] : data.data)?.[coll];
    if (!Array.isArray(items)) throw Error("Unexpected STAPI response");
    return items;
  }
  document.addEventListener("focusin", (e) => {
    if (
      e.target.matches("input,textarea") &&
      !e.target.closest("#keyboard-panel,dialog")
    )
      focused = e.target;
  });
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("button");
    if (!b || b.disabled) return;
    if (!b.closest("#sequence") && b.id !== "initialise") audio.chirp();
    if (b.dataset.go) {
      go(b.dataset.go);
      return;
    }
    const fn = handlers[b.dataset.a];
    if (fn) {
      try {
        await fn(b, e);
      } catch (err) {
        audio.deny();
        notify(err.message || "Operation failed.", "ERROR");
      }
    }
  });
  return {
    $,
    $$,
    esc,
    read,
    save,
    state,
    sd,
    toast,
    log,
    notify,
    guard,
    audio,
    sequence,
    cancelSequence,
    register,
    screenInto,
    go,
    on,
    cleanup,
    render,
    screen,
    btn,
    panel,
    row,
    meter,
    input,
    select,
    field,
    val,
    download,
    records,
    search,
    tokenize,
    addRecord,
    note,
    setAlert,
    alertSequence,
    powerSequence,
    transfer,
    scan,
    jsonFetch,
    stapi,
    programs,
    get route() {
      return route;
    },
    get focused() {
      return focused;
    },
  };
})();
