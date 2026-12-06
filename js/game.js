// Vaultborne — Core Idle Loot RPG & Auto-Battler Engine

import {
  RARITIES, SLOTS, PREFIXES, AFFIX_POOL, VAULT_LEVELS,
  REALMS, TALENTS, SPIRITS, DAILY_REWARDS, QUESTS,
} from './config.js';
import { sound } from './audio.js';

let _uid = 1;
const uid = () => _uid++;

export function computeItemPower(item) {
  if (!item) return 0;
  let p = item.atk * 4.2 + item.hp * 0.52 + item.def * 3.1;
  if (item.affixes) {
    for (const a of item.affixes) {
      const def = AFFIX_POOL.find((x) => x.key === a.key);
      p += a.value * (def ? def.weight : 10);
    }
  }
  return Math.max(1, Math.round(p));
}

export function createStarterGear() {
  return {
    weapon: {
      id: uid(), slot: 'weapon', rarity: 0, level: 1, name: 'Worn Iron Blade',
      atk: 12, hp: 0, def: 0, affixes: [], power: 50,
    },
    helm: null,
    armor: {
      id: uid(), slot: 'armor', rarity: 0, level: 1, name: 'Traveler Jerkin',
      atk: 0, hp: 55, def: 4, affixes: [], power: 41,
    },
    boots: null,
    ring: null,
    relic: null,
  };
}

export class VaultborneGame {
  constructor() {
    this.resetFresh();
    this._resetRuntime();
  }

  resetFresh() {
    this.level = 1;
    this.xp = 0;
    this.gold = 90;
    this.gems = 30;
    this.keys = 32; // Generous start so first 60s feels explosive!
    this.vaultLevel = 1;
    this.vaultUpgradingUntil = 0; // epoch ms

    this.stage = 1;      // Current stage (1..inf), every 5th stage is Boss Realm Gate
    this.maxStage = 1;
    this.subWave = 1;    // 1..3 normal mobs, then Boss button unlocks / auto-challenges
    this.farmMode = false; // If player loses to boss, farms current stage smoothly until ready

    this.gear = createStarterGear();
    this.pendingItem = null;

    this.talents = {};
    TALENTS.forEach((t) => { this.talents[t.id] = 0; });
    this.activeSpirit = 'ember_wisp';

    this.autoOpen = false;
    this.autoMinRarity = 2; // Stop on Rare+ by default
    this.frenzyUntil = 0;   // 2x Speed + 2x Gold buff (epoch ms)
    this.bossBoostActive = false; // +30% ATK for 1 boss attempt (Second Wind)
    this.adKeyClaimsToday = 0;
    this.adKeyDay = '';

    this.dailyStreak = 0;
    this.lastDailyDate = '';
    this.questTier = {};
    QUESTS.forEach((q) => { this.questTier[q.id] = 0; });

    this.stats = {
      chestsOpened: 0,
      monstersSlain: 0,
      bossesSlain: 0,
      itemsEquipped: 0,
      itemsSalvaged: 0,
      bestRarity: 0,
    };

    this.lastSavedAt = Date.now();
    this.onboardingStep = 0; // 0: click chest, 1: equip item, 2: done
  }

  _resetRuntime() {
    this.paused = false;
    this.time = 0;
    this.heroHp = 100;
    this.heroMaxHp = 100;
    this.heroAtkCd = 0;
    this.spiritCd = 1.0;
    this.heroSwingAnim = 0;
    this.heroHitFlash = 0;
    this.heroLunge = 0;

    this.enemy = null;
    this.enemyAtkCd = 0;
    this.enemyHitFlash = 0;
    this.enemyLunge = 0;
    this.spawnDelay = 0.25;

    this.projectiles = [];
    this.particles = [];
    this.floaters = [];
    this.slashes = [];
    this.shake = 0;
    this.chestBounce = 0;
    this.chestGlowRarity = -1;
    this.autoTimer = 0;
    this.keyRegenTimer = 0;
    this.offlineReport = null;
    this.dirty = true;
    this.onEvent = null; // callback(type, payload)

    this._recalcHeroMax(true);
    this._spawnEnemy();
  }

  emit(type, payload = null) {
    if (this.onEvent) this.onEvent(type, payload);
  }

  getTodayStr() {
    const d = new Date();
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
  }

