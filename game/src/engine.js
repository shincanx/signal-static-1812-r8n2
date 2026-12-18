// Signal & Static — game engine: run state, combat, resonance, rival AI,
// drafting, relics, the between-nights station break, achievements, saves.

import {
  ACHIEVEMENTS, CALLERS, CARDS, CARD_BY_ID, DIFFICULTIES, RELICS, RIVALS, STARTER_DECK,
} from "./data.js";

// ---------- seeded randomness (same seed = same run, shareable) ----------
export function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < String(text).length; i++) {
    h ^= String(text).charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(rng, list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

let uidCounter = 1;
export function makeCardInstance(cardId, lvl = 0) {
  return { uid: uidCounter++, cardId, lvl };
}

export function cardOf(inst) {
  return CARD_BY_ID[inst.cardId];
}

// ---------- run creation ----------
export function newRun({ seedText = "", difficultyId = "pirate", quick = false } = {}) {
  const seed = seedText ? hashSeed(seedText) : Math.floor(Math.random() * 1e9);
  const rng = makeRng(seed);
  const diff = DIFFICULTIES.find((d) => d.id === difficultyId) || DIFFICULTIES[1];
  const rivals = quick
    ? [pick(rng, RIVALS.filter((r) => !r.boss && !r.secret))]
    : RIVALS.filter((r) => !r.secret);
  const state = {
    screen: "map",
    seed, seedText: seedText || String(seed), rng, diff, quick,
    night: 0, rivals,
    playerHp: diff.playerHp, playerMaxHp: diff.playerHp,
    deck: STARTER_DECK.map((id) => makeCardInstance(id)),
    relics: [], tips: 30,
    battle: null, draftChoices: [], relicChoices: [], shopOffers: [],
    caller: pick(rng, CALLERS),
    log: [], achievements: [], fuseArmed: false,
    stats: {
      nightsWon: 0, cardsPlayed: 0, biggestHit: 0, bestResonance: 0,
      flawlessNights: 0, bossBeaten: false, fuseUsed: false, turnsTaken: 0,
      staticDealt: 0, damageTaken: 0,
    },
    fx: [], // {kind, text, side} consumed by the renderer
  };
  return state;
}

export function hasRelic(state, id) {
  return state.relics.some((r) => r.id === id);
}

export function addLog(state, text, cls = "") {
  state.log.push({ text, cls });
  if (state.log.length > 60) state.log.shift();
}

export function pushFx(state, kind, text, side = "rival") {
  state.fx.push({ kind, text, side });
}

export function checkAchievements(state) {
  const fresh = [];
  for (const ach of ACHIEVEMENTS) {
    if (!state.achievements.includes(ach.id) && ach.test(state)) {
      state.achievements.push(ach.id);
      fresh.push(ach);
    }
  }
  return fresh;
}

// ---------- battle setup ----------
export function startNight(state) {
  const rivalDef = state.rivals[state.night];
  const hp = Math.round(rivalDef.hp * state.diff.rivalHp);
  const battle = {
    rivalDef, rivalHp: hp, rivalMaxHp: hp,
    rivalBlock: 0, rivalFeedback: 0, rivalJam: 0, rivalCharge: 0,
    intentIndex: 0,
    playerBlock: hasRelic(state, "faraday-cage") ? 10 : 0,
    playerFeedback: 0, wattsPenalty: 0,
    watts: 3, maxWatts: 3, dial: 1, resonance: 0, boost: 0,
    drawPile: shuffle(state.rng, state.deck.map((c) => ({ ...c }))),
    hand: [], discardPile: [], exhaustPile: [],
    rivalHandSize: 4, turn: 0, cardsThisTurn: 0, cardsThisNight: 0,
    retunedThisTurn: false, lastPlayed: null, over: false, won: false,
    hpAtStart: state.playerHp, firstCardPlayed: false,
  };
  state.battle = battle;
  state.screen = "battle";
  state.log = [];
  state.caller = pick(state.rng, CALLERS);
  addLog(state, `Night ${state.night + 1}: <b>${rivalDef.name}</b> is hogging the dial. Take it back.`);
  addLog(state, `Caller — ${state.caller.name}: “${state.caller.line}”`, "good");
  beginPlayerTurn(state, true);
  return battle;
}

export function currentIntent(state) {
  const b = state.battle;
  return b.rivalDef.pattern[b.intentIndex % b.rivalDef.pattern.length];
}

export function drawCards(state, count) {
  const b = state.battle;
  let drawn = 0;
  for (let i = 0; i < count; i++) {
    if (b.hand.length >= 8) break;
    if (b.drawPile.length === 0) {
      if (b.discardPile.length === 0) break;
      b.drawPile = shuffle(state.rng, b.discardPile);
      b.discardPile = [];
      addLog(state, "You reshuffle the crate. The show goes on.");
    }
    b.hand.push(b.drawPile.pop());
    drawn++;
  }
  return drawn;
}

export function beginPlayerTurn(state, first = false) {
  const b = state.battle;
  b.turn++;
  state.stats.turnsTaken++;
  b.cardsThisTurn = 0;
  b.retunedThisTurn = false;
  b.lastPlayed = null;
  if (!first) b.playerBlock = 0;
  b.watts = b.maxWatts - b.wattsPenalty;
  b.wattsPenalty = 0;
  if (first && hasRelic(state, "rabbit-ears")) b.watts += 1;
  let toDraw = 5;
  if (first && hasRelic(state, "mixtape")) toDraw += 1;
  drawCards(state, toDraw);
  if (b.playerFeedback > 0) {
    hurtPlayer(state, b.playerFeedback, "feedback from the rival's trace");
    b.playerFeedback = Math.max(0, b.playerFeedback - 1);
  }
  addLog(state, `— Turn ${b.turn}. The dial sits on <b>${["LOW", "MID", "HIGH"][b.dial]}</b>.`);
}

// ---------- damage plumbing ----------
export function hurtRival(state, amount, sourceName) {
  const b = state.battle;
  const blocked = Math.min(b.rivalBlock, amount);
  b.rivalBlock -= blocked;
  const dealt = amount - blocked;
  b.rivalHp -= dealt;
  state.stats.staticDealt += dealt;
  if (dealt > 0) pushFx(state, "dmg", `-${dealt}`, "rival");
  if (blocked > 0) pushFx(state, "block", `shielded ${blocked}`, "rival");
  if (sourceName) {
    addLog(state, `${sourceName} hits for <b>${dealt} static</b>${blocked ? ` (${blocked} shielded)` : ""}.`);
  }
  if (b.rivalHp <= 0 && !b.over) winNight(state);
  return dealt;
}

export function hurtPlayer(state, amount, sourceName) {
  const b = state.battle;
  let amt = amount;
  if (hasRelic(state, "static-cloak") && amt > 2) amt -= 2;
  const blocked = Math.min(b.playerBlock, amt);
  b.playerBlock -= blocked;
  const dealt = amt - blocked;
  state.playerHp -= dealt;
  state.stats.damageTaken += dealt;
  if (dealt > 0) pushFx(state, "hurt", `-${dealt}`, "player");
  if (blocked > 0) pushFx(state, "block", `shielded ${blocked}`, "player");
  if (sourceName) {
    addLog(state, `${sourceName}: you lose <b>${dealt} audience</b>${blocked ? ` (${blocked} shielded)` : ""}.`, dealt > 0 ? "bad" : "");
  }
  if (state.playerHp <= 0) {
    if (hasRelic(state, "spare-fuse") && !state.stats.fuseUsed) {
      state.stats.fuseUsed = true;
      state.playerHp = 1;
      addLog(state, "The <b>Spare Fuse</b> blows — and saves the station. 1 audience left!", "good");
      pushFx(state, "heal", "FUSE SAVED YOU", "player");
    } else if (!b.over) {
      loseRun(state);
    }
  }
  return dealt;
}

export function healPlayer(state, amount) {
  const before = state.playerHp;
  state.playerHp = Math.min(state.playerMaxHp, state.playerHp + amount);
  const gained = state.playerHp - before;
  if (gained > 0) pushFx(state, "heal", `+${gained} audience`, "player");
  return gained;
}

// ---------- playing cards ----------
export function isResonant(state, card) {
  return card.band === 3 || card.band === state.battle.dial;
}

export function canPlay(state, inst) {
  const b = state.battle;
  return !b.over && cardOf(inst).cost <= b.watts;
}

export function retuneDial(state, band, free = false) {
  const b = state.battle;
  if (b.over || band === b.dial) return false;
  if (!free && b.retunedThisTurn) return false;
  b.dial = band;
  if (!free) b.retunedThisTurn = true;
  if (!hasRelic(state, "crystal-set")) b.resonance = 0;
  addLog(state, `You spin the dial to <b>${["LOW", "MID", "HIGH"][band]}</b>. Static, then clarity.`);
  pushFx(state, "tune", ["88–94 FM", "95–101 FM", "102–108 FM"][band], "player");
  return true;
}

export function playCard(state, uid) {
  const b = state.battle;
  const idx = b.hand.findIndex((c) => c.uid === uid);
  if (idx < 0 || b.over) return { ok: false };
  const inst = b.hand[idx];
  const card = cardOf(inst);
  if (card.cost > b.watts) return { ok: false, reason: "watts" };
  b.hand.splice(idx, 1);
  b.watts -= card.cost;
  const result = applyCardEffects(state, inst, card);
  if (card.exhaust) b.exhaustPile.push(inst);
  else b.discardPile.push(inst);
  b.lastPlayed = inst;
  b.cardsThisTurn++;
  b.cardsThisNight++;
  state.stats.cardsPlayed++;
  if (hasRelic(state, "request-book") && b.cardsThisNight % 3 === 0) {
    drawCards(state, 1);
    addLog(state, "The <b>Request Book</b> flips open — draw 1.", "good");
  }
  return { ok: true, card, ...result };
}

export function applyCardEffects(state, inst, card) {
  const b = state.battle;
  const up = inst.lvl > 0;
  const resonant = isResonant(state, card);
  let resonanceBonus = 0;
  if (resonant) {
    b.resonance++;
    resonanceBonus = b.resonance + (hasRelic(state, "echo-chamber") ? 1 : 0);
    state.stats.bestResonance = Math.max(state.stats.bestResonance, b.resonance);
    if (b.resonance >= 3) pushFx(state, "resonance", `RESONANCE ×${b.resonance}`, "player");
  } else {
    b.dial = card.band;
    if (!hasRelic(state, "crystal-set")) b.resonance = 0;
    addLog(state, `Off-band: the dial drags to <b>${["LOW", "MID", "HIGH"][card.band]}</b>, resonance lost.`);
  }
  addLog(state, `You broadcast <b>${card.name}${up ? "+" : ""}</b>${resonant ? ` (resonance ×${b.resonance})` : ""}.`, "good");

  let biggest = 0;
  if (card.dmg) {
    let dmg = card.dmg + (up ? 3 : 0) + resonanceBonus + b.boost;
    if (hasRelic(state, "signal-booster")) dmg += 1;
    if (!b.firstCardPlayed && hasRelic(state, "tube-amp")) dmg += 6;
    biggest = hurtRival(state, dmg, card.name);
    state.stats.biggestHit = Math.max(state.stats.biggestHit, biggest);
  }
  b.firstCardPlayed = true;
  if (card.block) {
    const blk = card.block + (up ? 3 : 0) + (resonant ? resonanceBonus : 0);
    b.playerBlock += blk;
    pushFx(state, "block", `+${blk} shielding`, "player");
    addLog(state, `Shielding up by <b>${blk}</b>.`);
  }
  if (card.feedback) {
    b.rivalFeedback += card.feedback + (up ? 2 : 0);
    pushFx(state, "feedback", `feedback ${b.rivalFeedback}`, "rival");
    addLog(state, `Feedback loop planted: rival suffers <b>${b.rivalFeedback}</b> a turn.`);
  }
  if (card.jam) {
    b.rivalJam += card.jam + (up ? 1 : 0);
    pushFx(state, "jam", `JAMMED`, "rival");
    addLog(state, `You <b>jam</b> their transmitter. Their hits weaken.`);
  }
  if (card.boost) {
    b.boost += card.boost;
    addLog(state, `Antenna boosted: broadcasts deal <b>+${b.boost} static</b> this night.`, "good");
  }
  if (card.heal) healPlayer(state, card.heal + (up ? 3 : 0));
  if (card.tips) {
    state.tips += card.tips;
    addLog(state, `The sponsor pays up: <b>+${card.tips} tips</b>.`, "good");
  }
  if (card.watts) b.watts += card.watts;
  if (card.draw) drawCards(state, card.draw);
  if (card.retune) {
    b.retunedThisTurn = false;
    addLog(state, "Channel surf: retune the dial for free this turn.");
  }
  if (card.replay && b.lastPlayed) {
    const prev = b.lastPlayed;
    addLog(state, `Encore! <b>${cardOf(prev).name}</b> plays again.`, "good");
    applyCardEffects(state, prev, cardOf(prev));
  }
  return { resonant, resonance: b.resonance };
}

// ---------- rival turn ----------
export function endPlayerTurn(state) {
  const b = state.battle;
  if (b.over) return;
  b.discardPile.push(...b.hand);
  b.hand = [];
  b.resonance = 0;
  rivalTurn(state);
  if (!b.over) beginPlayerTurn(state);
}

export function rivalTurn(state) {
  const b = state.battle;
  if (b.rivalFeedback > 0) {
    hurtRival(state, b.rivalFeedback, "Feedback loop");
    b.rivalFeedback = Math.max(0, b.rivalFeedback - 1);
    if (b.over) return;
  }
  b.rivalBlock = 0;
  const intent = currentIntent(state);
  b.intentIndex++;
  b.rivalHandSize = 3 + Math.floor(state.rng() * 3);
  const jamCut = b.rivalJam;
  b.rivalJam = 0;
  const scale = (n) => Math.max(1, Math.round(n * state.diff.rivalDmg));
  switch (intent.kind) {
    case "hit": {
      const raw = scale(intent.amt) + b.rivalCharge;
      b.rivalCharge = 0;
      const amt = Math.max(0, raw - jamCut);
      hurtPlayer(state, amt, `${b.rivalDef.host} — ${intent.label}${jamCut ? ` (jammed −${jamCut})` : ""}`);
      break;
    }
    case "shield":
      b.rivalBlock += intent.amt;
      addLog(state, `${b.rivalDef.host} raises shielding: <b>${intent.label}</b> (+${intent.amt}).`);
      pushFx(state, "block", `+${intent.amt} shielding`, "rival");
      break;
    case "charge":
      b.rivalCharge += intent.amt;
      addLog(state, `${b.rivalDef.host} is winding up: <b>${intent.label}</b>. Next hit +${intent.amt}.`, "bad");
      pushFx(state, "charge", "WINDING UP", "rival");
      break;
    case "jam":
      b.wattsPenalty += intent.amt;
      addLog(state, `${b.rivalDef.host} jams you: <b>${intent.label}</b>. −${intent.amt} watt next turn.`, "bad");
      pushFx(state, "jam", "JAMMED", "player");
      break;
    case "feedback":
      b.playerFeedback += intent.amt;
      addLog(state, `${b.rivalDef.host} traces your signal: <b>${intent.label}</b> (+${intent.amt} feedback on you).`, "bad");
      pushFx(state, "feedback", `traced ${b.playerFeedback}`, "player");
      break;
    case "heal":
      b.rivalHp = Math.min(b.rivalMaxHp, b.rivalHp + intent.amt);
      addLog(state, `${b.rivalDef.host} recovers: <b>${intent.label}</b> (+${intent.amt} signal).`, "bad");
      pushFx(state, "heal", `+${intent.amt}`, "rival");
      break;
    default:
      break;
  }
}

// ---------- night outcomes & the station break ----------
export function winNight(state) {
  const b = state.battle;
  b.over = true;
  b.won = true;
  b.rivalHp = Math.max(0, b.rivalHp);
  state.stats.nightsWon++;
  if (state.playerHp >= b.hpAtStart) state.stats.flawlessNights++;
  if (b.rivalDef.boss) state.stats.bossBeaten = true;
  const reward = 18 + state.night * 6 + (hasRelic(state, "tip-jar") ? 12 : 0);
  state.tips += reward;
  if (hasRelic(state, "golden-mic")) healPlayer(state, 4);
  addLog(state, `<b>${b.rivalDef.name} goes silent.</b> The night is yours. +${reward} tips.`, "good");
  pushFx(state, "win", "SIGNAL TAKEN", "rival");
}

export function loseRun(state) {
  const b = state.battle;
  b.over = true;
  b.won = false;
  state.playerHp = Math.max(0, state.playerHp);
  addLog(state, "Your audience drifts away. The carrier wave dies.", "bad");
}

export function draftPool(state) {
  const roll = state.rng();
  const wantRarity = roll < 0.55 ? "common" : roll < 0.88 ? "rare" : "epic";
  let pool = CARDS.filter((c) => c.rarity === wantRarity);
  if (state.night >= 2) pool = CARDS.filter((c) => c.rarity !== "common" || state.rng() < 0.4);
  return pool;
}

export function rollDraftChoices(state) {
  const chosen = [];
  const seen = new Set();
  let guard = 0;
  while (chosen.length < 3 && guard++ < 80) {
    const card = pick(state.rng, draftPool(state));
    if (seen.has(card.id)) continue;
    seen.add(card.id);
    chosen.push(card);
  }
  state.draftChoices = chosen;
  return chosen;
}

export function rollRelicChoices(state) {
  const owned = new Set(state.relics.map((r) => r.id));
  const pool = RELICS.filter((r) => !owned.has(r.id));
  state.relicChoices = shuffle(state.rng, pool).slice(0, 3);
  return state.relicChoices;
}

export function rollShopOffers(state) {
  const cards = shuffle(state.rng, CARDS.filter((c) => c.rarity !== "common")).slice(0, 3);
  state.shopOffers = cards.map((card) => ({
    card, price: card.rarity === "epic" ? 85 : 55, sold: false,
  }));
  return state.shopOffers;
}

export function takeDraftCard(state, cardId) {
  state.deck.push(makeCardInstance(cardId));
  state.draftChoices = [];
}

export function takeRelic(state, relicId) {
  const relic = RELICS.find((r) => r.id === relicId);
  if (relic && !hasRelic(state, relicId)) state.relics.push(relic);
  state.relicChoices = [];
  return relic;
}

export function buyShopCard(state, index) {
  const offer = state.shopOffers[index];
  if (!offer || offer.sold || state.tips < offer.price) return false;
  state.tips -= offer.price;
  offer.sold = true;
  state.deck.push(makeCardInstance(offer.card.id));
  return true;
}

export function restAtStation(state, mode) {
  if (mode === "heal") {
    healPlayer(state, Math.round(state.playerMaxHp * 0.35));
    return "You nap behind the transmitter. Audience restored.";
  }
  if (mode === "upgrade") {
    const candidates = state.deck.filter((c) => c.lvl === 0);
    if (!candidates.length) return "Every card is already upgraded.";
    const target = pick(state.rng, candidates);
    target.lvl = 1;
    return `${cardOf(target).name} is remastered (+). It hits harder now.`;
  }
  if (mode === "trim") {
    if (state.deck.length <= 8) return "Your crate is already lean.";
    const idx = Math.floor(state.rng() * state.deck.length);
    const [removed] = state.deck.splice(idx, 1);
    return `${cardOf(removed).name} leaves the crate. Leaner deck, louder signal.`;
  }
  return "";
}

export function advanceAfterNight(state) {
  state.night++;
  state.battle = null;
  if (state.night >= state.rivals.length) {
    state.screen = "victory";
    saveBest(state, true);
  } else {
    state.screen = "map";
  }
}

export function finishDefeat(state) {
  state.screen = "defeat";
  saveBest(state, false);
}

// ---------- persistence ----------
const BEST_KEY = "signal-static-best-v1";

export function loadBest() {
  try {
    const raw = localStorage.getItem(BEST_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveBest(state, won) {
  try {
    const prev = loadBest();
    const entry = {
      nightsWon: state.stats.nightsWon, won,
      bestResonance: state.stats.bestResonance,
      difficulty: state.diff.name, seedText: state.seedText,
      runs: (prev?.runs || 0) + 1,
      wins: (prev?.wins || 0) + (won ? 1 : 0),
    };
    if (!prev || entry.nightsWon >= prev.nightsWon) localStorage.setItem(BEST_KEY, JSON.stringify(entry));
    else localStorage.setItem(BEST_KEY, JSON.stringify({ ...prev, runs: entry.runs, wins: entry.wins }));
  } catch { /* storage unavailable: the show goes on */ }
}
