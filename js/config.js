// Vaultborne — Core Game Data, Rarities, Gear, Realms, Bosses, Spirits & Talents

export const RARITIES = [
  { id: 'common',    name: 'Common',    color: '#94a3b8', bg: '#1e293b', glow: 'rgba(148,163,184,0.35)', mult: 1.0,  goldMult: 1.0,  affixCount: 0 },
  { id: 'uncommon',  name: 'Uncommon',  color: '#4ade80', bg: '#122c1f', glow: 'rgba(74,222,128,0.45)',  mult: 1.32, goldMult: 1.6,  affixCount: 1 },
  { id: 'rare',      name: 'Rare',      color: '#38bdf8', bg: '#0f2538', glow: 'rgba(56,189,248,0.55)',  mult: 1.78, goldMult: 2.6,  affixCount: 1 },
  { id: 'epic',      name: 'Epic',      color: '#c084fc', bg: '#27143b', glow: 'rgba(192,132,252,0.65)', mult: 2.45, goldMult: 4.5,  affixCount: 2 },
  { id: 'legendary', name: 'Legendary', color: '#fbbf24', bg: '#38250b', glow: 'rgba(251,191,36,0.75)',  mult: 3.45, goldMult: 8.5,  affixCount: 2 },
  { id: 'mythic',    name: 'Mythic',    color: '#fb7185', bg: '#3d1020', glow: 'rgba(251,113,133,0.85)', mult: 4.9,  goldMult: 16.0, affixCount: 3 },
  { id: 'ancient',   name: 'Ancient',   color: '#2dd4bf', bg: '#0c3333', glow: 'rgba(45,212,191,0.95)',  mult: 7.2,  goldMult: 30.0, affixCount: 3 },
];

export const SLOTS = [
  { id: 'weapon', name: 'Weapon', primary: 'atk', secondary: 'crit',  names: ['Iron Blade', 'Runed Claymore', 'Sunforged Edge', 'Voidreaver', 'Dragonfang', 'Celestial Halberd', 'Starbreaker'] },
  { id: 'helm',   name: 'Helm',   primary: 'hp',  secondary: 'def',   names: ['Scout Hood', 'Iron Greathelm', 'Valkyrie Crown', 'Obsidian Visor', 'Phoenix Crest', 'Astral Diadem', 'Godslayer Helm'] },
  { id: 'armor',  name: 'Armor',  primary: 'hp',  secondary: 'def',   names: ['Leather Jerkin', 'Chain Hauberk', 'Templar Plate', 'Shadow Mail', 'Dragonscale', 'Aegis Cuirass', 'Eternity Plate'] },
  { id: 'boots',  name: 'Boots',  primary: 'def', secondary: 'spd',   names: ['Traveler Greaves', 'Steel Sabatons', 'Windstriders', 'Phantom Treads', 'Ember Boots', 'Starlight Steps', 'Chrono Greaves'] },
  { id: 'ring',   name: 'Ring',   primary: 'atk', secondary: 'lifesteal', names: ['Copper Band', 'Ruby Signet', 'Stormcoil Ring', 'Bloodstone', 'Solaris Band', 'Eclipse Loop', 'Infinity Ring'] },
  { id: 'relic',  name: 'Relic',  primary: 'atk', secondary: 'hp',    names: ['Worn Talisman', 'Runic Idol', 'Frost Orb', 'Soul Lantern', 'Sunfire Core', 'Astral Prism', 'Heart of the Vault'] },
];

export const PREFIXES = [
  'Keen', 'Brutal', 'Gilded', 'Arcane', 'Vampiric', 'Radiant', 'Fierce', 'Stalwart',
  'Tempest', 'Cinder', 'Frozen', 'Sovereign', 'Mythril', 'Titan', 'Eclipsed',
];