  exportSave() {
    return {
      v: 1,
      level: this.level,
      xp: this.xp,
      gold: Math.floor(this.gold),
      gems: Math.floor(this.gems),
      keys: Math.floor(this.keys),
      vaultLevel: this.vaultLevel,
      vaultUpgradingUntil: this.vaultUpgradingUntil,
      stage: this.stage,
      maxStage: this.maxStage,
      subWave: this.subWave,
      farmMode: this.farmMode,
      gear: this.gear,
      talents: this.talents,
      activeSpirit: this.activeSpirit,
      autoMinRarity: this.autoMinRarity,
      frenzyUntil: this.frenzyUntil,
      adKeyClaimsToday: this.adKeyClaimsToday,
      adKeyDay: this.adKeyDay,
      dailyStreak: this.dailyStreak,
      lastDailyDate: this.lastDailyDate,
      questTier: this.questTier,
      stats: this.stats,
      onboardingStep: this.onboardingStep,
      lastSavedAt: Date.now(),
    };
  }

  importSave(data) {
    if (!data || typeof data !== 'object') return;
    this.level = Math.max(1, Number(data.level) || 1);
    this.xp = Math.max(0, Number(data.xp) || 0);
    this.gold = Math.max(0, Number(data.gold) || 0);
    this.gems = Math.max(0, Number(data.gems) || 0);
    this.keys = Math.max(0, Number(data.keys) || 0);
    this.vaultLevel = Math.max(1, Math.min(VAULT_LEVELS.length, Number(data.vaultLevel) || 1));
    this.vaultUpgradingUntil = Number(data.vaultUpgradingUntil) || 0;
    this.stage = Math.max(1, Number(data.stage) || 1);
    this.maxStage = Math.max(this.stage, Number(data.maxStage) || this.stage);
    this.subWave = Math.max(1, Math.min(4, Number(data.subWave) || 1));
    this.farmMode = !!data.farmMode;
    if (data.gear && typeof data.gear === 'object') {
      this.gear = { ...createStarterGear(), ...data.gear };
    }
    if (data.talents && typeof data.talents === 'object') {
      TALENTS.forEach((t) => { this.talents[t.id] = Math.max(0, Number(data.talents[t.id]) || 0); });
    }
    if (data.activeSpirit && SPIRITS.some((s) => s.id === data.activeSpirit)) {
      this.activeSpirit = data.activeSpirit;
    }
    if (typeof data.autoMinRarity === 'number') this.autoMinRarity = data.autoMinRarity;
    this.frenzyUntil = Number(data.frenzyUntil) || 0;
    this.adKeyClaimsToday = Number(data.adKeyClaimsToday) || 0;
    this.adKeyDay = String(data.adKeyDay || '');
    this.dailyStreak = Number(data.dailyStreak) || 0;
    this.lastDailyDate = String(data.lastDailyDate || '');
    if (data.questTier && typeof data.questTier === 'object') {
      this.questTier = { ...this.questTier, ...data.questTier };
    }
    if (data.stats && typeof data.stats === 'object') {
      this.stats = { ...this.stats, ...data.stats };
    }
    this.onboardingStep = Number(data.onboardingStep) || 0;

    // Complete vault upgrade if timer finished offline
    if (this.vaultUpgradingUntil && Date.now() >= this.vaultUpgradingUntil) {
      this.vaultUpgradingUntil = 0;
      this.vaultLevel = Math.min(VAULT_LEVELS.length, this.vaultLevel + 1);
    }

    // Calculate offline earnings if away >= 120 seconds
    const prev = Number(data.lastSavedAt) || 0;
    if (prev > 0) {
      const elapsedSec = Math.min(8 * 3600, Math.floor((Date.now() - prev) / 1000));
      if (elapsedSec >= 120) {
        const mins = elapsedSec / 60;
        const goldPerMin = Math.round((14 + this.maxStage * 11) * (1 + (this.talents.greed || 0) * 0.15));
        const earnedGold = Math.round(goldPerMin * mins * 0.7);
        const earnedKeys = Math.max(2, Math.min(60, Math.floor(mins * 0.65)));
        this.offlineReport = {
          elapsedSec,
          gold: earnedGold,
          keys: earnedKeys,
        };
      }
    }

    this._resetRuntime();
  }

  claimOffline(doubled = false) {
    if (!this.offlineReport) return;
    const mult = doubled ? 2 : 1;
    this.gold += this.offlineReport.gold * mult;
    this.keys += this.offlineReport.keys * mult;
    this.offlineReport = null;
    this.dirty = true;
    sound.playLevelUp();
    this.emit('toast', doubled ? '2x Offline Loot Claimed!' : 'Offline Loot Claimed!');
  }

  isFrenzyActive() {
    return Date.now() < this.frenzyUntil;
  }

  frenzySecondsLeft() {
    return Math.max(0, Math.ceil((this.frenzyUntil - Date.now()) / 1000));
  }

  activateFrenzy(seconds = 180) {
    const base = Math.max(Date.now(), this.frenzyUntil);
    this.frenzyUntil = base + seconds * 1000;
    this.dirty = true;
    sound.playLevelUp();
    this.emit('toast', 'Vault Frenzy Active: 2x Speed & 2x Gold!');
  }

