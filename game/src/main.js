// Signal & Static — boot, input (mouse + keyboard), screen flow,
// waveform animation, floating combat text, achievement toasts, shot modes.

import { ACHIEVEMENTS, CARD_BY_ID } from "./data.js";
import {
  advanceAfterNight, beginPlayerTurn, buyShopCard, checkAchievements, endPlayerTurn,
  finishDefeat, makeCardInstance, newRun, playCard, restAtStation, retuneDial,
  rollDraftChoices, rollRelicChoices, rollShopOffers, startNight, takeDraftCard, takeRelic,
} from "./engine.js";
import {
  battleScreen, defeatScreen, draftScreen, helpSheet, mapScreen, relicScreen,
  stationBreakScreen, titleScreen, topBar, victoryScreen,
} from "./render.js";
import {
  initAudio, isMuted, sfxAchievement, sfxCard, sfxClick, sfxHit, sfxHurt, sfxJam,
  sfxLose, sfxResonance, sfxRetune, sfxShield, sfxTurn, sfxWin, startCarrierHum,
  stopCarrierHum, toggleMute,
} from "./audio.js";

const app = document.getElementById("app");
const toasts = document.getElementById("toasts");
const params = new URLSearchParams(location.search);

const ui = {
  difficulty: "pirate",
  showHelp: false,
  muted: false,
  message: "",
};

let state = null;
let wavePhase = 0;
let waveAmp = 0.35;
let waveRaf = null;

// ---------- rendering ----------
export function render() {
  let html = "";
  if (!state) {
    html = titleScreen(ui);
  } else {
    html = topBar(state, ui);
    switch (state.screen) {
      case "map": html += mapScreen(state); break;
      case "battle": html += battleScreen(state); break;
      case "draft": html += draftScreen(state); break;
      case "relic": html += relicScreen(state); break;
      case "break": html += stationBreakScreen(state, ui); break;
      case "victory": html += victoryScreen(state, ACHIEVEMENTS); break;
      case "defeat": html += defeatScreen(state, ACHIEVEMENTS); break;
      default: html += mapScreen(state);
    }
  }
  if (ui.showHelp) html += helpSheet();
  app.innerHTML = html;
  drainFx();
  announceAchievements();
  startWaveform();
}

export function toast(text) {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = text;
  toasts.appendChild(el);
  setTimeout(() => el.remove(), 4200);
}

export function announceAchievements() {
  if (!state) return;
  for (const ach of checkAchievements(state)) {
    toast(`★ Achievement: ${ach.name}`);
    sfxAchievement();
  }
}

