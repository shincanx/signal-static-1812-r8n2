// Signal & Static — rendering: title, route map, battle table, draft,
// relic choice, station break, victory/defeat, help sheet, card faces.

import { BANDS, CARD_BY_ID, DIFFICULTIES, cardText } from "./data.js";
import { cardOf, currentIntent, isResonant, loadBest } from "./engine.js";

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[ch]));
}

export function bandName(band) {
  return BANDS[band].name;
}

export function hpBar(current, max, cls, label) {
  const pct = Math.max(0, Math.min(100, (current / max) * 100));
  return `<div class="bar ${cls}" role="img" aria-label="${esc(label)} ${current} of ${max}">
    <i style="width:${pct}%"></i><span>${esc(label)} ${current} / ${max}</span></div>`;
}

export function relicChips(state) {
  if (!state.relics.length) return "";
  return `<div class="relicrow" title="Your relics">${state.relics.map((r) =>
    `<div class="relicchip" title="${esc(r.name)} — ${esc(r.text)}">${esc(r.glyph)}</div>`).join("")}</div>`;
}

export function topBar(state, ui) {
  const b = state.battle;
  return `<header class="topbar">
    <div class="logo"><span class="sig">SIGNAL</span> <span class="amp">&amp;</span> STATIC</div>
    <span class="pill">◉ Night <b>${Math.min(state.night + 1, state.rivals.length)} / ${state.rivals.length}</b></span>
    <span class="pill hp">♥ Audience <b>${state.playerHp}/${state.playerMaxHp}</b></span>
    ${b ? `<span class="pill watt">⚡ Watts <b>${b.watts}/${b.maxWatts}</b></span>
    <span class="pill res">∿ Resonance <b>×${b.resonance}</b></span>` : ""}
    <span class="pill tips">$ Tips <b>${state.tips}</b></span>
    ${relicChips(state)}
    <div class="spacer"></div>
    <button class="iconbtn" data-action="help" title="How to play (H)">? Help</button>
    <button class="iconbtn" data-action="mute" title="Toggle sound (M)">${ui.muted ? "♪̸ Muted" : "♪ Sound"}</button>
    <button class="iconbtn" data-action="quit" title="Abandon run">✕ Quit</button>
  </header>`;
}

export function cardFace(inst, state, opts = {}) {
  const card = cardOf(inst);
  const b = state.battle;
  const resonant = b ? isResonant(state, card) : false;
  const affordable = !b || card.cost <= b.watts;
  const classes = [
    "pcard", `band${card.band}`, card.rarity,
    resonant && b ? "resonant" : "",
    !affordable ? "unaffordable" : "",
  ].join(" ");
  const action = opts.action ? `data-action="${opts.action}" data-uid="${inst.uid}" data-card="${card.id}"` : "";
  return `<button class="${classes}" ${action} ${opts.disabled ? "disabled" : ""}
    aria-label="${esc(card.name)}, cost ${card.cost} watts, ${bandName(card.band)} band">
    <span class="cost" title="Watt cost">${card.cost}</span>
    ${opts.keyHint ? `<span class="keyhint">${opts.keyHint}</span>` : ""}
    <span class="cname">${esc(card.name)}${inst.lvl ? " +" : ""}</span>
    <span class="bandtag">${bandName(card.band)} · ${BANDS[card.band].freq}${resonant && b ? " · RESONANT" : ""}</span>
    <span class="art">${esc(card.glyph)}</span>
    <span class="ctext">${cardText(card, inst.lvl)}</span>
    <span class="ctype"><span>${esc(card.type)}</span><span>${esc(card.rarity)}</span></span>
  </button>`;
}

export function towerSvg(hue, glyph) {
  return `<svg viewBox="0 0 120 120" aria-hidden="true">
    <circle cx="60" cy="34" r="30" fill="none" stroke="${hue}" stroke-width="2" opacity=".45"/>
    <circle cx="60" cy="34" r="20" fill="none" stroke="${hue}" stroke-width="2" opacity=".7"/>
    <circle cx="60" cy="34" r="6" fill="${hue}"/>
    <path d="M60 40 L34 112 M60 40 L86 112 M44 82 L76 82 M50 62 L70 62 M38 100 L82 100"
      stroke="${hue}" stroke-width="4" stroke-linecap="round" fill="none"/>
    <text x="60" y="40" text-anchor="middle" font-size="17" fill="#fff" font-weight="bold">${esc(glyph)}</text>
    <path d="M8 112 Q30 102 52 112 T96 112 T120 112" stroke="${hue}" stroke-width="3" fill="none" opacity=".8"/>
  </svg>`;
}