  xpForNextLevel() {
    return Math.round(60 * Math.pow(this.level, 1.38));
  }

  getRealm(stageNum = this.stage) {
    const idx = Math.floor((stageNum - 1) / 5) % REALMS.length;
    return REALMS[idx];
  }

  getRealmCycle(stageNum = this.stage) {
    return Math.floor((stageNum - 1) / (REALMS.length * 5));
  }

  getSpirit() {
    return SPIRITS.find((s) => s.id === this.activeSpirit) || SPIRITS[0];
  }

  getHeroStats() {
    let atk = 14 + (this.level - 1) * 4.5;
    let hp = 115 + (this.level - 1) * 28;
    let def = 3 + (this.level - 1) * 1.4;
    let crit = 6 + (this.talents.crit || 0) * 2.5;
    let critDmg = 160;
    let spd = 1.0 + (this.talents.haste || 0) * 0.06;
    let lifesteal = 2.0;
    let dodge = 3.0;
    let thorns = 0;

    for (const s of SLOTS) {
      const it = this.gear[s.id];
      if (!it) continue;
      atk += it.atk || 0;
      hp += it.hp || 0;
      def += it.def || 0;
      if (it.affixes) {
        for (const a of it.affixes) {
          if (a.key === 'crit') crit += a.value;
          else if (a.key === 'critDmg') critDmg += a.value;
          else if (a.key === 'spd') spd += a.value / 100;
          else if (a.key === 'lifesteal') lifesteal += a.value;
          else if (a.key === 'dodge') dodge += a.value;
          else if (a.key === 'thorns') thorns += a.value;
        }
      }
    }

    atk *= 1 + (this.talents.might || 0) * 0.12;
    hp *= 1 + (this.talents.vitality || 0) * 0.14;
    if (this.bossBoostActive && this.enemy && this.enemy.isBoss) {
      atk *= 1.3;
    }

    const spirit = this.getSpirit();
    if (spirit.id === 'volt_drake') critDmg += 10;

    atk = Math.round(atk);
    hp = Math.round(hp);
    def = Math.round(def);
    crit = Math.min(85, Math.round(crit * 10) / 10);
    dodge = Math.min(55, Math.round(dodge * 10) / 10);
    lifesteal = Math.min(45, Math.round(lifesteal * 10) / 10);

    const power = Math.round(
      atk * 4.2 + hp * 0.52 + def * 3.1 + crit * 14 + (spd - 1) * 320 + lifesteal * 16 + dodge * 12
    );

    return { atk, hp, def, crit, critDmg, spd, lifesteal, dodge, thorns, power };
  }

  _recalcHeroMax(fullHeal = false) {
    const st = this.getHeroStats();
    const ratio = this.heroMaxHp > 0 ? this.heroHp / this.heroMaxHp : 1;
    this.heroMaxHp = st.hp;
    this.heroHp = fullHeal ? st.hp : Math.min(st.hp, Math.max(1, Math.round(st.hp * ratio)));
  }

  _spawnEnemy() {
    const realm = this.getRealm(this.stage);
    const isBoss = !this.farmMode && this.subWave >= 4;
    const isRealmBoss = isBoss && (this.stage % 5 === 0);
    const tpl = isBoss
      ? realm.boss
      : realm.enemies[(this.subWave - 1 + this.stage) % realm.enemies.length];

    const scale = Math.pow(1.21, this.stage - 1);
    const baseHp = 68 * scale * tpl.hpMul * (isRealmBoss ? 1.25 : 1.0);
    const baseAtk = 7.5 * Math.pow(1.175, this.stage - 1) * tpl.atkMul * (isRealmBoss ? 1.15 : 1.0);
    const baseDef = Math.floor(1.5 * Math.pow(1.13, this.stage - 1));

    this.enemy = {
      name: isBoss ? (isRealmBoss ? `★ ${tpl.name}` : `Elite ${tpl.name}`) : tpl.name,
      shape: tpl.shape,
      color: tpl.color,
      accent: tpl.accent,
      size: tpl.size * (isBoss ? 1.05 : 1.0),
      isBoss,
      isRealmBoss,
      maxHp: Math.round(baseHp),
      hp: Math.round(baseHp),
      atk: Math.round(baseAtk),
      def: baseDef,
      atkInterval: isBoss ? 1.45 : 1.25,
      enrageTimer: isBoss ? 26 : 999,
      spawnAnim: 1.0,
    };
    this.enemyAtkCd = 0.7;
    this.enemyHitFlash = 0;
    this.enemyLunge = 0;
    if (isBoss) {
      sound.playBossWarn();
      this.emit('bossSpawn', this.enemy);
    }
  }