export const AFFIX_POOL = [
  { key: 'crit',      label: 'Crit %',      min: 2.0, max: 6.5, unit: '%',  weight: 16 },
  { key: 'critDmg',   label: 'Crit DMG',    min: 10,  max: 32,  unit: '%',  weight: 6  },
  { key: 'spd',       label: 'Atk Spd',     min: 4,   max: 14,  unit: '%',  weight: 14 },
  { key: 'lifesteal', label: 'Lifesteal',   min: 1.5, max: 5.5, unit: '%',  weight: 18 },
  { key: 'dodge',     label: 'Dodge %',     min: 1.5, max: 5.0, unit: '%',  weight: 15 },
  { key: 'thorns',    label: 'Thorns',      min: 6,   max: 20,  unit: '%',  weight: 8  },
];

// Vault levels 1..12: cost in gold, upgrade duration in seconds, rarity probability weights (%)
export const VAULT_LEVELS = [
  { level: 1,  cost: 0,       timeSec: 0,    odds: [68, 26, 6,  0,  0,   0,   0] },
  { level: 2,  cost: 120,     timeSec: 15,   odds: [50, 34, 13, 3,  0,   0,   0] },
  { level: 3,  cost: 380,     timeSec: 30,   odds: [35, 36, 20, 7.5, 1.5, 0,  0] },
  { level: 4,  cost: 950,     timeSec: 60,   odds: [22, 34, 26, 13, 4.5, 0.5, 0] },
  { level: 5,  cost: 2400,    timeSec: 120,  odds: [12, 28, 30, 19, 9,   2,   0] },
  { level: 6,  cost: 6000,    timeSec: 180,  odds: [5,  22, 30, 24, 14,  4.5, 0.5] },
  { level: 7,  cost: 15000,   timeSec: 240,  odds: [0,  16, 28, 28, 18,  8,   2] },
  { level: 8,  cost: 36000,   timeSec: 360,  odds: [0,  10, 24, 30, 22,  10.5, 3.5] },
  { level: 9,  cost: 85000,   timeSec: 480,  odds: [0,  5,  18, 29, 26,  15,  7] },
  { level: 10, cost: 200000,  timeSec: 600,  odds: [0,  0,  13, 27, 29,  19,  12] },
  { level: 11, cost: 480000,  timeSec: 720,  odds: [0,  0,  7,  22, 31,  23,  17] },
  { level: 12, cost: 1200000, timeSec: 900,  odds: [0,  0,  0,  18, 30,  28,  24] },
];