// ---------- title ----------
export function titleScreen(ui) {
  const best = loadBest();
  return `<main class="titlewrap">
    <section>
      <div class="onair"><i></i> ON AIR · 101.9 FM · NO LICENCE, NO MERCY</div>
      <h1 class="gametitle"><span class="l1">Signal</span><br><span class="l2">&amp; Static</span></h1>
      <p class="tagline">A pirate-radio <b>deckbuilding card game</b>. Tune the dial, chain
      <b>resonance</b> by playing cards on-band, jam rival stations, and survive
      <b>five nights</b> until The Censor comes for your transmitter.</p>
      <nav class="menu">
        <button class="bigbtn" data-action="start-campaign">▶ Start the Five Nights
          <small>campaign · draft · relics · boss</small></button>
        <button class="bigbtn alt" data-action="start-quick">◉ Quick Broadcast
          <small>one rival, instant battle</small></button>
        <button class="bigbtn ghost" data-action="help">? How to Play
          <small>resonance, jamming, feedback</small></button>
      </nav>
      <div class="diffrow">Difficulty:
        ${DIFFICULTIES.map((d) => `<button class="diffbtn ${ui.difficulty === d.id ? "sel" : ""}"
          data-action="difficulty" data-id="${d.id}">${esc(d.name)}</button>`).join("")}
      </div>
      ${best ? `<p class="bestline">Best run: <b>${best.nightsWon} night${best.nightsWon === 1 ? "" : "s"} won</b>
        · resonance ×${best.bestResonance} · ${best.wins}/${best.runs} runs championed · seed ${esc(best.seedText)}</p>` : ""}
    </section>
    <aside class="featurecard">
      <h2>TONIGHT'S PROGRAMME</h2>
      <ul>
        <li><span class="glyph">∿</span><b>Resonance chains</b> — cards matching the dial band hit harder with every link.</li>
        <li><span class="glyph">▣</span><b>36 cards, 4 bands</b> — bass, drive-time, screech and wild-card stunts.</li>
        <li><span class="glyph">♛</span><b>12 relics</b> — tube amps, rabbit ears, a spare fuse for fatal nights.</li>
        <li><span class="glyph">☎</span><b>Callers &amp; tips</b> — the audience funds your crate-digging between nights.</li>
        <li><span class="glyph">▬</span><b>The Censor</b> — a five-move boss who raids studios for a living.</li>
        <li><span class="glyph">⌨</span><b>Keyboard &amp; mouse</b> — <kbd>1</kbd>–<kbd>8</kbd> play cards, <kbd>E</kbd> ends turn, <kbd>←</kbd><kbd>→</kbd> retune.</li>
      </ul>
    </aside>
  </main>`;
}

// ---------- route map ----------
export function mapScreen(state) {
  const nodes = state.rivals.map((rival, i) => {
    const cls = i < state.night ? "done" : i === state.night ? "now" : "";
    const boss = rival.boss ? "boss" : "";
    return `${i ? `<div class="link"></div>` : ""}
    <div class="node ${cls} ${boss}">
      <div class="dot">${i < state.night ? "✓" : esc(rival.glyph)}</div>
      <div class="nlabel">Night ${i + 1}${rival.boss ? " · BOSS" : ""}</div>
      <div class="nsub">${esc(rival.name)}<br>${esc(rival.host)}</div>
    </div>`;
  }).join("");
  const next = state.rivals[state.night];
  return `<main class="screenwrap">
    <h2 class="big">The Week <span>On Air</span></h2>
    <p class="sub">Five rival stations stand between you and legend. Win a night to draft a new card,
    claim relics, and spend your tips at the station break. Your audience carries over — protect it.</p>
    <div class="routemap">${nodes}</div>
    <div class="choices">
      <div class="choicecard" style="width:520px">
        <div class="cglyph" style="color:${next.hue}">${esc(next.glyph)}</div>
        <h3>Next up: ${esc(next.name)} <span style="color:${next.hue}">${esc(next.freq)} FM</span></h3>
        <p><b style="color:#fff">${esc(next.host)}</b> — ${esc(next.title)}.
        Signal strength ${Math.round(next.hp * state.diff.rivalHp)}. Their moves are telegraphed: read the intent, then answer it.</p>
        <p class="price">Your deck: ${state.deck.length} cards · Relics: ${state.relics.length} · Audience ${state.playerHp}/${state.playerMaxHp}</p>
      </div>
    </div>
    <div class="skiprow">
      <button class="bigbtn" data-action="begin-night">▶ Go On Air — Night ${state.night + 1}</button>
    </div>
  </main>`;
}

