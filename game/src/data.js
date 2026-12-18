// Signal & Static — all game content: cards, relics, rival stations, callers.
// Bands: 0 = LOW (88–94 FM), 1 = MID (95–101 FM), 2 = HIGH (102–108 FM), 3 = WILD (any band).

export const BANDS = [
  { id: 0, name: "LOW", freq: "88–94", color: "#37e6ff", note: "bass-heavy" },
  { id: 1, name: "MID", freq: "95–101", color: "#ffc53d", note: "the people's band" },
  { id: 2, name: "HIGH", freq: "102–108", color: "#ff3ea5", note: "shrill & bright" },
  { id: 3, name: "WILD", freq: "ANY", color: "#8dff57", note: "resonates anywhere" },
];

export const CARD_TYPES = ["Broadcast", "Shielding", "Jammer", "Caller", "Stunt"];

// dmg = static dealt to the rival signal, block = shielding, feedback = damage over time,
// jam = rival's next attacks weakened, draw/watts/heal as named, exhaust = leaves the deck for the night.
export const CARDS = [
  { id: "bass-drop", name: "Bass Drop", cost: 1, band: 0, type: "Broadcast", rarity: "common", glyph: "◉", dmg: 7 },
  { id: "subwoofer", name: "Subwoofer Sermon", cost: 2, band: 0, type: "Broadcast", rarity: "common", glyph: "◎", dmg: 12 },
  { id: "dead-air", name: "Dead Air", cost: 1, band: 0, type: "Shielding", rarity: "common", glyph: "▦", block: 9 },
  { id: "copper-mesh", name: "Copper Mesh", cost: 1, band: 0, type: "Shielding", rarity: "common", glyph: "▩", block: 7, draw: 1 },
  { id: "ground-hum", name: "Ground Hum", cost: 0, band: 0, type: "Jammer", rarity: "common", glyph: "∿", feedback: 3 },
  { id: "low-rider", name: "Low Rider Anthem", cost: 2, band: 0, type: "Broadcast", rarity: "rare", glyph: "♫", dmg: 9, block: 6 },
  { id: "fault-line", name: "Fault-Line Bass", cost: 3, band: 0, type: "Broadcast", rarity: "rare", glyph: "⚡", dmg: 20 },
  { id: "basement-tape", name: "Basement Tape", cost: 1, band: 0, type: "Caller", rarity: "rare", glyph: "▤", draw: 2 },
  { id: "earth-shaker", name: "Earth-Shaker Rig", cost: 2, band: 0, type: "Stunt", rarity: "epic", glyph: "✦", dmg: 10, feedback: 4 },
  { id: "velvet-voice", name: "Velvet Voice", cost: 1, band: 1, type: "Broadcast", rarity: "common", glyph: "♪", dmg: 6, heal: 2 },
  { id: "drive-time", name: "Drive-Time Hit", cost: 1, band: 1, type: "Broadcast", rarity: "common", glyph: "♬", dmg: 8 },
  { id: "request-line", name: "Request Line", cost: 1, band: 1, type: "Caller", rarity: "common", glyph: "☎", draw: 1, watts: 1 },
  { id: "traffic-report", name: "Traffic Report", cost: 0, band: 1, type: "Shielding", rarity: "common", glyph: "▲", block: 5 },
  { id: "sponsor-read", name: "Sponsor Read", cost: 1, band: 1, type: "Stunt", rarity: "common", glyph: "$", tips: 14, draw: 1 },
  { id: "golden-oldie", name: "Golden Oldie", cost: 2, band: 1, type: "Broadcast", rarity: "rare", glyph: "★", dmg: 11, heal: 4 },
  { id: "call-in-flood", name: "Call-In Flood", cost: 2, band: 1, type: "Caller", rarity: "rare", glyph: "☏", draw: 3 },
  { id: "weather-girl", name: "Storm Warning", cost: 2, band: 1, type: "Jammer", rarity: "rare", glyph: "☂", dmg: 6, jam: 3 },
  { id: "midnight-dedication", name: "Midnight Dedication", cost: 3, band: 1, type: "Broadcast", rarity: "epic", glyph: "♥", dmg: 16, heal: 8, exhaust: true },
  { id: "screech", name: "Feedback Screech", cost: 1, band: 2, type: "Broadcast", rarity: "common", glyph: "≋", dmg: 8 },
  { id: "glass-shatter", name: "Glass-Shatter Note", cost: 2, band: 2, type: "Broadcast", rarity: "common", glyph: "✧", dmg: 13 },
  { id: "tinfoil-hat", name: "Tinfoil Faraday", cost: 1, band: 2, type: "Shielding", rarity: "common", glyph: "⬡", block: 8 },
  { id: "whistle-tone", name: "Whistle Tone", cost: 0, band: 2, type: "Jammer", rarity: "common", glyph: "〰", jam: 2 },
  { id: "pirate-anthem", name: "Pirate Anthem", cost: 2, band: 2, type: "Broadcast", rarity: "rare", glyph: "☠", dmg: 10, watts: 1 },
  { id: "siren-song", name: "Siren Song", cost: 2, band: 2, type: "Jammer", rarity: "rare", glyph: "♩", feedback: 5, jam: 2 },
  { id: "dog-whistle", name: "Dog-Whistle Solo", cost: 1, band: 2, type: "Broadcast", rarity: "rare", glyph: "♯", dmg: 5, draw: 1 },
  { id: "ultrasonic", name: "Ultrasonic Finale", cost: 3, band: 2, type: "Broadcast", rarity: "epic", glyph: "✸", dmg: 22, exhaust: true },
  { id: "static-burst", name: "Static Burst", cost: 0, band: 3, type: "Broadcast", rarity: "common", glyph: "✺", dmg: 4 },
  { id: "channel-surf", name: "Channel Surf", cost: 1, band: 3, type: "Stunt", rarity: "common", glyph: "⇄", draw: 1, retune: true },
  { id: "emergency-beacon", name: "Emergency Beacon", cost: 1, band: 3, type: "Shielding", rarity: "common", glyph: "✚", block: 6, heal: 3 },
  { id: "number-station", name: "Number Station", cost: 2, band: 3, type: "Caller", rarity: "rare", glyph: "№", draw: 2, feedback: 3 },
  { id: "grand-finale", name: "Grand Finale Jingle", cost: 3, band: 3, type: "Stunt", rarity: "epic", glyph: "♛", dmg: 14, block: 10, exhaust: true },
  { id: "open-mic", name: "Open Mic Night", cost: 2, band: 3, type: "Caller", rarity: "rare", glyph: "♩", watts: 2, draw: 1 },
  { id: "booster-antenna", name: "Booster Antenna", cost: 1, band: 3, type: "Stunt", rarity: "rare", glyph: "⌁", boost: 2 },
  { id: "white-noise", name: "White Noise Wall", cost: 2, band: 3, type: "Shielding", rarity: "rare", glyph: "▒", block: 15 },
  { id: "all-stations", name: "All-Stations Alert", cost: 2, band: 3, type: "Broadcast", rarity: "rare", glyph: "⚠", dmg: 9, jam: 2 },
  { id: "encore", name: "Encore! Encore!", cost: 1, band: 3, type: "Stunt", rarity: "epic", glyph: "↺", replay: true, exhaust: true },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export const STARTER_DECK = [
  "bass-drop", "bass-drop", "drive-time", "drive-time", "screech", "screech",
  "dead-air", "traffic-report", "tinfoil-hat", "static-burst", "request-line", "ground-hum",
];

export const RELICS = [
  { id: "tube-amp", name: "Warm Tube Amp", glyph: "♨", text: "Your first card each night deals +6 static." },
  { id: "rabbit-ears", name: "Rabbit-Ear Antenna", glyph: "Y", text: "Start each night with +1 watt on turn one." },
  { id: "mixtape", name: "Lucky Mixtape", glyph: "▤", text: "Draw +1 card on the first turn of each night." },
  { id: "faraday-cage", name: "Faraday Cage", glyph: "▦", text: "Start each night with 10 shielding." },
  { id: "tip-jar", name: "Cracked Tip Jar", glyph: "$", text: "Earn +12 tips after every night you win." },
  { id: "echo-chamber", name: "Echo Chamber", glyph: ")))", text: "Resonance bonuses are +1 stronger." },
  { id: "spare-fuse", name: "Spare Fuse", glyph: "⌁", text: "Once per run, survive a fatal blow with 1 audience." },
  { id: "golden-mic", name: "Golden Microphone", glyph: "♛", text: "Heal 4 audience whenever you win a night." },
  { id: "signal-booster", name: "Signal Booster", glyph: "▲", text: "All your broadcasts deal +1 static." },
  { id: "static-cloak", name: "Static Cloak", glyph: "▒", text: "Rival attacks deal 2 less damage to you." },
  { id: "request-book", name: "Request Book", glyph: "☎", text: "Every 3rd card you play each night draws a card." },
  { id: "crystal-set", name: "Crystal Set", glyph: "◆", text: "Retuning the dial no longer resets resonance." },
];

// intent kinds: hit (damage), shield, charge (next hit bigger), jam (you lose watts), feedback, heal
export const RIVALS = [
  { id: "mall-fm", name: "MALL FM 91.1", host: "DJ Coupon", freq: "91.1", hp: 46, glyph: "▣",
    title: "Endless ads for a mall that closed in 2009", hue: "#37e6ff",
    pattern: [ { kind: "hit", amt: 7, label: "Coupon Barrage" }, { kind: "shield", amt: 8, label: "Jingle Shield" },
               { kind: "hit", amt: 9, label: "Food-Court Echo" }, { kind: "jam", amt: 1, label: "Ad Break" } ] },
  { id: "pastor", name: "RADIO REDEMPTION", host: "Brother Static", freq: "94.7", hp: 58, glyph: "✝",
    title: "Fire, brimstone, and a very loud organ", hue: "#ffc53d",
    pattern: [ { kind: "hit", amt: 8, label: "Sermon Slam" }, { kind: "charge", amt: 5, label: "Choir Swells" },
               { kind: "hit", amt: 12, label: "Organ Crescendo" }, { kind: "heal", amt: 7, label: "Pass the Plate" } ] },
  { id: "numbers", name: "STATION № 7", host: "The Counting Woman", freq: "97.3", hp: 66, glyph: "№",
    title: "She reads numbers. The numbers read you back", hue: "#9d7bff",
    pattern: [ { kind: "feedback", amt: 3, label: "Coded Sequence" }, { kind: "hit", amt: 10, label: "Final Digit" },
               { kind: "shield", amt: 11, label: "Dead Channel" }, { kind: "hit", amt: 13, label: "Zero Hour" } ] },
  { id: "shock", name: "SHOCKWAVE 103", host: "Vex Voltage", freq: "103.5", hp: 78, glyph: "⚡",
    title: "Morning-zoo energy at 2 a.m., weaponised", hue: "#ff3ea5",
    pattern: [ { kind: "hit", amt: 11, label: "Prank Call Cannon" }, { kind: "jam", amt: 1, label: "Air-Horn Solo" },
               { kind: "hit", amt: 14, label: "Shock Jock Slam" }, { kind: "charge", amt: 6, label: "Hype Machine" } ] },
  { id: "censor", name: "THE CENSOR", host: "Commissioner Grey", freq: "— — —", hp: 96, glyph: "▬",
    title: "He has come to take every pirate off the air. Forever", hue: "#ff5a5a", boss: true,
    pattern: [ { kind: "hit", amt: 13, label: "Cease & Desist" }, { kind: "shield", amt: 14, label: "Bureaucracy" },
               { kind: "feedback", amt: 4, label: "Signal Trace" }, { kind: "hit", amt: 17, label: "Raid the Studio" },
               { kind: "jam", amt: 1, label: "Frequency Seizure" } ] },
  { id: "ghost", name: "GHOST FREQUENCY", host: "???", freq: "66.6", hp: 70, glyph: "☾",
    title: "A station that only broadcasts yesterday", hue: "#8dff57", secret: true,
    pattern: [ { kind: "hit", amt: 10, label: "Yesterday's News" }, { kind: "feedback", amt: 4, label: "Haunted Carrier" },
               { kind: "heal", amt: 9, label: "Rewind" }, { kind: "hit", amt: 15, label: "The Last Broadcast" } ] },
];

export const CALLERS = [
  { name: "Marge from the diner", line: "Play something with bass, honey. The jukebox is judging us." },
  { name: "A trucker on the interstate", line: "Your signal's the only thing keeping me awake out here." },
  { name: "Kid with a crystal radio", line: "I built this from a kit! Please don't get raided tonight." },
  { name: "The night librarian", line: "Shhh. Also: louder. The archives demand it." },
  { name: "An anonymous insomniac", line: "Night three of no sleep. Your static sounds like rain." },
  { name: "Retired lighthouse keeper", line: "A signal in the dark is a promise. Keep yours lit." },
];

export const ACHIEVEMENTS = [
  { id: "first-night", name: "First Night On Air", test: (s) => s.stats.nightsWon >= 1 },
  { id: "resonance-5", name: "Resonance ×5", test: (s) => s.stats.bestResonance >= 5 },
  { id: "untouched", name: "Clean Signal (win a night untouched)", test: (s) => s.stats.flawlessNights >= 1 },
  { id: "collector", name: "Crate Digger (18+ card deck)", test: (s) => s.deck.length >= 18 },
  { id: "relic-hunter", name: "Relic Hunter (4 relics)", test: (s) => s.relics.length >= 4 },
  { id: "champion", name: "Voice of the Night (beat The Censor)", test: (s) => s.stats.bossBeaten },
  { id: "big-hit", name: "One Hit Wonder (25+ static in a card)", test: (s) => s.stats.biggestHit >= 25 },
  { id: "survivor", name: "Spare Fuse Saved You", test: (s) => s.stats.fuseUsed },
];

export const DIFFICULTIES = [
  { id: "college", name: "College Radio", rivalHp: 0.85, rivalDmg: 0.8, playerHp: 68 },
  { id: "pirate", name: "Pirate", rivalHp: 1.0, rivalDmg: 1.0, playerHp: 60 },
  { id: "legend", name: "Legend of the Dial", rivalHp: 1.2, rivalDmg: 1.2, playerHp: 54 },
];

export function cardText(card, lvl = 0) {
  const up = lvl > 0;
  const parts = [];
  if (card.dmg) parts.push(`Deal <b>${card.dmg + (up ? 3 : 0)} static</b>.`);
  if (card.block) parts.push(`Gain <b>${card.block + (up ? 3 : 0)} shielding</b>.`);
  if (card.feedback) parts.push(`Rival takes <b>${card.feedback + (up ? 2 : 0)} feedback</b> each turn.`);
  if (card.jam) parts.push(`<b>Jam ${card.jam + (up ? 1 : 0)}</b>: rival hits weaker.`);
  if (card.draw) parts.push(`Draw <b>${card.draw}</b>.`);
  if (card.watts) parts.push(`Gain <b>${card.watts} watt${card.watts > 1 ? "s" : ""}</b>.`);
  if (card.heal) parts.push(`Restore <b>${card.heal + (up ? 3 : 0)} audience</b>.`);
  if (card.tips) parts.push(`Earn <b>${card.tips} tips</b>.`);
  if (card.boost) parts.push(`<b>+${card.boost} static</b> on all broadcasts this night.`);
  if (card.retune) parts.push(`<b>Retune</b> the dial for free.`);
  if (card.replay) parts.push(`Replay your <b>previous card</b> this turn.`);
  if (card.exhaust) parts.push(`<i>Exhaust.</i>`);
  return parts.join(" ");
}