export const REALMS = [
  {
    id: 'ruins',
    name: 'Sunlit Ruins',
    skyTop: '#0d1b2a', skyMid: '#1b3a4b', skyBot: '#274c5e',
    groundTop: '#243c32', groundBot: '#14221d', accent: '#4ade80', torch: '#fbbf24',
    enemies: [
      { name: 'Moss Goblin',   shape: 'goblin',  color: '#4ade80', accent: '#166534', hpMul: 1.0,  atkMul: 1.0,  size: 0.92 },
      { name: 'Thorn Stalker', shape: 'wolf',    color: '#86efac', accent: '#14532d', hpMul: 1.15, atkMul: 1.12, size: 1.0  },
      { name: 'Stone Golem',   shape: 'golem',   color: '#94a3b8', accent: '#334155', hpMul: 1.45, atkMul: 0.95, size: 1.15 },
    ],
    boss: { name: 'Elder Treant', shape: 'boss_treant', color: '#22c55e', accent: '#fbbf24', hpMul: 3.4, atkMul: 1.55, size: 1.48 },
  },
  {
    id: 'ember',
    name: 'Ember Crypt',
    skyTop: '#1a0a0e', skyMid: '#3b1219', skyBot: '#611c1c',
    groundTop: '#331c1a', groundBot: '#1c0f0e', accent: '#f97316', torch: '#fb923c',
    enemies: [
      { name: 'Cinder Imp',    shape: 'imp',     color: '#fb923c', accent: '#9a3412', hpMul: 1.05, atkMul: 1.15, size: 0.9  },
      { name: 'Ash Knight',    shape: 'knight',  color: '#ef4444', accent: '#450a0a', hpMul: 1.32, atkMul: 1.12, size: 1.08 },
      { name: 'Magma Hound',   shape: 'wolf',    color: '#f97316', accent: '#7c2d12', hpMul: 1.25, atkMul: 1.25, size: 1.04 },
    ],
    boss: { name: 'Ignis Warlord', shape: 'boss_ignis', color: '#ef4444', accent: '#fde047', hpMul: 3.7, atkMul: 1.65, size: 1.52 },
  },
  {
    id: 'frost',
    name: 'Frost Citadel',
    skyTop: '#081326', skyMid: '#122b4a', skyBot: '#1d446b',
    groundTop: '#1c324a', groundBot: '#0f1c2e', accent: '#38bdf8', torch: '#7dd3fc',
    enemies: [
      { name: 'Glacier Wisp',  shape: 'wisp',    color: '#7dd3fc', accent: '#0369a1', hpMul: 1.0,  atkMul: 1.2,  size: 0.95 },
      { name: 'Rime Berserker',shape: 'knight',  color: '#38bdf8', accent: '#0c4a6e', hpMul: 1.38, atkMul: 1.18, size: 1.1  },
      { name: 'Ice Colossus',  shape: 'golem',   color: '#bae6fd', accent: '#0284c7', hpMul: 1.55, atkMul: 1.05, size: 1.2  },
    ],
    boss: { name: 'Frost Sovereign', shape: 'boss_frost', color: '#38bdf8', accent: '#e0f2fe', hpMul: 4.0, atkMul: 1.72, size: 1.55 },
  },
  {
    id: 'astral',
    name: 'Astral Spire',
    skyTop: '#100824', skyMid: '#24124d', skyBot: '#3b1d70',
    groundTop: '#261a47', groundBot: '#130c26', accent: '#c084fc', torch: '#e879f9',
    enemies: [
      { name: 'Void Acolyte',  shape: 'wisp',    color: '#d8b4fe', accent: '#581c87', hpMul: 1.1,  atkMul: 1.25, size: 0.98 },
      { name: 'Star Reaver',   shape: 'knight',  color: '#a855f7', accent: '#3b0764', hpMul: 1.4,  atkMul: 1.22, size: 1.12 },
      { name: 'Nebula Titan',  shape: 'golem',   color: '#e879f9', accent: '#701a75', hpMul: 1.6,  atkMul: 1.1,  size: 1.22 },
    ],
    boss: { name: 'Astral Archon', shape: 'boss_astral', color: '#c084fc', accent: '#38bdf8', hpMul: 4.3, atkMul: 1.8, size: 1.58 },
  },
  {
    id: 'obsidian',
    name: 'Obsidian Throne',
    skyTop: '#070a10', skyMid: '#181825', skyBot: '#2d1f36',
    groundTop: '#1f1d2b', groundBot: '#0f0e17', accent: '#fbbf24', torch: '#f43f5e',
    enemies: [
      { name: 'Dread Shade',   shape: 'imp',     color: '#fb7185', accent: '#4c0519', hpMul: 1.18, atkMul: 1.3,  size: 0.98 },
      { name: 'Onyx Executioner', shape: 'knight', color: '#f43f5e', accent: '#1e1b4b', hpMul: 1.48, atkMul: 1.28, size: 1.14 },
      { name: 'Vault Guardian',shape: 'golem',   color: '#fbbf24', accent: '#451a03', hpMul: 1.65, atkMul: 1.18, size: 1.24 },
    ],
    boss: { name: 'Obsidian Emperor', shape: 'boss_emperor', color: '#fbbf24', accent: '#f43f5e', hpMul: 4.8, atkMul: 1.9, size: 1.65 },
  },
];