// ---------- battle ----------
export function intentHtml(state) {
  const intent = currentIntent(state);
  const glyphs = { hit: "✸", shield: "▦", charge: "▲", jam: "≋", feedback: "◎", heal: "♥" };
  const subs = {
    hit: `Deals ${intent.amt} damage to your audience. Shield or jam it.`,
    shield: `Gains ${intent.amt} shielding. Hit through it or plant feedback.`,
    charge: `Next hit gains +${intent.amt}. End this quickly.`,
    jam: `You lose ${intent.amt} watt next turn. Spend watts now.`,
    feedback: `Plants ${intent.amt} feedback on you — damage every turn.`,
    heal: `Restores ${intent.amt} signal. Out-damage the recovery.`,
  };
  return `<div class="intentbox">
    <h3>⚠ INCOMING</h3>
    <div class="intentglyph">${glyphs[intent.kind] || "?"}</div>
    <div class="intenttext">${esc(intent.label)}</div>
    <div class="intentsub">${subs[intent.kind] || ""}</div>
  </div>`;
}

export function statusChips(state) {
  const b = state.battle;
  const chips = [];
  if (b.rivalBlock) chips.push(`<span class="chip block">▦ Shielding ${b.rivalBlock}</span>`);
  if (b.rivalFeedback) chips.push(`<span class="chip feedback">◎ Feedback ${b.rivalFeedback}/turn</span>`);
  if (b.rivalJam) chips.push(`<span class="chip jam">≋ Jammed −${b.rivalJam}</span>`);
  if (b.rivalCharge) chips.push(`<span class="chip feedback">▲ Charged +${b.rivalCharge}</span>`);
  return chips.join("");
}

export function playerChips(state) {
  const b = state.battle;
  const chips = [];
  if (b.playerBlock) chips.push(`<span class="chip block">▦ Shielding ${b.playerBlock}</span>`);
  if (b.playerFeedback) chips.push(`<span class="chip feedback">◎ Traced: ${b.playerFeedback}/turn</span>`);
  if (b.boost) chips.push(`<span class="chip boost">▲ Broadcasts +${b.boost}</span>`);
  if (b.wattsPenalty) chips.push(`<span class="chip jam">≋ Jammed next turn</span>`);
  return chips.join("");
}

export function dialHtml(state) {
  const b = state.battle;
  const needleLeft = [16.6, 50, 83.3][b.dial];
  return `<div class="dialbox">
    <h3><span>◉ THE DIAL</span><span>${BANDS[b.dial].freq} FM</span></h3>
    <div class="dialscale">
      <div class="b0">LOW 88–94</div><div class="b1">MID 95–101</div><div class="b2">HIGH 102–108</div>
      <div class="dialneedle" style="left:calc(${needleLeft}% - 2px)"></div>
    </div>
    <div class="dialbtns">
      ${[0, 1, 2].map((band) => `<button class="dialbtn b${band} ${b.dial === band ? "sel" : ""}"
        data-action="retune" data-band="${band}" ${b.retunedThisTurn && b.dial !== band ? "disabled" : ""}
        title="Retune to ${bandName(band)} (once per turn, resets resonance)">${bandName(band)}</button>`).join("")}
    </div>
    <p class="resonance-line">${b.resonance
      ? `Resonance chain <b>×${b.resonance}</b> — on-band cards gain +${b.resonance + 1} or more`
      : `Play a <b>${bandName(b.dial)}</b> or WILD card to start a resonance chain`}</p>
  </div>`;
}

