(() => {
  const { state: S, panel, btn, input } = L;
  let history = [
      "LCARS COMMAND ENVIRONMENT 47",
      "Type help for shell and ship commands.",
    ],
    commands = [],
    historyIndex = 0;
  L.shell = async (line) => {
    const [cmd, ...args] = line.trim().split(/\s+/),
      arg = args.join(" "),
      path = () => L.safePath(arg);
    if (!cmd) return "";
    if (cmd === "help")
      return "help · ls [prefix] · cat /path · touch /path · write /path text · rm /path · clear · date · whoami · status · scan · open <program> · Computer, <request>\nrm uses a confirmation sequence. Paths refer only to this browser’s virtual files.";
    if (cmd === "ls")
      return (
        Object.keys(S.files)
          .filter((p) => !arg || p.startsWith(arg))
          .join("\n") || "(empty)"
      );
    if (cmd === "cat") {
      const p = path();
      if (!Object.hasOwn(S.files, p)) throw Error("File not found: " + p);
      return S.files[p];
    }
    if (cmd === "touch") {
      const p = path();
      if (!Object.hasOwn(S.files, p) && Object.keys(S.files).length >= 200)
        throw Error("Virtual filesystem limit: 200 files.");
      if (!Object.hasOwn(S.files, p)) S.files[p] = "";
      L.persistFiles();
      return "Created " + p;
    }
    if (cmd === "write") {
      const p = L.safePath(args.shift() || ""),
        body = args.join(" ");
      if (!Object.hasOwn(S.files, p) && Object.keys(S.files).length >= 200)
        throw Error("Virtual filesystem limit: 200 files.");
      if (!body) throw Error("Usage: write /path text");
      if (body.length > 100000) throw Error("File too large");
      S.files[p] = body;
      L.persistFiles();
      return "Saved " + p;
    }
    if (cmd === "rm") {
      const p = path();
      if (!Object.hasOwn(S.files, p)) throw Error("File not found");
      L.sequence(
        "REMOVE FILE",
        [
          { label: "Confirm deletion target: " + p },
          { label: "Permanently remove this local text file?" },
        ],
        () => {
          delete S.files[p];
          L.persistFiles();
          L.notify("Removed " + p, "SHELL");
        },
      );
      return "Deletion staged; awaiting confirmation.";
    }
    if (cmd === "clear") {
      history = [];
      return "";
    }
    if (cmd === "date") return new Date().toISOString() + " / SD " + L.sd();
    if (cmd === "whoami")
      return "LOCAL TRAINING OPERATOR / CLEARANCE " + S.clearance;
    if (cmd === "status") return L.command("Computer, report ship status");
    if (cmd === "scan") return L.command("scan sector");
    return L.command(line);
  };
  L.register(
    "terminal",
    "TERMINAL",
    "COMMAND ENVIRONMENT / LCARS 47",
    [
      ["shell", "Shell"],
      ["reference", "Command reference"],
    ],
    (sub) => {
      if (sub === "shell") {
        L.screen(
          panel(
            "Command environment",
            `<div class="terminal" id="terminal-output" role="log">${L.esc(history.join("\n"))}<span class="numberflow"> ▋</span></div><form id="terminal-form">${input("terminal-input", "LCARS / command line")}<div class="actions"><button type="submit">EXECUTE COMMAND</button>${btn("CLEAR", "terminal-clear")}</div></form>`,
            "blue",
          ),
        );
        const out = L.$("#terminal-output");
        out.scrollTop = out.scrollHeight;
        L.$("#terminal-form").onsubmit = async (e) => {
          e.preventDefault();
          const line = L.val("terminal-input");
          if (!line.trim()) return;
          commands.push(line);
          historyIndex = commands.length;
          history.push("LCARS> " + line);
          try {
            const result = await L.shell(line);
            if (result) history.push(result);
          } catch (e) {
            history.push("ERROR: " + e.message);
            L.audio.deny();
          }
          history = history.slice(-200);
          if (L.route.id === "terminal") L.render();
        };
        L.$("#terminal-input").onkeydown = (e) => {
          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault();
            historyIndex = Math.max(
              0,
              Math.min(
                commands.length,
                historyIndex + (e.key === "ArrowUp" ? -1 : 1),
              ),
            );
            e.target.value = commands[historyIndex] || "";
          }
        };
      } else
        L.screen(
          L.panel(
            "Command reference",
            `<div class="record"><h4>Virtual filesystem</h4><pre>ls /notes\ncat /notes/welcome.txt\ntouch /notes/test.txt\nwrite /notes/test.txt Hello from the bridge\nrm /notes/test.txt</pre></div><div class="record"><h4>Ship operations</h4><pre>open engineering\nrun diagnostics\nscan sector\nComputer, what are Sera's vital signs?\nroute status to helm\nComputer, reroute 5 percent power to shields</pre></div><small>No eval, OS shell, remote execution or physical filesystem access.</small>`,
            "blue",
          ),
        );
    },
  );
  L.on("terminal-clear", () => {
    history = ["LCARS COMMAND ENVIRONMENT 47"];
    L.render();
  });
})();
