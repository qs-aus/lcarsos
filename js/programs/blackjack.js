(() => {
  let deck = [],
    player = [],
    dealer = [],
    phase = "ready",
    result = "Press DEAL to begin.",
    credits = 100,
    bet = 10;
  const suits = ["♠", "♥", "♦", "♣"],
    ranks = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
  const value = (hand) => {
    let n = hand.reduce(
        (a, c) =>
          a +
          (c.rank === "A"
            ? 11
            : ["J", "Q", "K"].includes(c.rank)
              ? 10
              : +c.rank),
        0,
      ),
      aces = hand.filter((c) => c.rank === "A").length;
    while (n > 21 && aces--) {
      n -= 10;
    }
    return n;
  };
  function shuffle() {
    deck = suits.flatMap((suit) => ranks.map((rank) => ({ suit, rank })));
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
  }
  function card(c, hidden = false) {
    return `<div class="playing-card ${["♥", "♦"].includes(c.suit) ? "red" : ""}">${hidden ? "47" : c.rank + c.suit}</div>`;
  }
  function settle() {
    phase = "settled";
    const p = value(player),
      d = value(dealer);
    if (p > 21) {
      result = "BUST / DEALER WINS";
    } else if (d > 21 || p > d) {
      credits += bet * 2;
      result = "PLAYER WINS";
    } else if (p === d) {
      credits += bet;
      result = "PUSH / BET RETURNED";
    } else result = "DEALER WINS";
    L.audio.confirm();
  }
  L.register(
    "blackjack",
    "BLACKJACK",
    "RECREATION / TRAINING CREDITS",
    [
      ["table", "Card table"],
      ["rules", "Rules"],
    ],
    (sub) => {
      if (sub === "table")
        L.screen(
          `<div class="grid">${L.panel("Dealer / " + (phase === "playing" ? "HIDDEN" : value(dealer)), `<div class="cards">${dealer.map((c, i) => card(c, phase === "playing" && i === 1)).join("")}</div><h3>PLAYER / ${value(player)}</h3><div class="cards">${player.map((c) => card(c)).join("")}</div><div class="actions">${L.btn("DEAL", "bj-deal")}${L.btn("HIT", "bj-hit")}${L.btn("STAND", "bj-stand")}${L.btn("DOUBLE", "bj-double")}</div>`, "blue")}${L.panel("Table status", `${L.row("CREDITS", credits)}${L.row("WAGER", bet)}${L.input("bj-bet", "Next wager", bet, "number")}<div class="readout" style="font-size:30px">${result}</div><div class="actions">${L.btn("RESET TRAINING CREDITS", "bj-reset")}</div><small>Fictional credits only. No betting, payment or cash value.</small>`)}</div>`,
        );
      else
        L.screen(
          L.panel(
            "Blackjack / training rules",
            `<p>Dealer stands on all 17s. Aces count as 1 or 11. Face cards count as 10. Win pays 1:1, including a two-card 21; ties return the wager. Double is available only on the initial two cards and draws exactly one card. No splits, insurance or real money.</p><p>Each round uses a newly shuffled 52-card deck. Training credits reset to 100.</p>`,
            "blue",
          ),
        );
    },
  );
  L.on("bj-deal", () => {
    if (phase === "playing") throw Error("Finish the active hand first.");
    bet = +L.val("bj-bet");
    if (!Number.isInteger(bet) || bet < 1 || bet > credits)
      throw Error("Wager must be a whole number within your credit balance.");
    credits -= bet;
    shuffle();
    player = [deck.pop(), deck.pop()];
    dealer = [deck.pop(), deck.pop()];
    phase = "playing";
    result = "YOUR TURN";
    if (value(player) === 21) {
      while (value(dealer) < 17) dealer.push(deck.pop());
      settle();
    }
    L.render();
  });
  L.on("bj-hit", () => {
    if (phase !== "playing") throw Error("Deal a hand first.");
    player.push(deck.pop());
    if (value(player) > 21) settle();
    L.render();
  });
  const stand = () => {
    if (phase !== "playing") throw Error("No active hand.");
    while (value(dealer) < 17) dealer.push(deck.pop());
    settle();
    L.render();
  };
  L.on("bj-stand", stand);
  L.on("bj-double", () => {
    if (phase !== "playing" || player.length !== 2)
      throw Error("Double requires the initial two cards.");
    if (credits < bet) throw Error("Insufficient training credits.");
    credits -= bet;
    bet *= 2;
    player.push(deck.pop());
    stand();
  });
  L.on("bj-reset", () => {
    credits = 100;
    player = [];
    dealer = [];
    phase = "ready";
    result = "Training table reset.";
    L.render();
  });
})();
