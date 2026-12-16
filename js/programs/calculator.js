(() => {
  let expression = "",
    answer = 0,
    degrees = true,
    memory = 0;
  const history = [];
  // Recursive descent expression evaluator: never eval or Function.
  L.calculate = (text) => {
    const ts =
      text.match(
        /(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?|[a-z]+|[()+\-*/^%!]/gi,
      ) || [];
    if (ts.join("") !== text.replace(/\s/g, ""))
      throw Error("Invalid expression.");
    let pos = 0;
    function atom() {
      let t = ts[pos++];
      if (t === "-") return -atom();
      if (t === "+") return atom();
      if (t === "(") {
        let n = add();
        if (ts[pos++] !== ")") throw Error("Missing closing parenthesis.");
        return n;
      }
      if (t === "pi") return Math.PI;
      if (t === "e") return Math.E;
      if (t === "ans") return answer;
      if (/^(sin|cos|tan|sqrt|log|ln|abs)$/.test(t || "")) {
        if (ts[pos++] !== "(") throw Error("Function requires parentheses.");
        let n = add();
        if (ts[pos++] !== ")") throw Error("Missing closing parenthesis.");
        return {
          sin: (x) => Math.sin(degrees ? (x * Math.PI) / 180 : x),
          cos: (x) => Math.cos(degrees ? (x * Math.PI) / 180 : x),
          tan: (x) => Math.tan(degrees ? (x * Math.PI) / 180 : x),
          sqrt: Math.sqrt,
          log: Math.log10,
          ln: Math.log,
          abs: Math.abs,
        }[t](n);
      }
      if (t === undefined || !Number.isFinite(+t))
        throw Error("Expected a number.");
      return +t;
    }
    function power() {
      let n = atom();
      while (ts[pos] === "!" || ts[pos] === "%") {
        const op = ts[pos++];
        if (op === "%") n /= 100;
        else {
          if (n < 0 || n > 170 || !Number.isInteger(n))
            throw Error("Factorial requires integer 0–170.");
          let f = 1;
          for (let i = 2; i <= n; i++) f *= i;
          n = f;
        }
      }
      if (ts[pos] === "^") {
        pos++;
        n = Math.pow(n, power());
      }
      return n;
    }
    function mul() {
      let n = power();
      while (ts[pos] === "*" || ts[pos] === "/") {
        const t = ts[pos++],
          b = power();
        n = t === "*" ? n * b : n / b;
      }
      return n;
    }
    function add() {
      let n = mul();
      while (ts[pos] === "+" || ts[pos] === "-") {
        const t = ts[pos++],
          b = mul();
        n = t === "+" ? n + b : n - b;
      }
      return n;
    }
    const n = add();
    if (pos !== ts.length || !Number.isFinite(n))
      throw Error("Undefined or incomplete expression.");
    return +n.toPrecision(12);
  };
  L.register(
    "calculator",
    "CALCULATOR",
    "MATHEMATICS / SCIENTIFIC",
    [
      ["calculator", "Scientific"],
      ["history", "History"],
    ],
    (sub) => {
      if (sub === "calculator") {
        const keys = [
          "sin(",
          "cos(",
          "tan(",
          "sqrt(",
          "C",
          "log(",
          "ln(",
          "pi",
          "e",
          "⌫",
          "7",
          "8",
          "9",
          "/",
          "^",
          "4",
          "5",
          "6",
          "*",
          "(",
          "1",
          "2",
          "3",
          "-",
          ")",
          "0",
          ".",
          "%",
          "+",
          "=",
          "ans",
          "!",
          "M+",
          "MR",
          "MC",
        ];
        L.screen(
          `<div class="grid">${L.panel("Scientific calculator", `<form id="calculator-form"><label for="calc-expression">EXPRESSION</label><input id="calc-expression" value="${L.esc(expression)}" autocomplete="off"><div class="calc-display" id="calc-result">${L.esc(answer)}</div><div class="calc-keys">${keys.map((k) => `<button type="button" data-a="calc-key" data-key="${L.esc(k)}">${k}</button>`).join("")}</div></form>`, "blue")}${L.panel("Calculation mode", `${L.row("ANGLES", degrees ? "DEGREES" : "RADIANS")}${L.row("MEMORY", memory)}<div class="actions">${L.btn("DEG / RAD", "calc-mode")}${L.btn("HISTORY", "calc-history")}</div><p>Supports arithmetic, powers, factorial, percent, parentheses, trig, sqrt, log, ln, constants pi/e, previous answer and memory.</p><small>Keyboard: enter an expression and press Enter. No code execution.</small>`)}</div>`,
        );
        L.$("#calculator-form").onsubmit = (e) => {
          e.preventDefault();
          compute();
        };
        L.$("#calc-expression").oninput = (e) => (expression = e.target.value);
      } else
        L.screen(
          L.panel(
            "Calculation history",
            history
              .map((h) => `<div class="record">${L.esc(h)}</div>`)
              .join("") || "<p>No calculations yet.</p>",
            "blue",
          ),
        );
    },
  );
  function compute() {
    expression = L.val("calc-expression");
    answer = L.calculate(expression);
    history.unshift(expression + " = " + answer);
    if (history.length > 100) history.pop();
    L.$("#calc-result").textContent = answer;
    L.audio.confirm();
  }
  L.on("calc-key", (b) => {
    const k = b.dataset.key;
    if (k === "=") {
      compute();
      return;
    }
    if (k === "C") {
      expression = "";
      answer = 0;
      L.$("#calc-result").textContent = "0";
    } else if (k === "⌫") expression = expression.slice(0, -1);
    else if (k === "M+") memory += answer;
    else if (k === "MR") expression += memory;
    else if (k === "MC") memory = 0;
    else expression += k;
    L.$("#calc-expression").value = expression;
  });
  L.on("calc-mode", () => {
    degrees = !degrees;
    L.render();
  });
  L.on("calc-history", () => L.go("calculator/history"));
})();