  challengeBossNow() {
    this.farmMode = false;
    this.subWave = 4;
    this._recalcHeroMax(true);
    this._spawnEnemy();
    this.dirty = true;
    this.emit('toast', `Challenging Stage ${this.stage} Boss!`);
  }

  rollRarity() {
    const vDef = VAULT_LEVELS[Math.min(VAULT_LEVELS.length - 1, this.vaultLevel - 1)];
    const r = Math.random() * 100;
    let acc = 0;
    for (let i = 0; i < vDef.odds.length; i++) {
      acc += vDef.odds[i];
      if (r <= acc) return i;
    }
    return 0;
  }

  generateItem() {
    const rarity = this.rollRarity();
    const rDef = RARITIES[rarity];
    const slotDef = SLOTS[Math.floor(Math.random() * SLOTS.length)];
    const itemLevel = Math.max(1, this.level + Math.floor(Math.random() * 3) - 1);
    const lvlScale = Math.pow(1.14, itemLevel - 1);
    const roll = 0.90 + Math.random() * 0.24;

    let atk = 0, hp = 0, def = 0;
    if (slotDef.id === 'weapon') {
      atk = Math.round(13 * lvlScale * rDef.mult * roll);
    } else if (slotDef.id === 'helm') {
      hp = Math.round(48 * lvlScale * rDef.mult * roll);
      def = Math.round(3.5 * lvlScale * rDef.mult * roll);
    } else if (slotDef.id === 'armor') {
      hp = Math.round(78 * lvlScale * rDef.mult * roll);
      def = Math.round(5.5 * lvlScale * rDef.mult * roll);
    } else if (slotDef.id === 'boots') {
      hp = Math.round(35 * lvlScale * rDef.mult * roll);
      def = Math.round(4.5 * lvlScale * rDef.mult * roll);
    } else if (slotDef.id === 'ring') {
      atk = Math.round(9 * lvlScale * rDef.mult * roll);
      hp = Math.round(28 * lvlScale * rDef.mult * roll);
    } else {
      atk = Math.round(10 * lvlScale * rDef.mult * roll);
      hp = Math.round(42 * lvlScale * rDef.mult * roll);
    }

    const affixes = [];
    const pool = [...AFFIX_POOL];
    for (let i = 0; i < rDef.affixCount && pool.length > 0; i++) {
      const idx = Math.floor(Math.random() * pool.length);
      const a = pool.splice(idx, 1)[0];
      const val = a.min + Math.random() * (a.max - a.min) * (0.7 + rarity * 0.22);
      affixes.push({ key: a.key, label: a.label, unit: a.unit, value: Math.round(val * 10) / 10 });
    }

    const baseName = slotDef.names[Math.min(slotDef.names.length - 1, rarity)];
    const prefix = rarity >= 2 ? PREFIXES[Math.floor(Math.random() * PREFIXES.length)] + ' ' : '';

    const item = {
      id: uid(),
      slot: slotDef.id,
      rarity,
      level: itemLevel,
      name: prefix + baseName,
      atk,
      hp,
      def,
      affixes,
      power: 0,
    };
    item.power = computeItemPower(item);
    return item;
  }

  openChest() {
    if (this.pendingItem) return { ok: false, reason: 'pending' };
    if (this.keys < 1) {
      this.emit('noKeys');
      return { ok: false, reason: 'no_keys' };
    }
    this.keys -= 1;
    this.stats.chestsOpened += 1;

    // First ever chest guarantees an Uncommon Weapon/Helm upgrade for instant hook!
    let item;
    if (this.stats.chestsOpened === 1) {
      item = {
        id: uid(), slot: 'weapon', rarity: 2, level: 2, name: 'Radiant Runed Claymore',
        atk: 26, hp: 0, def: 0,
        affixes: [{ key: 'crit', label: 'Crit %', unit: '%', value: 4.5 }],
        power: 0,
      };
      item.power = computeItemPower(item);
    } else {
      item = this.generateItem();
    }

    if (item.rarity > this.stats.bestRarity) this.stats.bestRarity = item.rarity;
    this.pendingItem = item;
    this.chestBounce = 1.0;
    this.chestGlowRarity = item.rarity;
    if (this.onboardingStep === 0) this.onboardingStep = 1;

    sound.playChestOpen(item.rarity);
    if (item.rarity >= 4) {
      this.shake = Math.max(this.shake, 0.35);
      this.emit('rareDrop', item);
    }
    this.dirty = true;
    return { ok: true, item };
  }