export function battleScreen(state) {
  const b = state.battle;
  const rival = b.rivalDef;
  const hand = b.hand.map((inst, i) =>
    cardFace(inst, state, { action: "play-card", keyHint: i + 1 })).join("");
  const backs = Array.from({ length: b.rivalHandSize }, () =>
    `<div class="cardback" title="Rival's hand">∿</div>`).join("");
  const log = [...state.log].reverse().map((entry) =>
    `<p class="${entry.cls}">${entry.text}</p>`).join("");
  return `<main class="battle">
    <section class="stage">
      <div class="rivalzone">
        <div class="rivalcard" id="rival-card">
          <div class="rivalportrait">${towerSvg(rival.hue, rival.glyph)}</div>
          <div class="rivalinfo">
            <div class="rivalname">${esc(rival.name)} <span class="freq">${esc(rival.freq)} FM</span></div>
            <div class="rivaltitle">${esc(rival.host)} — ${esc(rival.title)}</div>
            ${hpBar(b.rivalHp, b.rivalMaxHp, "hp", "SIGNAL")}
            <div class="statusrow">${statusChips(state)}</div>
            <div class="rivalhand"><span class="lbl">RIVAL HAND</span>${backs}</div>
          </div>
        </div>
        ${intentHtml(state)}
      </div>
      <div class="midzone">
        <div class="wavebox"><span class="wavelabel">◉ LIVE CARRIER · ${BANDS[b.dial].freq} FM · RESONANCE ×${b.resonance}</span>
          <canvas id="wave" width="760" height="104"></canvas></div>
        ${dialHtml(state)}
      </div>
      <div class="playerzone">
        <div class="playerstrip">
          <span class="who">YOU · <span>101.9 FM</span> “The Night Voice”</span>
          ${hpBar(state.playerHp, state.playerMaxHp, "aud", "AUDIENCE")}
          ${playerChips(state)}
          ${b.over
            ? `<button class="bigbtn endturn" data-action="after-night">${b.won ? "▶ Station Break" : "▶ Face the Silence"}</button>`
            : `<button class="bigbtn endturn" data-action="end-turn" title="End turn (E)">End Turn ▶ <small>${b.watts} watt${b.watts === 1 ? "" : "s"} left</small></button>`}
        </div>
        <div class="hand" id="hand">${hand || `<p class="sub">No cards in hand — end the turn to draw a fresh hand.</p>`}</div>
      </div>
    </section>
    <aside class="sidepanel">
      <div>
        <h3>YOUR CRATE</h3>
        <div class="deckcounts" style="margin-top:9px">
          <div><b>${b.drawPile.length}</b><span>DRAW</span></div>
          <div><b>${b.discardPile.length}</b><span>DISCARD</span></div>
          <div><b>${b.exhaustPile.length}</b><span>EXHAUST</span></div>
        </div>
      </div>
      <div class="callerbox">☎ <b>${esc(state.caller.name)}</b><br>“${esc(state.caller.line)}”</div>
      <div style="flex:1; display:flex; flex-direction:column; min-height:0">
        <h3>STATION LOG</h3>
        <div class="log" style="margin-top:9px">${log}</div>
      </div>
    </aside>
  </main>`;
}

// ---------- draft / relic / station break ----------
export function draftScreen(state) {
  const cards = state.draftChoices.map((card) =>
    cardFace({ uid: 0, cardId: card.id, lvl: 0 }, { ...state, battle: null },
      { action: "draft-pick" })).join("");
  return `<main class="screenwrap">
    <h2 class="big">Crate-Digging <span>Draft</span></h2>
    <p class="sub">Night ${state.night + 1} is yours. A listener left a crate of records at the studio door.
    Add <b style="color:#fff">one card</b> to your deck — or keep the crate lean and skip.</p>
    <div class="draftrow">${cards}</div>
    <div class="skiprow">
      <button class="bigbtn ghost" data-action="draft-skip">Skip — keep my deck lean (${state.deck.length} cards)</button>
    </div>
  </main>`;
}