export function floatText(text, side, color) {
  const anchor = side === "rival"
    ? document.getElementById("rival-card")
    : document.getElementById("hand");
  const rect = anchor
    ? anchor.getBoundingClientRect()
    : { left: innerWidth / 2, top: innerHeight / 2, width: 0 };
  const el = document.createElement("div");
  el.className = "floatnum";
  el.textContent = text;
  el.style.color = color;
  el.style.left = `${rect.left + rect.width / 2 - 40 + (Math.random() * 90 - 45)}px`;
  el.style.top = `${rect.top + 30}px`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

export function drainFx() {
  if (!state || !state.fx.length) return;
  const colors = {
    dmg: "#ff3ea5", hurt: "#ff5a5a", heal: "#8dff57", block: "#37e6ff",
    feedback: "#ff8ac6", jam: "#ffc53d", charge: "#ff5a5a", tune: "#ffc53d",
    resonance: "#8dff57", win: "#8dff57",
  };
  state.fx.forEach((fx, i) => {
    setTimeout(() => floatText(fx.text, fx.side, colors[fx.kind] || "#fff"), i * 130);
  });
  state.fx = [];
  const rivalCard = document.getElementById("rival-card");
  if (rivalCard) {
    rivalCard.classList.remove("shake");
    void rivalCard.offsetWidth;
    rivalCard.classList.add("shake");
  }
}

// ---------- waveform ----------
export function startWaveform() {
  cancelAnimationFrame(waveRaf);
  const canvas = document.getElementById("wave");
  if (!canvas) return;
  const ctx2d = canvas.getContext("2d");
  const draw = () => {
    if (!document.body.contains(canvas)) return;
    const { width, height } = canvas;
    ctx2d.clearRect(0, 0, width, height);
    const band = state?.battle ? state.battle.dial : 1;
    const resonance = state?.battle ? state.battle.resonance : 0;
    const targetAmp = 0.3 + resonance * 0.13;
    waveAmp += (targetAmp - waveAmp) * 0.06;
    wavePhase += 0.045 + resonance * 0.012;
    const colors = ["#37e6ff", "#ffc53d", "#ff3ea5"];
    const freq = [2.2, 3.4, 5.2][band];
    for (let layer = 0; layer < 3; layer++) {
      ctx2d.beginPath();
      ctx2d.strokeStyle = layer === 0 ? colors[band] : layer === 1 ? "#37e6ff" : "#ff3ea5";
      ctx2d.globalAlpha = layer === 0 ? 0.95 : 0.35;
      ctx2d.lineWidth = layer === 0 ? 3.2 : 1.8;
      for (let x = 0; x <= width; x += 4) {
        const t = x / width;
        const envelope = Math.sin(t * Math.PI);
        const y = height / 2
          + Math.sin(t * Math.PI * 2 * freq + wavePhase * (1 + layer * 0.4)) * height * waveAmp * envelope
          + Math.sin(t * Math.PI * 2 * (freq * 2.7) - wavePhase * 1.7) * height * waveAmp * 0.35 * envelope;
        if (x === 0) ctx2d.moveTo(x, y);
        else ctx2d.lineTo(x, y);
      }
      ctx2d.stroke();
    }
    ctx2d.globalAlpha = 1;
    waveRaf = requestAnimationFrame(draw);
  };
  draw();
}

// ---------- screen flow ----------
export function startRun(quick) {
  initAudio();
  state = newRun({
    seedText: params.get("seed") || "",
    difficultyId: ui.difficulty,
    quick,
  });
  ui.message = "";
  if (quick) {
    startNight(state);
    startCarrierHum();
  }
  render();
}

export function afterNight() {
  const b = state.battle;
  stopCarrierHum();
  if (!b.won) {
    sfxLose();
    finishDefeat(state);
    render();
    return;
  }
  sfxWin();
  if (state.quick || state.night >= state.rivals.length - 1) {
    advanceAfterNight(state);
    render();
    return;
  }
  rollDraftChoices(state);
  state.screen = "draft";
  render();
}

export function afterDraft() {
  // Relics on even nights (after nights 1 and 3), station break every night.
  if (state.night % 2 === 0) {
    rollRelicChoices(state);
    if (state.relicChoices.length) {
      state.screen = "relic";
      render();
      return;
    }
  }
  openStationBreak();
}

export function openStationBreak() {
  rollShopOffers(state);
  ui.message = "";
  state.screen = "break";
  render();
}

export function finishBreak(message) {
  ui.message = message;
  advanceAfterNight(state);
  render();
  if (message) toast(message);
}

// ---------- actions ----------
export function handlePlayCard(uid) {
  initAudio();
  const beforeHp = state.playerHp;
  const result = playCard(state, Number(uid));
  if (!result.ok) {
    toast(result.reason === "watts" ? "Not enough watts for that card." : "Cannot play that card.");
    return;
  }
  sfxCard(result.card.band);
  if (result.resonant && result.resonance >= 2) sfxResonance(result.resonance);
  if (result.card.dmg) sfxHit(result.card.dmg >= 14);
  if (result.card.block) sfxShield();
  if (result.card.jam) sfxJam();
  if (state.playerHp < beforeHp) sfxHurt();
  render();
}

export function handleEndTurn() {
  initAudio();
  const beforeHp = state.playerHp;
  endPlayerTurn(state);
  if (state.playerHp < beforeHp) sfxHurt();
  else sfxTurn();
  render();
}

export const ACTIONS = {
  "start-campaign": () => startRun(false),
  "start-quick": () => startRun(true),
  difficulty: (el) => { ui.difficulty = el.dataset.id; sfxClick(); render(); },
  help: () => { ui.showHelp = true; render(); },
  "help-close": (el, event) => {
    if (event.target === el || el.tagName === "BUTTON") { ui.showHelp = false; render(); }
  },
  mute: () => { initAudio(); ui.muted = toggleMute(); render(); },
  quit: () => { state = null; stopCarrierHum(); render(); },
  "begin-night": () => { initAudio(); startNight(state); startCarrierHum(); render(); },
  "play-card": (el) => handlePlayCard(el.dataset.uid),
  "end-turn": () => handleEndTurn(),
  retune: (el) => {
    initAudio();
    if (retuneDial(state, Number(el.dataset.band))) sfxRetune();
    render();
  },
  "after-night": () => afterNight(),
  "draft-pick": (el) => {
    takeDraftCard(state, el.dataset.card);
    toast(`Added ${CARD_BY_ID[el.dataset.card].name} to your deck.`);
    afterDraft();
  },
  "draft-skip": () => afterDraft(),
  "relic-pick": (el) => {
    const relic = takeRelic(state, el.dataset.id);
    if (relic) toast(`Relic claimed: ${relic.name}`);
    openStationBreak();
  },
  "shop-buy": (el) => {
    if (buyShopCard(state, Number(el.dataset.index))) {
      ui.message = "A rare pressing joins your crate.";
      sfxClick();
    } else {
      ui.message = "Not enough tips for that one.";
    }
    render();
  },
  rest: (el) => finishBreak(restAtStation(state, el.dataset.mode)),
};

document.addEventListener("click", (event) => {
  const el = event.target.closest("[data-action]");
  if (!el || el.disabled) return;
  const action = ACTIONS[el.dataset.action];
  if (action) action(el, event);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "h" || event.key === "H") { ui.showHelp = !ui.showHelp; render(); return; }
  if (event.key === "m" || event.key === "M") { initAudio(); ui.muted = toggleMute(); render(); return; }
  if (event.key === "Escape") {
    if (ui.showHelp) { ui.showHelp = false; render(); }
    return;
  }
  if (!state || state.screen !== "battle" || ui.showHelp) {
    if (event.key === "Enter" && !state) startRun(false);
    return;
  }
  const b = state.battle;
  if (/^[1-8]$/.test(event.key)) {
    const inst = b.hand[Number(event.key) - 1];
    if (inst) handlePlayCard(inst.uid);
  } else if (event.key === "e" || event.key === "E" || event.key === " ") {
    event.preventDefault();
    if (b.over) afterNight();
    else handleEndTurn();
  } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    const next = (b.dial + (event.key === "ArrowRight" ? 1 : 2)) % 3;
    initAudio();
    if (retuneDial(state, next)) sfxRetune();
    render();
  }
});