  salvageValue(item) {
    if (!item) return { gold: 0, xp: 0 };
    const rDef = RARITIES[item.rarity] || RARITIES[0];
    const greed = 1 + (this.talents.greed || 0) * 0.15;
    const gold = Math.round((12 + item.level * 5.5) * rDef.goldMult * greed * (this.isFrenzyActive() ? 2 : 1));
    const xp = Math.round((14 + item.level * 5) * (1 + item.rarity * 0.55));
    return { gold, xp };
  }

  equipPending() {
    const item = this.pendingItem;
    if (!item) return false;
    const old = this.gear[item.slot];
    this.gear[item.slot] = item;
    this.pendingItem = null;
    this.stats.itemsEquipped += 1;
    if (this.onboardingStep < 2) this.onboardingStep = 2;

    if (old) {
      const val = this.salvageValue(old);
      this.gold += val.gold;
      this.addXp(val.xp);
      this.stats.itemsSalvaged += 1;
    }
    this._recalcHeroMax(false);
    sound.playEquip();
    this.dirty = true;
    this.emit('equip', item);
    return true;
  }

  salvagePending() {
    const item = this.pendingItem;
    if (!item) return false;
    const val = this.salvageValue(item);
    this.gold += val.gold;
    this.addXp(val.xp);
    this.pendingItem = null;
    this.stats.itemsSalvaged += 1;
    if (this.onboardingStep < 2) this.onboardingStep = 2;
    sound.playSalvage();
    this.dirty = true;
    return val;
  }

  addXp(amount) {
    this.xp += amount;
    let leveled = false;
    while (this.xp >= this.xpForNextLevel()) {
      this.xp -= this.xpForNextLevel();
      this.level += 1;
      this.keys += 3;
      this.gems += 5;
      leveled = true;
    }
    if (leveled) {
      this._recalcHeroMax(true);
      sound.playLevelUp();
      this.emit('levelUp', this.level);
      this.floaters.push({ x: 0.28, y: 0.34, text: `LEVEL ${this.level}!`, color: '#fbbf24', life: 1.4, maxLife: 1.4, scale: 1.35 });
    }
  }

  getNextVaultDef() {
    if (this.vaultLevel >= VAULT_LEVELS.length) return null;
    return VAULT_LEVELS[this.vaultLevel];
  }

  isVaultUpgrading() {
    return this.vaultUpgradingUntil > Date.now();
  }

  vaultUpgradeSecondsLeft() {
    return Math.max(0, Math.ceil((this.vaultUpgradingUntil - Date.now()) / 1000));
  }

  startVaultUpgrade() {
    const next = this.getNextVaultDef();
    if (!next || this.isVaultUpgrading()) return false;
    if (this.gold < next.cost) return false;
    this.gold -= next.cost;
    this.vaultUpgradingUntil = Date.now() + next.timeSec * 1000;
    sound.playUpgrade();
    this.dirty = true;
    return true;
  }

  finishVaultUpgradeNow(useGems = false) {
    if (!this.isVaultUpgrading()) return false;
    if (useGems) {
      const gemCost = Math.max(5, Math.ceil(this.vaultUpgradeSecondsLeft() / 20));
      if (this.gems < gemCost) return false;
      this.gems -= gemCost;
    }
    this.vaultUpgradingUntil = 0;
    this.vaultLevel = Math.min(VAULT_LEVELS.length, this.vaultLevel + 1);
    sound.playLevelUp();
    this.dirty = true;
    this.emit('toast', `Vault Upgraded to Level ${this.vaultLevel}!`);
    return true;
  }

  getTalentCost(id) {
    const def = TALENTS.find((t) => t.id === id);
    if (!def) return 0;
    const rank = this.talents[id] || 0;
    return Math.round(def.baseCost * Math.pow(def.costMul, rank));
  }

  buyTalent(id) {
    const def = TALENTS.find((t) => t.id === id);
    if (!def) return false;
    const rank = this.talents[id] || 0;
    if (rank >= def.maxRank) return false;
    const cost = this.getTalentCost(id);
    if (this.gold < cost) return false;
    this.gold -= cost;
    this.talents[id] = rank + 1;
    this._recalcHeroMax(false);
    sound.playUpgrade();
    this.dirty = true;
    return true;
  }

  buyKeyPackWithGems() {
    if (this.gems < 25) return false;
    this.gems -= 25;
    this.keys += 20;
    sound.playUpgrade();
    this.dirty = true;
    this.emit('toast', '+20 Vault Keys Purchased!');
    return true;
  }

  canClaimAdKeys() {
    const today = this.getTodayStr();
    if (this.adKeyDay !== today) return true;
    return this.adKeyClaimsToday < 5;
  }