export const TALENTS = [
  { id: 'might',    name: 'Titan Might',   desc: '+12% Hero ATK per rank',      baseCost: 80,  costMul: 1.55, maxRank: 25, perRank: 0.12 },
  { id: 'vitality', name: 'Iron Vitality', desc: '+14% Hero Max HP per rank',   baseCost: 80,  costMul: 1.55, maxRank: 25, perRank: 0.14 },
  { id: 'haste',    name: 'Blade Haste',   desc: '+6% Attack Speed per rank',   baseCost: 110, costMul: 1.65, maxRank: 15, perRank: 0.06 },
  { id: 'crit',     name: 'Keen Eye',      desc: '+2.5% Crit Chance per rank',  baseCost: 120, costMul: 1.65, maxRank: 15, perRank: 2.5  },
  { id: 'greed',    name: 'Midas Touch',   desc: '+15% Gold from kills & melt', baseCost: 100, costMul: 1.60, maxRank: 20, perRank: 0.15 },
  { id: 'keyfind',  name: 'Keymaster',     desc: '+10% Chance for bonus Key',   baseCost: 160, costMul: 1.75, maxRank: 10, perRank: 0.10 },
];

export const SPIRITS = [
  { id: 'ember_wisp',  name: 'Ember Wisp',    color: '#fb923c', unlockStage: 1,  atkRatio: 0.28, interval: 1.9, desc: 'Launches searing firebolts every 1.9s.' },
  { id: 'frost_owl',   name: 'Frost Owl',     color: '#38bdf8', unlockStage: 6,  atkRatio: 0.36, interval: 1.75, desc: 'Chills foes (-15% enemy speed) & deals ice damage.' },
  { id: 'volt_drake',  name: 'Volt Drake',    color: '#fde047', unlockStage: 12, atkRatio: 0.48, interval: 1.55, desc: 'Strikes with chain lightning +10% Crit DMG.' },
  { id: 'astral_fox',  name: 'Astral Kitsune',color: '#c084fc', unlockStage: 20, atkRatio: 0.62, interval: 1.4,  desc: 'Arcane barrages +18% Gold from every kill.' },
  { id: 'solar_seraph',name: 'Solar Seraph',  color: '#fbbf24', unlockStage: 30, atkRatio: 0.85, interval: 1.25, desc: 'Radiant spears & heals Hero 4% HP each cast.' },
];

export const DAILY_REWARDS = [
  { day: 1, keys: 25,  gold: 350,   gems: 20,  label: '25 Keys + 350G' },
  { day: 2, keys: 40,  gold: 800,   gems: 35,  label: '40 Keys + 800G' },
  { day: 3, keys: 60,  gold: 1600,  gems: 50,  label: '60 Keys + 1.6kG' },
  { day: 4, keys: 80,  gold: 3000,  gems: 75,  label: '80 Keys + 3kG' },
  { day: 5, keys: 110, gold: 5500,  gems: 100, label: '110 Keys + 5.5kG' },
  { day: 6, keys: 140, gold: 9000,  gems: 140, label: '140 Keys + 9kG' },
  { day: 7, keys: 220, gold: 20000, gems: 250, label: '220 Keys + 20kG' },
];

export const QUESTS = [
  { id: 'q_chests',  title: 'Open Vault Chests',  stat: 'chestsOpened', targets: [5, 20, 50, 120, 300, 700, 1500], rewardKeys: 12, rewardGems: 15 },
  { id: 'q_kills',   title: 'Slay Monsters',      stat: 'monstersSlain', targets: [10, 35, 80, 180, 400, 900, 2000], rewardKeys: 10, rewardGems: 15 },
  { id: 'q_stages',  title: 'Conquer Stages',     stat: 'maxStage',     targets: [3, 6, 11, 16, 21, 31, 50],       rewardKeys: 20, rewardGems: 30 },
  { id: 'q_vault',   title: 'Upgrade the Vault',  stat: 'vaultLevel',   targets: [2, 3, 4, 5, 7, 9, 12],           rewardKeys: 18, rewardGems: 25 },
];

export function fmtNum(n) {
  if (!Number.isFinite(n)) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e9) return (n / 1e9).toFixed(2).replace(/\.00$/, '') + 'B';
  if (abs >= 1e6) return (n / 1e6).toFixed(2).replace(/\.00$/, '') + 'M';
  if (abs >= 1e4) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
  return Math.floor(n).toLocaleString('en-US');
}