// ---------- screenshot / demo states (real game states, seeded) ----------
export function setupShotState(kind) {
  state = newRun({ seedText: params.get("seed") || "1019", difficultyId: "pirate" });
  if (kind === "title") {
    state = null;
    return;
  }
  if (kind === "battle") {
    state.night = 3; // Shockwave 103 — the loud one
    state.relics = [];
    startNight(state);
    const b = state.battle;
    b.rivalHp = 41; b.rivalBlock = 6; b.rivalFeedback = 3; b.rivalJam = 2;
    b.playerBlock = 9; b.resonance = 3; b.dial = 1; b.watts = 2; b.boost = 2;
    b.turn = 4; b.rivalHandSize = 5;
    state.playerHp = 47;
    b.hand = ["golden-oldie", "drive-time", "request-line", "screech", "grand-finale"]
      .map((id) => makeCardInstance(id));
    state.log.push(
      { text: "You broadcast <b>Velvet Voice</b> (resonance ×3).", cls: "good" },
      { text: "Velvet Voice hits for <b>12 static</b>.", cls: "" },
      { text: "Vex Voltage is winding up: <b>Hype Machine</b>. Next hit +6.", cls: "bad" },
    );
    return;
  }
  if (kind === "draft") {
    state.night = 1;
    state.playerHp = 52;
    state.tips = 64;
    state.deck.push(makeCardInstance("pirate-anthem"), makeCardInstance("white-noise"));
    rollDraftChoices(state);
    state.draftChoices = ["earth-shaker", "midnight-dedication", "encore"].map((id) => CARD_BY_ID[id]);
    state.screen = "draft";
    return;
  }
  if (kind === "map") {
    state.night = 2;
    state.playerHp = 52;
    state.tips = 64;
    state.screen = "map";
    return;
  }
  if (kind === "victory") {
    state.night = 4;
    state.stats = {
      nightsWon: 5, cardsPlayed: 74, biggestHit: 31, bestResonance: 6,
      flawlessNights: 1, bossBeaten: true, fuseUsed: true, turnsTaken: 31,
      staticDealt: 342, damageTaken: 58,
    };
    state.deck.push(
      makeCardInstance("fault-line"), makeCardInstance("ultrasonic"),
      makeCardInstance("grand-finale"), makeCardInstance("golden-oldie", 1),
    );
    state.achievements = ["first-night", "resonance-5", "champion", "big-hit", "untouched", "survivor", "relic-hunter"];
    state.relics = [
      { id: "tube-amp", name: "Warm Tube Amp", glyph: "♨", text: "" },
      { id: "echo-chamber", name: "Echo Chamber", glyph: ")))", text: "" },
      { id: "spare-fuse", name: "Spare Fuse", glyph: "⌁", text: "" },
      { id: "golden-mic", name: "Golden Microphone", glyph: "♛", text: "" },
    ];
    state.tips = 87;
    state.playerHp = 38;
    state.screen = "victory";
    return;
  }
  if (kind === "defeat") {
    state.night = 4;
    startNight(state);
    state.playerHp = 0;
    state.battle.over = true;
    state.battle.won = false;
    state.stats.nightsWon = 4;
    state.screen = "defeat";
  }
}

const shot = params.get("shot");
if (shot) setupShotState(shot);
render();