  adKeysRemainingToday() {
    const today = this.getTodayStr();
    if (this.adKeyDay !== today) return 5;
    return Math.max(0, 5 - this.adKeyClaimsToday);
  }

  grantAdKeys() {
    const today = this.getTodayStr();
    if (this.adKeyDay !== today) {
      this.adKeyDay = today;
      this.adKeyClaimsToday = 0;
    }
    this.adKeyClaimsToday += 1;
    const amount = 15 + Math.floor(this.vaultLevel * 2);
    this.keys += amount;
    sound.playLevelUp();
    this.dirty = true;
    this.emit('toast', `+${amount} Vault Keys Added!`);
    return amount;
  }

  selectSpirit(id) {
    const sp = SPIRITS.find((s) => s.id === id);
    if (!sp || this.maxStage < sp.unlockStage) return false;
    this.activeSpirit = id;
    sound.playClick();
    this.dirty = true;
    return true;
  }

  canClaimDaily() {
    return this.lastDailyDate !== this.getTodayStr();
  }

  claimDaily() {
    if (!this.canClaimDaily()) return null;
    const reward = DAILY_REWARDS[this.dailyStreak % DAILY_REWARDS.length];
    this.keys += reward.keys;
    this.gold += reward.gold;
    this.gems += reward.gems;
    this.dailyStreak += 1;
    this.lastDailyDate = this.getTodayStr();
    sound.playLevelUp();
    this.dirty = true;
    this.emit('toast', `Day ${reward.day} Reward: ${reward.label}!`);
    return reward;
  }

  getQuestProgress(q) {
    const tier = this.questTier[q.id] || 0;
    if (tier >= q.targets.length) return { done: true, current: q.targets[q.targets.length - 1], target: q.targets[q.targets.length - 1], claimable: false, tier };
    let val = 0;
    if (q.stat === 'maxStage') val = this.maxStage;
    else if (q.stat === 'vaultLevel') val = this.vaultLevel;
    else val = this.stats[q.stat] || 0;
    const target = q.targets[tier];
    return { done: false, current: val, target, claimable: val >= target, tier };
  }

  claimQuest(qId) {
    const q = QUESTS.find((x) => x.id === qId);
    if (!q) return false;
    const p = this.getQuestProgress(q);
    if (!p.claimable) return false;
    const mult = 1 + p.tier * 0.45;
    const keys = Math.round(q.rewardKeys * mult);
    const gems = Math.round(q.rewardGems * mult);
    this.keys += keys;
    this.gems += gems;
    this.questTier[qId] = p.tier + 1;
    sound.playLevelUp();
    this.dirty = true;
    this.emit('toast', `Quest Complete: +${keys} Keys & +${gems} Gems!`);
    return true;
  }

  hasAnyClaimableQuest() {
    return QUESTS.some((q) => this.getQuestProgress(q).claimable);
  }