export function relicScreen(state) {
  const choices = state.relicChoices.map((relic) => `
    <button class="choicecard" data-action="relic-pick" data-id="${relic.id}">
      <div class="cglyph" style="color:var(--violet)">${esc(relic.glyph)}</div>
      <h3>${esc(relic.name)}</h3>
      <p>${esc(relic.text)}</p>
      <p class="price">RELIC · permanent</p>
    </button>`).join("");
  return `<main class="screenwrap">
    <h2 class="big">A Gift From <span>The Audience</span></h2>
    <p class="sub">Someone who believes in the station left equipment on the doorstep.
    Choose <b style="color:#fff">one relic</b> — it works for you every night from now on.</p>
    <div class="choices">${choices}</div>
  </main>`;
}

export function stationBreakScreen(state, ui) {
  const offers = state.shopOffers.map((offer, i) => `
    <button class="choicecard" data-action="shop-buy" data-index="${i}"
      ${offer.sold || state.tips < offer.price ? "disabled" : ""} style="width:280px">
      <div class="cglyph">${esc(offer.card.glyph)}</div>
      <h3>${esc(offer.card.name)}</h3>
      <p>${cardText(offer.card)}<br><span style="color:${BANDS[offer.card.band].color};font-weight:900">
        ${bandName(offer.card.band)} band · ${offer.card.cost} watt${offer.card.cost === 1 ? "" : "s"} · ${offer.card.rarity}</span></p>
      <p class="price">${offer.sold ? "SOLD" : `$ ${offer.price} tips`}</p>
    </button>`).join("");
  return `<main class="screenwrap">
    <h2 class="big">Station <span>Break</span></h2>
    <p class="sub">The adverts nobody bought are playing. Spend tips on rare pressings,
    then pick <b style="color:#fff">one</b> way to spend the break before the next night.
    ${ui.message ? `<br><b style="color:var(--lime)">${esc(ui.message)}</b>` : ""}</p>
    <div class="choices">${offers}</div>
    <div class="choices" style="margin-top:26px">
      <button class="choicecard" data-action="rest" data-mode="heal">
        <div class="cglyph">☾</div><h3>Nap Behind the Transmitter</h3>
        <p>Restore 35% of your audience. Warm tubes, quiet hum, no dreams.</p>
        <p class="price">FREE · then next night</p></button>
      <button class="choicecard" data-action="rest" data-mode="upgrade">
        <div class="cglyph">✦</div><h3>Remaster a Record</h3>
        <p>Upgrade a random card in your deck (+): more static, more shielding, more everything.</p>
        <p class="price">FREE · then next night</p></button>
      <button class="choicecard" data-action="rest" data-mode="trim">
        <div class="cglyph">✂</div><h3>Thin the Crate</h3>
        <p>Remove a random card from your deck. A lean deck draws its hits more often.</p>
        <p class="price">FREE · then next night</p></button>
    </div>
  </main>`;
}

