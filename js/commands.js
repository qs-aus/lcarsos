(() => {
  const { state: S, notify, guard, tokenize, search } = L;
  const stops = new Set(
    "what are is show me report read computer the vital signs medical status health of for please crew member members search manifest roster list who tell about find look up information on a an".split(
      " ",
    ),
  );
  L.subject = (text) =>
    tokenize(text)
      .filter((t) => !stops.has(t))
      .join(" ");
  L.reply = (text) => {
    S.lastResponse = text;
    S.chat.push({ who: "COMPUTER", text });
    if (S.chat.length > 80) S.chat.splice(0, 2);
    L.log(text, "COMP");
    L.toast(text);
    const out = L.$("#computer-response");
    if (out) out.textContent = text;
    if (S.speech && "speechSynthesis" in window) {
      speechSynthesis.cancel();
      speechSynthesis.speak(new SpeechSynthesisUtterance(text));
    }
    return text;
  };
  L.command = async (raw) => {
    let text = raw
      .trim()
      .replace(/^computer(?:[\s,.:;!?-]+|$)/i, "")
      .trim();
    if (!text) return L.reply("Please state a complete request.");
    const n = tokenize(text).join(" ");
    S.chat.push({ who: "OPERATOR", text });
    L.log(text, "CMD");
    if (/^(help|what can you do|available commands)/.test(n))
      return L.reply(
        "Try open science; scan sector; run diagnostics; search crew manifest for Venn; Computer, what are Sera’s vital signs?; reroute 5 percent power to shields; route status to helm; raise red alert; blue alert; clear alert. Multi-step actions require confirmation.",
      );
    if (/^(open|show|go to|switch to|navigate to)\b/.test(n)) {
      const name = n
        .replace(/^(open|show|go to|switch to|navigate to)\s+(the\s+)?/, "")
        .replace(/\s+(console|screen|station)$/, "");
      const aliases = {
        overview: "home",
        status: "home",
        systems: "engineering",
        "system control": "engineering",
        science: "science",
        archive: "database",
        archives: "database",
        data: "database",
        stations: "stations",
        terminals: "terminal",
        helm: "navigation",
        comms: "communications",
        "ship computer": "computer",
        "crew manifest": "crew",
        "molecular analysis": "molecular",
        "long range scan": "long-range-scan",
        "personal log": "personal-log",
        "system monitor": "system-monitor",
        "access terminal": "access-terminal",
      };
      const id =
        aliases[name] ||
        Object.keys(L.programs).find(
          (k) =>
            k === name.replace(/ /g, "-") ||
            L.programs[k].name.toLowerCase() === name,
        );
      if (id && L.programs[id]) {
        L.go(id);
        return L.reply(`${L.programs[id].name} selected.`);
      }
    }
    if (/my clearance|who am i|operator profile/.test(n))
      return L.reply(
        `Active simulated training clearance: level ${S.clearance}. Not real authentication.`,
      );
    if (/reroute|transfer.*power|power.*transfer/.test(n)) {
      const target = /to (?:the )?(shields?)/.test(n)
        ? "shields"
        : /to (?:the )?sensors?/.test(n)
          ? "sensors"
          : /to (?:the )?life support/.test(n)
            ? "lifeSupport"
            : /to (?:the )?(warp|propulsion)/.test(n)
              ? "propulsion"
              : null;
      if (!target)
        return L.reply(
          "Specify a receiving subsystem: shields, propulsion, sensors or life support.",
        );
      if (!guard(3))
        return L.reply("Power transfer denied. Clearance 3 required.");
      const amt = +(
        n.match(/(\d+)\s*(?:percent|by)/)?.[1] ||
        n.match(/by (\d+)/)?.[1] ||
        5
      );
      L.powerSequence(target, amt);
      return L.reply(
        "Power transfer staged. Confirm source, destination, amount and final authorisation.",
      );
    }
    if (/red alert/.test(n)) {
      L.alertSequence("red");
      return L.reply(
        S.clearance >= 5
          ? "Red alert staged. Complete the command authorisation sequence."
          : "Red alert denied. Clearance level 5 required.",
      );
    }
    if (/blue alert/.test(n)) {
      L.alertSequence("blue");
      return L.reply(
        S.clearance >= 2
          ? "Blue alert staged. Complete the command authorisation sequence."
          : "Blue alert denied. Clearance level 2 required.",
      );
    }
    if (/(clear|cancel|stand down).*alert/.test(n)) {
      L.setAlert("normal");
      return L.reply("Alert condition cleared.");
    }
    if (/^(raise|deploy|restore|lower|drop|recharge).*shields/.test(n)) {
      if (!guard(4))
        return L.reply("Shield control denied. Clearance 4 required.");
      S.shields.fill(/lower|drop/.test(n) ? 0 : 100);
      return L.reply(
        `Shield array ${S.shields[0] ? "raised to full strength" : "lowered"}.`,
      );
    }
    const route = n.match(/^route (.+) to (.+)$/);
    if (route) {
      const d = LCARS_DEVICES.find(
        (x) => x.id === route[2] || x.name.toLowerCase().includes(route[2]),
      );
      if (!d) return L.reply("No matching station.");
      const needed = Math.max(
        d.clearance,
        /shield/.test(route[1])
          ? 4
          : /diagnostic/.test(route[1])
            ? 3
            : /scan/.test(route[1])
              ? 2
              : 1,
      );
      if (!guard(needed))
        return L.reply(
          `Route rejected. ${d.name} requires clearance ${needed}.`,
        );
      S.stations.activeTarget = d.id;
      L.save("stations", S.stations);
      if (/scan/.test(route[1])) L.scan();
      if (/shield/.test(route[1])) S.shields.fill(100);
      L.go("stations/routing");
      return L.reply(
        `${route[1]} routed to ${d.name}. Endpoint online; profile ${S.stations[d.id] || d.defaultProfile}.`,
      );
    }
    if (/diagnostic|systems check/.test(n)) {
      if (!guard(3))
        return L.reply("Diagnostics denied. Clearance 3 required.");
      L.go("engineering/diagnostics");
      return L.reply(
        `Diagnostic complete: ${S.coreOnline ? "warp core nominal" : "warp core offline"}, life support protected at ${S.power.lifeSupport}%, distribution total 100%.`,
      );
    }
    if (/last scan|latest scan|recent scan/.test(n)) {
      const r = search("", "scan")
        .filter((r) => r.clearance <= S.clearance)
        .at(-1);
      return L.reply(r ? r.body : "No sensor scans stored.");
    }
    if (/sensor sweep|scan sector|initiate scan|run scan/.test(n)) {
      const r = L.scan();
      if (r) {
        L.go("long-range-scan/analysis");
        return L.reply(r.body);
      }
      return L.reply("Sensor scan denied. Clearance 2 required.");
    }
    if (/vital signs|medical status|health status/.test(n)) {
      const subject = L.subject(text),
        rs = search(subject, "medical"),
        ok = rs.filter((r) => r.clearance <= S.clearance);
      if (ok.length)
        return L.reply(ok.map((r) => `${r.title}: ${r.summary}`).join(" "));
      return L.reply(
        rs.length
          ? `Access denied. Medical record requires clearance level ${Math.min(...rs.map((r) => r.clearance))}; current level ${S.clearance}.`
          : "No matching vital-sign record in the medical index.",
      );
    }
    if (
      /warp core|ship status|systems status|status report|shield strength|shield status|shields status/.test(
        n,
      )
    )
      return L.reply(
        `Ship status: ${S.coreOnline ? "warp core 92.8%" : "warp core offline"}; warp ${S.warp}; shields ${Math.round(S.shields.reduce((a, b) => a + b) / 6)}%; hull integrity 98.4%; crew 642; alert ${S.alert}.`,
      );
    const source = /crew manifest|crew roster|crew complement/.test(n)
      ? "crew"
      : /medical/.test(n)
        ? "medical"
        : /engineering|ship systems/.test(n)
          ? "systems"
          : /mission|logs/.test(n)
            ? "mission"
            : /facilit|deck/.test(n)
              ? "facilities"
              : /encyclopedia/.test(n)
                ? "encyclopedia"
                : "all";
    const q = L.subject(text)
        .replace(
          /\b(encyclopedia|records|ship systems|mission logs|facilities|computer core)\b/g,
          "",
        )
        .trim(),
      rs = search(q, source),
      ok = rs.filter((r) => r.clearance <= S.clearance);
    if (ok.length)
      return L.reply(
        `${ok.length} matching ${source === "crew" ? "personnel " : ""}record(s): ${ok
          .slice(0, 4)
          .map((r) => r.title + ": " + r.summary)
          .join(" ")}`,
      );
    if (rs.length)
      return L.reply(
        `Access denied. Matching records require clearance level ${Math.min(...rs.map((r) => r.clearance))}.`,
      );
    return L.reply(
      "No matching onboard record or command. Type help, or choose an external source in Computer.",
    );
  };
  let recognition = null,
    enabled = false,
    awaiting = false,
    awaitTimer,
    restartTimer;
  L.transcript = (phrase) => {
    const wake = phrase.match(/^\s*computer(?:[\s,.:;!?-]+|$)/i);
    if (wake) {
      const rest = phrase.slice(wake[0].length).trim();
      clearTimeout(awaitTimer);
      if (rest) {
        awaiting = false;
        L.command(rest);
      } else {
        awaiting = true;
        L.notify("Wake word accepted. Awaiting a complete request.", "VOICE");
        awaitTimer = setTimeout(() => {
          awaiting = false;
          L.notify("No complete request received.", "VOICE");
        }, 8000);
      }
    } else if (awaiting) {
      awaiting = false;
      clearTimeout(awaitTimer);
      L.command(phrase);
    } else if (S.channel) {
      if (S.channel === "Ship computer") L.command(phrase);
      else {
        S.messages.unshift({
          to: S.channel,
          body: phrase,
          status: "CHANNEL ROUTED",
          time: new Date().toISOString(),
        });
        L.save("messages", S.messages);
        L.notify(`Combadge → ${S.channel}: ${phrase}`, "COMMS");
      }
    }
  };
  L.voice = (continuous = true, callback = null) => {
    if (recognition) {
      enabled = false;
      clearTimeout(restartTimer);
      recognition.stop();
      recognition = null;
      L.notify("Microphone off.", "VOICE");
      return;
    }
    const R = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!R) {
      L.notify(
        "Speech recognition unavailable in this browser. Use the text console.",
        "VOICE",
      );
      return;
    }
    enabled = continuous;
    const start = () => {
      if (!enabled && continuous) return;
      const r = new R();
      recognition = r;
      r.lang = "en-US";
      r.continuous = continuous;
      r.interimResults = true;
      r.onresult = (e) => {
        for (let i = e.resultIndex; i < e.results.length; i++)
          if (e.results[i].isFinal) {
            const text = e.results[i][0].transcript;
            callback
              ? callback(text)
              : continuous
                ? L.transcript(text)
                : L.command(text);
          }
      };
      r.onerror = (e) => {
        if (e.error === "no-speech") return;
        if (
          ["not-allowed", "service-not-allowed", "audio-capture"].includes(
            e.error,
          )
        )
          enabled = false;
        L.notify(
          `Microphone: ${e.error}. Typed requests remain available.`,
          "VOICE",
        );
      };
      r.onend = () => {
        recognition = null;
        if (enabled) restartTimer = setTimeout(start, 350);
      };
      try {
        r.start();
        L.notify(
          continuous
            ? "Microphone active. Say “Computer” before a request."
            : "Listening for one phrase.",
          "VOICE",
        );
      } catch {
        enabled = false;
        recognition = null;
        L.notify("Could not start microphone. Check permissions.", "VOICE");
      }
    };
    start();
  };
  L.stopVoice = () => {
    enabled = false;
    clearTimeout(restartTimer);
    recognition?.stop();
    recognition = null;
    S.channel = null;
  };
})();