  _spawnParticles(nx, ny, color, count = 10, speed = 0.25) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.35 + Math.random() * 0.85) * speed;
      this.particles.push({
        x: nx, y: ny,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.12,
        color,
        size: 2.5 + Math.random() * 4,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7,
      });
    }
  }

  _dealDamageToEnemy(rawDmg, isCrit, source = 'hero') {
    if (!this.enemy || this.enemy.hp <= 0) return;
    const mitigation = 100 / (100 + this.enemy.def * 3.5);
    const dmg = Math.max(1, Math.round(rawDmg * mitigation));
    this.enemy.hp -= dmg;
    this.enemyHitFlash = 1.0;

    const st = this.getHeroStats();
    if (source === 'hero' && st.lifesteal > 0) {
      const heal = Math.round(dmg * (st.lifesteal / 100));
      if (heal > 0) this.heroHp = Math.min(this.heroMaxHp, this.heroHp + heal);
    }

    this.floaters.push({
      x: 0.69 + (Math.random() - 0.5) * 0.07,
      y: 0.44 + (Math.random() - 0.5) * 0.06,
      text: (isCrit ? 'CRIT ' : '') + dmg.toLocaleString('en-US'),
      color: isCrit ? '#fbbf24' : (source === 'spirit' ? '#7dd3fc' : '#ffffff'),
      life: 0.85,
      maxLife: 0.85,
      scale: isCrit ? 1.28 : 0.96,
    });

    this._spawnParticles(0.69, 0.56, isCrit ? '#fbbf24' : this.enemy.color, isCrit ? 14 : 7, isCrit ? 0.34 : 0.22);
    if (isCrit) this.shake = Math.max(this.shake, 0.2);

    if (this.enemy.hp <= 0) {
      this._onEnemyKilled();
    }
  }

  _onEnemyKilled() {
    const e = this.enemy;
    const spirit = this.getSpirit();
    const greed = 1 + (this.talents.greed || 0) * 0.15 + (spirit.id === 'astral_fox' ? 0.18 : 0);
    const frenzy = this.isFrenzyActive() ? 2 : 1;

    const goldDrop = Math.round((14 + this.stage * 9.5) * (e.isBoss ? 3.8 : 1) * greed * frenzy);
    const xpDrop = Math.round((16 + this.stage * 6.5) * (e.isBoss ? 3.2 : 1));
    this.gold += goldDrop;
    this.addXp(xpDrop);
    this.stats.monstersSlain += 1;

    // Keys drop steadily so gameplay never stalls
    let keyDrop = e.isBoss ? (e.isRealmBoss ? 8 : 4) : (Math.random() < (0.58 + (this.talents.keyfind || 0) * 0.06) ? 1 : 0);
    if (Math.random() < (this.talents.keyfind || 0) * 0.10) keyDrop += 1;
    if (keyDrop > 0) this.keys += keyDrop;
    if (e.isBoss) {
      const gemDrop = e.isRealmBoss ? 25 : 8;
      this.gems += gemDrop;
      this.stats.bossesSlain += 1;
      this.bossBoostActive = false;
    }

    this._spawnParticles(0.69, 0.56, e.accent, e.isBoss ? 32 : 16, e.isBoss ? 0.45 : 0.28);
    this.floaters.push({
      x: 0.69, y: 0.36,
      text: `+${goldDrop}G${keyDrop ? ` +${keyDrop} Key` : ''}`,
      color: '#fde047', life: 1.1, maxLife: 1.1, scale: 1.05,
    });

    sound.playKill(e.isBoss);
    if (e.isBoss) {
      this.shake = 0.4;
      this.stage += 1;
      if (this.stage > this.maxStage) this.maxStage = this.stage;
      this.subWave = 1;
      this._recalcHeroMax(true);
      this.emit('bossCleared', { stage: this.stage - 1, isRealmBoss: e.isRealmBoss });
    } else if (!this.farmMode) {
      this.subWave += 1;
      // Heal 28% between waves
      this.heroHp = Math.min(this.heroMaxHp, this.heroHp + Math.round(this.heroMaxHp * 0.28));
    } else {
      this.heroHp = Math.min(this.heroMaxHp, this.heroHp + Math.round(this.heroMaxHp * 0.35));
    }

    this.enemy = null;
    this.spawnDelay = e.isBoss ? 0.85 : 0.42;
    this.dirty = true;
  }

  update(dt) {
    if (this.paused) return;
    const speedMul = this.isFrenzyActive() ? 2.0 : 1.0;
    const simDt = Math.min(0.1, dt) * speedMul;
    this.time += simDt;

    // Check vault upgrade completion
    if (this.vaultUpgradingUntil && Date.now() >= this.vaultUpgradingUntil) {
      this.vaultUpgradingUntil = 0;
      this.vaultLevel = Math.min(VAULT_LEVELS.length, this.vaultLevel + 1);
      sound.playLevelUp();
      this.dirty = true;
      this.emit('toast', `Vault Upgraded to Level ${this.vaultLevel}!`);
    }

    // Passive key drip (1 free key every 12s so idle never hard-locks)
    this.keyRegenTimer += dt;
    if (this.keyRegenTimer >= 12) {
      this.keyRegenTimer -= 12;
      this.keys += 1;
      this.dirty = true;
    }

    // Auto-open chest loop
    if (this.autoOpen) {
      this.autoTimer += dt;
      if (this.autoTimer >= 0.42) {
        this.autoTimer = 0;
        if (this.pendingItem) {
          const cur = this.gear[this.pendingItem.slot];
          const curP = cur ? cur.power : 0;
          const isUpgrade = this.pendingItem.power > curP;
          const isHighRarity = this.pendingItem.rarity >= this.autoMinRarity;
          if (isUpgrade && isHighRarity) {
            // Stop and highlight juicy upgrade for player!
            this.autoOpen = false;
            this.emit('autoStopped', this.pendingItem);
          } else if (isUpgrade) {
            this.equipPending();
          } else {
            this.salvagePending();
          }
        } else if (this.keys > 0) {
          this.openChest();
        } else {
          this.autoOpen = false;
          this.emit('autoStopped', null);
        }
      }
    }

    // Decay animations
    this.heroSwingAnim = Math.max(0, this.heroSwingAnim - simDt * 4.5);
    this.heroHitFlash = Math.max(0, this.heroHitFlash - simDt * 5.0);
    this.heroLunge = Math.max(0, this.heroLunge - simDt * 6.0);
    this.enemyHitFlash = Math.max(0, this.enemyHitFlash - simDt * 5.0);
    this.enemyLunge = Math.max(0, this.enemyLunge - simDt * 6.0);
    this.shake = Math.max(0, this.shake - dt * 1.8);
    this.chestBounce = Math.max(0, this.chestBounce - dt * 3.2);

    // Update particles & floaters
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 0.45 * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const f = this.floaters[i];
      f.y -= 0.08 * dt;
      f.life -= dt;
      if (f.life <= 0) this.floaters.splice(i, 1);
    }
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      const s = this.slashes[i];
      s.life -= dt;
      if (s.life <= 0) this.slashes.splice(i, 1);
    }
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.t += simDt * 2.8;
      if (pr.t >= 1) {
        this._dealDamageToEnemy(pr.dmg, pr.isCrit, 'spirit');
        this.projectiles.splice(i, 1);
      }
    }

    // Spawn enemy if needed
    if (!this.enemy) {
      this.spawnDelay -= simDt;
      if (this.spawnDelay <= 0) this._spawnEnemy();
      return;
    }

    if (this.enemy.spawnAnim > 0) {
      this.enemy.spawnAnim = Math.max(0, this.enemy.spawnAnim - simDt * 3.5);
    }

    const st = this.getHeroStats();
    const spirit = this.getSpirit();

    // Hero attack
    this.heroAtkCd -= simDt;
    if (this.heroAtkCd <= 0 && this.enemy) {
      this.heroAtkCd = Math.max(0.28, 1.05 / st.spd);
      this.heroSwingAnim = 1.0;
      this.heroLunge = 1.0;
      const isCrit = Math.random() * 100 < st.crit;
      const dmg = st.atk * (isCrit ? st.critDmg / 100 : 1.0) * (0.94 + Math.random() * 0.12);
      const wRarity = this.gear.weapon ? this.gear.weapon.rarity : 0;
      this.slashes.push({
        x: 0.65, y: 0.56,
        color: isCrit ? '#fbbf24' : RARITIES[wRarity].color,
        life: 0.24, maxLife: 0.24, crit: isCrit,
      });
      sound.playSlash(isCrit);
      this._dealDamageToEnemy(dmg, isCrit, 'hero');
    }

    // Spirit attack
    this.spiritCd -= simDt;
    if (this.spiritCd <= 0 && this.enemy) {
      this.spiritCd = spirit.interval;
      const isCrit = Math.random() * 100 < st.crit * 0.8;
      const dmg = st.atk * spirit.atkRatio * (isCrit ? st.critDmg / 100 : 1.0);
      this.projectiles.push({
        x0: 0.20, y0: 0.34, x1: 0.69, y1: 0.54, t: 0,
        color: spirit.color, dmg, isCrit,
      });
      if (spirit.id === 'solar_seraph') {
        this.heroHp = Math.min(this.heroMaxHp, this.heroHp + Math.round(this.heroMaxHp * 0.04));
      }
    }

    // Enemy attack
    if (this.enemy && this.enemy.hp > 0) {
      const chillMul = spirit.id === 'frost_owl' ? 0.85 : 1.0;
      this.enemyAtkCd -= simDt * chillMul;
      if (this.enemyAtkCd <= 0) {
        this.enemyAtkCd = this.enemy.atkInterval;
        this.enemyLunge = 1.0;
        if (Math.random() * 100 < st.dodge) {
          this.floaters.push({ x: 0.31, y: 0.44, text: 'DODGE', color: '#38bdf8', life: 0.75, maxLife: 0.75, scale: 0.92 });
        } else {
          const mit = 100 / (100 + st.def * 4.0);
          const taken = Math.max(1, Math.round(this.enemy.atk * mit * (0.92 + Math.random() * 0.16)));
          this.heroHp -= taken;
          this.heroHitFlash = 1.0;
          sound.playHit();
          this.floaters.push({ x: 0.31, y: 0.46, text: `-${taken}`, color: '#fb7185', life: 0.75, maxLife: 0.75, scale: 0.92 });
          if (st.thorns > 0 && this.enemy) {
            const refl = Math.max(1, Math.round(taken * (st.thorns / 100)));
            this._dealDamageToEnemy(refl, false, 'thorns');
          }
          if (this.heroHp <= 0) {
            this._onHeroDefeated();
          }
        }
      }
    }
  }

  _onHeroDefeated() {
    const wasBoss = this.enemy && this.enemy.isBoss;
    sound.playDefeat();
    this.bossBoostActive = false;
    this.farmMode = true; // Drop smoothly to farming normal mobs on this stage
    this.subWave = 1;
    this._recalcHeroMax(true);
    this.enemy = null;
    this.spawnDelay = 0.65;
    this.dirty = true;
    this.emit('heroDefeated', { wasBoss, stage: this.stage });
  }
}