// ---------- end screens ----------
export function deckListHtml(state) {
  const counts = new Map();
  for (const inst of state.deck) {
    const key = `${CARD_BY_ID[inst.cardId].name}${inst.lvl ? " +" : ""}`;
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return [...counts.entries()].sort().map(([name, n]) =>
    `<span>${esc(name)}${n > 1 ? ` ×${n}` : ""}</span>`).join("");
}

export function achievementChips(state, allAchievements) {
  if (!state.achievements.length) return "";
  const names = state.achievements.map((id) =>
    allAchievements.find((a) => a.id === id)?.name || id);
  return `<div class="achrow">${names.map((n) => `<span class="ach">★ ${esc(n)}</span>`).join("")}</div>`;
}

export function statGrid(state) {
  const s = state.stats;
  const cells = [
    [s.nightsWon, "NIGHTS WON"],
    [`×${s.bestResonance}`, "BEST RESONANCE"],
    [s.biggestHit, "BIGGEST HIT"],
    [s.cardsPlayed, "CARDS PLAYED"],
    [s.staticDealt, "STATIC DEALT"],
    [s.flawlessNights, "FLAWLESS NIGHTS"],
    [state.deck.length, "DECK SIZE"],
    [state.relics.length, "RELICS"],
  ];
  return `<div class="statgrid">${cells.map(([v, label]) =>
    `<div><b>${v}</b><span>${label}</span></div>`).join("")}</div>`;
}

export function victoryScreen(state, allAchievements) {
  return `<main class="endwrap">
    <div class="endglyph">♛</div>
    <h2 class="win">Voice of the Night</h2>
    <p class="sub">The Censor's raid finds an empty studio and a transmitter still warm.
    By dawn, every dial in the city rests on <b style="color:#fff">101.9 FM</b> — your frequency.
    The pirate becomes the legend. Seed <b style="color:#fff">${esc(state.seedText)}</b> · ${esc(state.diff.name)}.</p>
    ${statGrid(state)}
    ${achievementChips(state, allAchievements)}
    <div class="decklist">${deckListHtml(state)}</div>
    <div style="display:flex; gap:14px; flex-wrap:wrap; justify-content:center">
      <button class="bigbtn" data-action="start-campaign">▶ Broadcast Again</button>
      <button class="bigbtn ghost" data-action="quit">Back to Title</button>
    </div>
  </main>`;
}

export function defeatScreen(state, allAchievements) {
  const b = state.battle;
  const killer = b ? b.rivalDef : null;
  return `<main class="endwrap">
    <div class="endglyph" style="color:var(--danger)">∿</div>
    <h2 class="lose">Off The Air</h2>
    <p class="sub">${killer
      ? `<b style="color:#fff">${esc(killer.name)}</b> drowned your signal on night ${state.night + 1}.`
      : "Your signal faded."}
    Somewhere a kid with a crystal radio keeps the dial where you left it, just in case.
    Seed <b style="color:#fff">${esc(state.seedText)}</b> · ${esc(state.diff.name)}.</p>
    ${statGrid(state)}
    ${achievementChips(state, allAchievements)}
    <div class="decklist">${deckListHtml(state)}</div>
    <div style="display:flex; gap:14px; flex-wrap:wrap; justify-content:center">
      <button class="bigbtn" data-action="start-campaign">▶ Rebuild the Station</button>
      <button class="bigbtn ghost" data-action="quit">Back to Title</button>
    </div>
  </main>`;
}

// ---------- help ----------
export function helpSheet() {
  return `<div class="overlay" data-action="help-close">
    <div class="sheet" role="dialog" aria-label="How to play">
      <h2>How to <span>Stay On Air</span></h2>
      <p>You are the Night Voice of <b>101.9 FM</b>, an unlicensed pirate station. Each night a rival
      station tries to drown your signal. Reduce their <b>SIGNAL</b> to zero before your
      <b>AUDIENCE</b> hits zero.</p>
      <ul>
        <li><b>Watts</b> — you get 3 per turn. Cards cost 0–3 watts. Unspent watts are lost.</li>
        <li><b>The dial</b> — sits on LOW, MID or HIGH. Cards matching the dial (or WILD cards) are
          <b>resonant</b>: each one in a row builds <b>resonance ×1, ×2, ×3…</b> and gains that much
          bonus static and shielding. Playing off-band drags the dial there and breaks the chain.</li>
        <li><b>Retune</b> — click a band (or <kbd>←</kbd>/<kbd>→</kbd>) once per turn to move the dial
          before playing. Retuning resets resonance, so plan the chain first.</li>
        <li><b>Shielding</b> absorbs damage, then fades at the start of your next turn.</li>
        <li><b>Feedback</b> deals damage every turn, ticking down by 1. <b>Jam</b> weakens the rival's next hit.</li>
        <li><b>Intent</b> — the rival's next move is always telegraphed. Answer it: shield the big hit,
          jam the bigger one, race the heal.</li>
        <li><b>Between nights</b> — draft a card, claim relics, spend tips, rest, remaster or thin your deck.
          Audience carries over, so a sloppy win still costs you.</li>
        <li><b>Keys</b> — <kbd>1</kbd>–<kbd>8</kbd> play a card, <kbd>E</kbd> end turn, <kbd>H</kbd> help, <kbd>M</kbd> mute.</li>
      </ul>
      <p>Survive all five nights and silence <b>The Censor</b> to become the Voice of the Night.
      Add <b>?seed=anything</b> to the address for a shareable run.</p>
      <div class="row"><button class="bigbtn" data-action="help-close">▶ Back to the Studio</button></div>
    </div>
  </div>`;
}
