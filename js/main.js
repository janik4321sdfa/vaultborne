// Vaultborne: UI controller, icons, modals and game loop.

import {
  RARITIES, SLOTS, VAULT_LEVELS, TALENTS, SPIRITS,
  DAILY_REWARDS, QUESTS, fmtNum,
} from './config.js';
import { VaultborneGame } from './game.js';
import { ArenaRenderer } from './renderer.js';
import { sdk } from './sdk.js';
import { sound } from './audio.js';

const INK = '#1b1236';

// ---------- Icons ----------
const ICON = {
  gold: `<svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="#ffc12e" stroke="${INK}" stroke-width="2"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="#e08a00" stroke-width="2"/></svg>`,
  gem: `<svg class="ico" viewBox="0 0 24 24"><path d="M6 3h12l4 6-10 13L2 9z" fill="#c77dff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></svg>`,
  key: `<svg class="ico" viewBox="0 0 24 24"><circle cx="7.5" cy="12" r="5" fill="#5ee08a" stroke="${INK}" stroke-width="2"/><circle cx="7.5" cy="12" r="1.8" fill="${INK}"/><path d="M12.5 10h9v4h-2v3h-3v-3h-4z" fill="#5ee08a" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></svg>`,
  power: `<svg class="ico" viewBox="0 0 24 24"><path d="M13.5 1.5L4 13.5h6.5l-1.5 9 9.5-12.5H12l1.5-8.5z" fill="#ffd23f" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></svg>`,
  play: `<svg class="ico" viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="4" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M10 8.5v7l6-3.5z" fill="${INK}"/></svg>`,
  sword: `<svg class="ico" viewBox="0 0 24 24"><path d="M19 2.5h2.5V5L10 16.5 7.5 14z" fill="#e8ecff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M5 12.5l6.5 6.5M7 19l-2.5 2.5-2-2L5 17" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><path d="M5 12.5l6.5 6.5" stroke="#ffc12e" stroke-width="1.4"/></svg>`,
  heart: `<svg class="ico" viewBox="0 0 24 24"><path d="M12 21s-8.5-5.2-8.5-11.2C3.5 6.6 5.8 4.5 8.4 4.5c1.6 0 2.8.8 3.6 2 .8-1.2 2-2 3.6-2 2.6 0 4.9 2.1 4.9 5.3C20.5 15.8 12 21 12 21z" fill="#ff5d73" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></svg>`,
  shield: `<svg class="ico" viewBox="0 0 24 24"><path d="M12 2.5l8 3v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10v-6z" fill="#4aa8ff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></svg>`,
  lock: `<svg class="ico" viewBox="0 0 24 24"><rect x="4.5" y="10.5" width="15" height="11" rx="2.5" fill="#b9b3d9" stroke="${INK}" stroke-width="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" fill="none" stroke="${INK}" stroke-width="2.4"/></svg>`,
  check: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#3fc46b" stroke="${INK}" stroke-width="2"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  up: `<svg viewBox="0 0 32 32"><path d="M16 3l12 13h-7v13H11V16H4z" fill="#3fc46b" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/></svg>`,
  down: `<svg viewBox="0 0 32 32"><path d="M16 29L4 16h7V3h10v13h7z" fill="#ff5d73" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/></svg>`,
  same: `<svg viewBox="0 0 32 32"><path d="M4 16h22M19 9l7 7-7 7" fill="none" stroke="#d9d2ff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  pointLeft: `<svg viewBox="0 0 32 32"><path d="M3 16l12-12v7h14v10H15v7z" fill="#ffc533" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/></svg>`,
  skull: `<svg viewBox="0 0 24 24"><path d="M12 3c-4.7 0-8 3.2-8 7.4 0 2.5 1.2 4.2 3 5.2V19h10v-3.4c1.8-1 3-2.7 3-5.2C20 6.2 16.7 3 12 3z" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="9" cy="11" r="2" fill="${INK}"/><circle cx="15" cy="11" r="2" fill="${INK}"/></svg>`,
  soundOn: `<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#fff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  soundOff: `<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#b9b3d9" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M16 9l5 6M21 9l-5 6" stroke="#ff5d73" stroke-width="2.6" stroke-linecap="round"/></svg>`,
  gift: `<svg viewBox="0 0 24 24"><rect x="3" y="9" width="18" height="12" rx="2" fill="#ff5d73" stroke="${INK}" stroke-width="2"/><rect x="2" y="6" width="20" height="5" rx="1.5" fill="#ff8597" stroke="${INK}" stroke-width="2"/><path d="M12 6v15" stroke="#ffd23f" stroke-width="3"/></svg>`,
  chestSmall: `<svg viewBox="0 0 32 32"><path d="M4 14h24v14H4z" fill="#c4662a" stroke="${INK}" stroke-width="2.4"/><path d="M4 14c0-6 5-10 12-10s12 4 12 10z" fill="#e8893a" stroke="${INK}" stroke-width="2.4"/><rect x="13" y="12" width="6" height="7" rx="1.5" fill="#ffd23f" stroke="${INK}" stroke-width="2"/></svg>`,
  monster: `<svg viewBox="0 0 24 24"><path d="M4 20V11a8 8 0 0 1 16 0v9l-2.7-2-2.6 2-2.7-2-2.7 2-2.6-2z" fill="#7fd36b" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><circle cx="9" cy="11" r="2" fill="#fff" stroke="${INK}" stroke-width="1.4"/><circle cx="15" cy="11" r="2" fill="#fff" stroke="${INK}" stroke-width="1.4"/></svg>`,
  flag: `<svg viewBox="0 0 24 24"><path d="M5 22V3" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><path d="M6 4h12l-3 4 3 4H6z" fill="#4aa8ff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></svg>`,
};

// Gear slot icons: white shapes with dark outline, placed on a rarity colored tile.
const SLOT_SVG = {
  weapon: `<svg viewBox="0 0 40 40"><path d="M30 4h6v6L16 30l-6-6z" fill="#fff" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M7 21l12 12" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M7 21l12 12" stroke="#ffc533" stroke-width="2.4" stroke-linecap="round"/><path d="M10 30l-5 5" stroke="${INK}" stroke-width="5" stroke-linecap="round"/></svg>`,
  helm: `<svg viewBox="0 0 40 40"><path d="M20 5C11 5 6 11 6 20v10l6 4h16l6-4V20c0-9-5-15-14-15z" fill="#fff" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M12 20h16v5H12z" fill="${INK}"/><path d="M20 5v8" stroke="${INK}" stroke-width="2.4"/></svg>`,
  armor: `<svg viewBox="0 0 40 40"><path d="M12 5l8 4 8-4 8 7-5 6v17H9V18l-5-6z" fill="#fff" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M20 15l4 5-4 5-4-5z" fill="#ffc533" stroke="${INK}" stroke-width="2"/></svg>`,
  boots: `<svg viewBox="0 0 40 40"><path d="M11 5h11v17l10 4v8H9V5z" fill="#fff" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M9 29h23" stroke="${INK}" stroke-width="2.4"/></svg>`,
  ring: `<svg viewBox="0 0 40 40"><circle cx="20" cy="24" r="10" fill="none" stroke="${INK}" stroke-width="8"/><circle cx="20" cy="24" r="10" fill="none" stroke="#fff" stroke-width="4"/><path d="M20 4l6 6-6 5-6-5z" fill="#ffc533" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/></svg>`,
  relic: `<svg viewBox="0 0 40 40"><path d="M20 3l12 17-12 17L8 20z" fill="#fff" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><circle cx="20" cy="20" r="5" fill="#ffc533" stroke="${INK}" stroke-width="2"/></svg>`,
};

const CHEST_SVG = `<svg viewBox="0 0 120 96">
  <ellipse cx="60" cy="90" rx="46" ry="5" fill="rgba(27,18,54,.35)"/>
  <path d="M10 40h100v46a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6z" fill="#b4561f" stroke="${INK}" stroke-width="5"/>
  <path d="M10 42C10 20 30 8 60 8s50 12 50 34z" fill="#e07a2c" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M10 40h100v10H10z" fill="#ffc533" stroke="${INK}" stroke-width="5"/>
  <path d="M26 10v82M94 10v82" stroke="${INK}" stroke-width="5"/>
  <path d="M26 12v78M94 12v78" stroke="#ffc533" stroke-width="2"/>
  <rect x="48" y="34" width="24" height="26" rx="6" fill="#ffd23f" stroke="${INK}" stroke-width="5"/>
  <path d="M60 43v8" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
  <path d="M30 22c8-6 20-9 30-9" stroke="#ffd9a8" stroke-width="4" stroke-linecap="round" fill="none" opacity=".7"/>
</svg>`;

// Short, plain words for players aged 8 and up.
const TALENT_TEXT = {
  might: { name: 'Attack', desc: 'Hit harder', icon: ICON.sword },
  vitality: { name: 'Health', desc: 'More health', icon: ICON.heart },
  haste: { name: 'Speed', desc: 'Attack faster', icon: `<svg class="ico" viewBox="0 0 24 24"><path d="M3 12h9M5 7h8M5 17h8" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M14 4l7 8-7 8z" fill="#4aa8ff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></svg>` },
  crit: { name: 'Lucky hits', desc: 'More big hits', icon: `<svg class="ico" viewBox="0 0 24 24"><path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 16.9l-6.1 3.5 1.5-6.8L2.2 9l6.9-.7z" fill="#ffd23f" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></svg>` },
  greed: { name: 'Gold', desc: 'Get more gold', icon: ICON.gold },
  keyfind: { name: 'Keys', desc: 'Find more keys', icon: ICON.key },
};

const SPIRIT_TEXT = {
  ember_wisp: 'Shoots fire',
  frost_owl: 'Freezes monsters',
  volt_drake: 'Shoots lightning',
  astral_fox: 'Brings more gold',
  solar_seraph: 'Heals your hero',
};

const QUEST_ICON = {
  q_chests: ICON.chestSmall,
  q_kills: ICON.monster,
  q_stages: ICON.flag,
  q_vault: ICON.up,
};

const SLOT_NAME = { weapon: 'Sword', helm: 'Helmet', armor: 'Armor', boots: 'Boots', ring: 'Ring', relic: 'Gem' };

const game = new VaultborneGame();
let renderer = null;
let activeTab = 'vault';
let lastSaveTs = 0;
let toastTimer = null;
let gameplayActive = false;
let lastGearSig = '';

const $ = (id) => document.getElementById(id);

function showToast(msg) {
  const el = $('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

function formatTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

function rarityOf(item) {
  return item ? RARITIES[item.rarity] || RARITIES[0] : null;
}

function tileStyle(r) {
  if (!r) return '';
  return `background:linear-gradient(180deg, ${r.color} 0%, ${r.bg} 100%);`;
}

// ---------- Top bar and arena overlay ----------
function renderTopBar() {
  const st = game.getHeroStats();
  const realm = game.getRealm();
  $('stat-level').textContent = game.level;
  $('stat-xp-bar').style.width = `${Math.min(100, (game.xp / Math.max(1, game.xpForNextLevel())) * 100)}%`;
  $('stat-power').textContent = fmtNum(st.power);
  $('stat-gold').textContent = fmtNum(game.gold);
  $('stat-gems').textContent = fmtNum(game.gems);
  $('stat-keys').textContent = fmtNum(game.keys);

  $('arena-stage').innerHTML = `Stage ${game.stage} <span class="realm">${realm.name}</span>`;

  const dots = $('stage-dots');
  if (game.farmMode) {
    dots.innerHTML = `<span class="farm-note">Boss is too strong. Get better gear!</span>`;
  } else {
    let html = '';
    for (let i = 1; i <= 3; i++) {
      const cls = i < game.subWave ? 'done' : (i === game.subWave ? 'now' : '');
      html += `<span class="sdot ${cls}"></span>`;
    }
    html += `<span class="sdot boss ${game.subWave >= 4 ? 'now' : ''}">${ICON.skull}</span>`;
    dots.innerHTML = html;
  }

  $('btn-challenge-boss').style.display = game.farmMode ? 'inline-flex' : 'none';

  const frenzyBtn = $('btn-frenzy');
  if (game.isFrenzyActive()) {
    frenzyBtn.style.display = 'inline-flex';
    frenzyBtn.disabled = true;
    frenzyBtn.innerHTML = `2x ${formatTime(game.frenzySecondsLeft())}`;
  } else {
    frenzyBtn.disabled = false;
    frenzyBtn.innerHTML = `2x Speed ${ICON.play}`;
    frenzyBtn.style.display = sdk.isRewardedAvailable() ? 'inline-flex' : 'none';
  }

  $('btn-daily').classList.toggle('has-dot', game.canClaimDaily());
  $('tab-quests').classList.toggle('has-dot', game.hasAnyClaimableQuest());
  const anyTalent = TALENTS.some((t) => (game.talents[t.id] || 0) < t.maxRank && game.gold >= game.getTalentCost(t.id));
  document.querySelector('.tab-btn[data-tab="talents"]').classList.toggle('has-dot', anyTalent && activeTab !== 'talents');
  $('btn-mute').innerHTML = sound.isMuted() ? ICON.soundOff : ICON.soundOn;
}

// ---------- Chest tab ----------
function renderGearGrid() {
  const sig = SLOTS.map((s) => (game.gear[s.id] ? game.gear[s.id].id : '-')).join('|');
  const changedSlot = lastGearSig ? SLOTS.find((s, i) => sig.split('|')[i] !== lastGearSig.split('|')[i]) : null;
  if (sig === lastGearSig) return;
  lastGearSig = sig;

  $('gear-grid').innerHTML = SLOTS.map((slot) => {
    const it = game.gear[slot.id];
    const r = rarityOf(it);
    const flash = changedSlot && changedSlot.id === slot.id ? 'flash' : '';
    return `<div class="gear-slot ${it ? '' : 'empty'} ${flash}" data-slot="${slot.id}" style="${tileStyle(r)}" title="${SLOT_NAME[slot.id]}">
      ${SLOT_SVG[slot.id]}
      ${it ? `<span class="lv">${fmtNum(it.power)}</span>` : ''}
    </div>`;
  }).join('');

  $('gear-grid').querySelectorAll('.gear-slot').forEach((el) => {
    el.onclick = () => showItemInfo(el.dataset.slot);
  });
}

function renderStatsStrip() {
  const st = game.getHeroStats();
  $('stats-strip').innerHTML = `
    <span class="hstat" title="Attack">${ICON.sword}${fmtNum(st.atk)}</span>
    <span class="hstat" title="Health">${ICON.heart}${fmtNum(st.hp)}</span>
    <span class="hstat" title="Armor">${ICON.shield}${fmtNum(st.def)}</span>`;
}

function renderPendingCompare() {
  const box = $('compare-card');
  const item = game.pendingItem;
  if (!item) {
    const first = game.onboardingStep === 0;
    box.innerHTML = `
      <div class="item-empty">
        ${ICON.pointLeft}
        <div>
          <div class="ie-big">${first ? 'Tap the chest!' : 'Open a chest'}</div>
          <div class="ie-small">You get new gear. Keep the stronger one.</div>
        </div>
      </div>`;
    return;
  }

  const r = rarityOf(item);
  const cur = game.gear[item.slot];
  const curPower = cur ? cur.power : 0;
  const delta = item.power - curPower;
  const isUp = delta > 0;
  const isSame = delta === 0;
  const sell = game.salvageValue(item);
  const arrow = isUp ? ICON.up : (isSame ? ICON.same : ICON.down);

  box.innerHTML = `
    <div class="cmp-name" style="color:${r.color}">${r.name} ${SLOT_NAME[item.slot]}<small style="color:#d9d2ff">${item.name}</small></div>
    <div class="cmp">
      <div class="cmp-tile">
        <div class="cmp-tag">You have</div>
        <div class="cmp-icon ${cur ? '' : 'none'}" style="${tileStyle(rarityOf(cur))}">${SLOT_SVG[item.slot]}</div>
        <div class="cmp-power">${ICON.power}${cur ? fmtNum(curPower) : '0'}</div>
      </div>
      <div class="cmp-arrow">${arrow}</div>
      <div class="cmp-tile">
        <div class="cmp-tag new">New</div>
        <div class="cmp-icon" style="${tileStyle(r)}">${SLOT_SVG[item.slot]}</div>
        <div class="cmp-power">${ICON.power}${fmtNum(item.power)}</div>
      </div>
    </div>
    <div class="verdict ${isUp ? 'up' : 'dn'}">${isUp ? `Stronger! +${fmtNum(delta)}` : (isSame ? 'Same power' : 'Weaker')}</div>
    <div class="cmp-actions">
      <button id="btn-equip" class="btn ${isUp ? 'btn-green pick' : 'btn-gray'}">Equip</button>
      <button id="btn-salvage" class="btn ${!isUp ? 'btn-yellow pick' : 'btn-gray'}">Sell ${ICON.gold}${fmtNum(sell.gold)}</button>
    </div>`;

  $('btn-equip').onclick = () => { markInteracted(); game.equipPending(); refreshUI(); };
  $('btn-salvage').onclick = () => { markInteracted(); game.salvagePending(); refreshUI(); };
}

function renderVaultControls() {
  const chestBtn = $('btn-open-chest');
  const nextV = game.getNextVaultDef();

  if (!$('chest-art').firstChild) $('chest-art').innerHTML = CHEST_SVG;
  const hasKeys = game.keys >= 1;
  chestBtn.disabled = !!game.pendingItem;
  chestBtn.classList.toggle('highlight-onboard', game.onboardingStep === 0 && !game.pendingItem);
  chestBtn.querySelector('.chest-label').textContent = hasKeys ? 'OPEN' : 'NO KEYS';
  chestBtn.classList.toggle('small-label', !hasKeys);
  $('chest-key-badge').innerHTML = `${ICON.key} 1`;

  let hint = chestBtn.querySelector('.tap-hint');
  if (game.onboardingStep === 0 && !game.pendingItem) {
    if (!hint) {
      hint = document.createElement('div');
      hint.className = 'tap-hint';
      hint.textContent = 'TAP!';
      chestBtn.appendChild(hint);
    }
  } else if (hint) {
    hint.remove();
  }

  const autoBtn = $('btn-auto-open');
  autoBtn.classList.toggle('on', game.autoOpen);
  autoBtn.textContent = game.autoOpen ? 'Auto ON' : 'Auto';

  const vBox = $('vault-upgrade-box');
  if (!nextV) {
    vBox.innerHTML = `<div class="ub-title">Chest level ${game.vaultLevel} (max)</div>`;
  } else if (game.isVaultUpgrading()) {
    const left = game.vaultUpgradeSecondsLeft();
    const gemCost = Math.max(5, Math.ceil(left / 20));
    vBox.innerHTML = `
      <div class="ub-title">Upgrading ${formatTime(left)}</div>
      <div class="ub-row">
        <button id="btn-v-gem" class="btn btn-sm btn-blue" ${game.gems < gemCost ? 'disabled' : ''}>${ICON.gem}${gemCost}</button>
        ${sdk.isRewardedAvailable() ? `<button id="btn-v-ad" class="btn btn-sm btn-yellow">Now ${ICON.play}</button>` : ''}
      </div>`;
    $('btn-v-gem').onclick = () => { game.finishVaultUpgradeNow(true); refreshUI(); };
    const adBtn = $('btn-v-ad');
    if (adBtn) adBtn.onclick = async () => {
      const res = await sdk.requestAd('rewarded');
      if (res.ok) { game.finishVaultUpgradeNow(false); refreshUI(); }
    };
  } else {
    const canAfford = game.gold >= nextV.cost;
    vBox.innerHTML = `
      <div class="ub-title">Chest level ${game.vaultLevel}</div>
      <button id="btn-v-up" class="btn btn-sm ${canAfford ? 'btn-green' : 'btn-gray'}" ${!canAfford ? 'disabled' : ''} title="Better chests give stronger gear">Upgrade ${ICON.gold}${fmtNum(nextV.cost)}</button>`;
    $('btn-v-up').onclick = () => { game.startVaultUpgrade(); refreshUI(); };
  }

  const keyBar = $('key-refill-bar');
  const adLeft = game.adKeysRemainingToday();
  const adKeyAmt = 15 + Math.floor(game.vaultLevel * 2);
  const regenPct = Math.min(100, ((game.keyRegenTimer || 0) / 12) * 100);
  keyBar.innerHTML = `
    <div class="regen" title="You get 1 free key every 12 seconds">
      <span>Free ${ICON.key}</span>
      <div class="regen-track"><div class="regen-fill" style="width:${regenPct}%"></div></div>
    </div>
    ${game.gems >= 25 ? `<button id="btn-keys-gem" class="btn btn-sm btn-blue">+20 ${ICON.key} ${ICON.gem}25</button>` : ''}
    ${sdk.isRewardedAvailable() && adLeft > 0 ? `<button id="btn-keys-ad" class="btn btn-sm btn-green">+${adKeyAmt} ${ICON.key} ${ICON.play}</button>` : ''}`;
  const gemBtn = $('btn-keys-gem');
  if (gemBtn) gemBtn.onclick = () => { game.buyKeyPackWithGems(); refreshUI(); };
  const adKeyBtn = $('btn-keys-ad');
  if (adKeyBtn) adKeyBtn.onclick = async () => {
    const res = await sdk.requestAd('rewarded');
    if (res.ok) { game.grantAdKeys(); refreshUI(); }
  };
}

// ---------- Other tabs ----------
function renderSecondaryTab() {
  const panel = $('subtab-content');
  if (activeTab === 'vault') {
    $('vault-pane').style.display = 'grid';
    panel.style.display = 'none';
    return;
  }
  $('vault-pane').style.display = 'none';
  panel.style.display = 'grid';

  if (activeTab === 'talents') {
    panel.innerHTML = TALENTS.map((t) => {
      const tx = TALENT_TEXT[t.id] || { name: t.name, desc: t.desc, icon: ICON.power };
      const rank = game.talents[t.id] || 0;
      const max = rank >= t.maxRank;
      const cost = game.getTalentCost(t.id);
      const afford = !max && game.gold >= cost;
      return `
        <div class="card ${afford ? 'hot' : ''}">
          <div class="card-ico">${tx.icon}</div>
          <div class="card-text">
            <div class="card-name">${tx.name}</div>
            <div class="card-desc">${tx.desc}</div>
            <div class="bar"><div style="width:${(rank / t.maxRank) * 100}%"></div></div>
            <div class="bar-label">Level ${rank} of ${t.maxRank}</div>
          </div>
          <button class="btn btn-sm ${afford ? 'btn-green' : 'btn-gray'}" data-talent="${t.id}" ${!afford ? 'disabled' : ''}>
            ${max ? 'Max' : `${ICON.gold}${fmtNum(cost)}`}
          </button>
        </div>`;
    }).join('');
    panel.querySelectorAll('[data-talent]').forEach((b) => {
      b.onclick = () => { game.buyTalent(b.dataset.talent); sound.playClick(); refreshUI(); };
    });
  } else if (activeTab === 'spirits') {
    panel.innerHTML = SPIRITS.map((sp) => {
      const unlocked = game.maxStage >= sp.unlockStage;
      const active = game.activeSpirit === sp.id;
      const pet = `<svg viewBox="0 0 32 32"><circle cx="16" cy="17" r="11" fill="${sp.color}" stroke="${INK}" stroke-width="2.4"/><circle cx="12" cy="15" r="2.6" fill="#fff" stroke="${INK}" stroke-width="1.6"/><circle cx="20" cy="15" r="2.6" fill="#fff" stroke="${INK}" stroke-width="1.6"/><circle cx="12.4" cy="15.4" r="1.1" fill="${INK}"/><circle cx="20.4" cy="15.4" r="1.1" fill="${INK}"/><path d="M13 21c2 1.5 4 1.5 6 0" stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>`;
      return `
        <div class="card ${active ? 'hot' : ''}">
          <div class="card-ico ${unlocked ? '' : 'locked'}">${unlocked ? pet : ICON.lock}</div>
          <div class="card-text">
            <div class="card-name">${sp.name}</div>
            <div class="card-desc">${SPIRIT_TEXT[sp.id] || sp.desc}</div>
          </div>
          <button class="btn btn-sm ${active ? 'btn-gray' : (unlocked ? 'btn-blue' : 'btn-gray')}" data-spirit="${sp.id}" ${!unlocked || active ? 'disabled' : ''}>
            ${active ? 'With you' : (unlocked ? 'Pick' : `Stage ${sp.unlockStage}`)}
          </button>
        </div>`;
    }).join('');
    panel.querySelectorAll('[data-spirit]').forEach((b) => {
      b.onclick = () => { game.selectSpirit(b.dataset.spirit); sound.playClick(); refreshUI(); };
    });
  } else if (activeTab === 'quests') {
    panel.innerHTML = QUESTS.map((q) => {
      const p = game.getQuestProgress(q);
      const mult = 1 + p.tier * 0.45;
      const rk = Math.round(q.rewardKeys * mult);
      const rg = Math.round(q.rewardGems * mult);
      const cur = Math.min(p.current, p.target);
      return `
        <div class="card ${p.claimable ? 'hot' : ''}">
          <div class="card-ico">${QUEST_ICON[q.id] || ICON.check}</div>
          <div class="card-text">
            <div class="card-name">${q.title}</div>
            <div class="bar"><div style="width:${(cur / Math.max(1, p.target)) * 100}%"></div></div>
            <div class="bar-label"><span>${fmtNum(cur)} / ${fmtNum(p.target)}</span><span>${ICON.key}${rk} ${ICON.gem}${rg}</span></div>
          </div>
          <button class="btn btn-sm ${p.claimable ? 'btn-yellow' : 'btn-gray'}" data-quest="${q.id}" ${!p.claimable ? 'disabled' : ''}>
            ${p.done ? 'Done' : (p.claimable ? 'Get' : 'Go!')}
          </button>
        </div>`;
    }).join('');
    panel.querySelectorAll('[data-quest]').forEach((b) => {
      b.onclick = () => { game.claimQuest(b.dataset.quest); refreshUI(); };
    });
  }
}

// ---------- Modals ----------
function openModal(title, bodyHtml) {
  $('modal-title').textContent = title;
  $('modal-body').innerHTML = bodyHtml;
  $('modal-backdrop').classList.add('open');
  game.paused = true;
}

function closeModal() {
  $('modal-backdrop').classList.remove('open');
  game.paused = false;
}

function showItemInfo(slotId) {
  const it = game.gear[slotId];
  if (!it) {
    openModal(SLOT_NAME[slotId], `
      <div class="info-row"><div class="cmp-icon none">${SLOT_SVG[slotId]}</div></div>
      <p class="modal-p">Nothing here yet. Open chests to find one!</p>
      <div class="modal-actions"><button id="m-ok" class="btn btn-green">OK</button></div>`);
  } else {
    const r = rarityOf(it);
    openModal(`${r.name} ${SLOT_NAME[slotId]}`, `
      <div class="info-row">
        <div class="cmp-icon" style="${tileStyle(r)}">${SLOT_SVG[slotId]}</div>
        <div>
          <div class="cmp-name" style="text-align:left;color:${r.color}">${it.name}</div>
          <div class="cmp-power" style="font-size:1.4rem">${ICON.power}${fmtNum(it.power)}</div>
        </div>
      </div>
      <div class="info-stats">
        ${it.atk ? `<span class="reward">${ICON.sword}+${fmtNum(it.atk)}</span>` : ''}
        ${it.hp ? `<span class="reward">${ICON.heart}+${fmtNum(it.hp)}</span>` : ''}
        ${it.def ? `<span class="reward">${ICON.shield}+${fmtNum(it.def)}</span>` : ''}
      </div>
      <div class="modal-actions"><button id="m-ok" class="btn btn-green">OK</button></div>`);
  }
  $('m-ok').onclick = closeModal;
}

function showDailyModal() {
  const can = game.canClaimDaily();
  const curIdx = game.dailyStreak % DAILY_REWARDS.length;
  const cells = DAILY_REWARDS.map((r, i) => {
    const claimed = i < curIdx || (!can && i === curIdx);
    const today = can && i === curIdx;
    return `
      <div class="daily-cell ${today ? 'today' : ''} ${claimed ? 'claimed' : ''}">
        <div class="d-day">Day ${r.day}</div>
        ${i === DAILY_REWARDS.length - 1 ? ICON.gift : ICON.key}
        <div>${r.keys}</div>
        ${claimed ? `<span class="check">${ICON.check}</span>` : ''}
      </div>`;
  }).join('');
  openModal('Daily gift', `
    <p class="modal-p">Come back every day for more keys!</p>
    <div class="daily-grid">${cells}</div>
    <div class="modal-actions">
      <button id="m-claim-daily" class="btn btn-green" ${!can ? 'disabled' : ''}>${can ? 'Get gift' : 'Come back tomorrow'}</button>
    </div>`);
  $('m-claim-daily').onclick = () => {
    if (game.claimDaily()) {
      sdk.happytime();
      closeModal();
      refreshUI();
    }
  };
}

function showOfflineModal() {
  const rep = game.offlineReport;
  if (!rep) return;
  openModal('Welcome back!', `
    <p class="modal-p">Your hero kept fighting while you were away.</p>
    <div class="reward-row">
      <span class="reward">${ICON.gold}+${fmtNum(rep.gold)}</span>
      <span class="reward">${ICON.key}+${fmtNum(rep.keys)}</span>
    </div>
    <div class="modal-actions">
      <button id="m-off-1x" class="btn btn-green">Collect</button>
      ${sdk.isRewardedAvailable() ? `<button id="m-off-2x" class="btn btn-yellow">Get 2x ${ICON.play}</button>` : ''}
    </div>`);
  $('m-off-1x').onclick = () => { game.claimOffline(false); closeModal(); refreshUI(); };
  const b2 = $('m-off-2x');
  if (b2) b2.onclick = async () => {
    const res = await sdk.requestAd('rewarded');
    if (res.ok) { game.claimOffline(true); closeModal(); refreshUI(); }
  };
}

function showBossDefeatOffer() {
  if (!sdk.isRewardedAvailable()) {
    showToast('Boss is too strong. Get better gear!');
    return;
  }
  openModal('The boss won', `
    <p class="modal-p">Open chests to get stronger gear. Or try again now with extra attack.</p>
    <div class="modal-actions">
      <button id="m-farm" class="btn btn-gray">Get stronger</button>
      <button id="m-rematch" class="btn btn-yellow">Try again ${ICON.sword}+30% ${ICON.play}</button>
    </div>`);
  $('m-farm').onclick = closeModal;
  $('m-rematch').onclick = async () => {
    const res = await sdk.requestAd('rewarded');
    if (res.ok) {
      game.bossBoostActive = true;
      game.challengeBossNow();
      closeModal();
      refreshUI();
    }
  };
}

function refreshUI() {
  renderTopBar();
  if (activeTab === 'vault') {
    renderGearGrid();
    renderStatsStrip();
    renderPendingCompare();
    renderVaultControls();
  }
  renderSecondaryTab();
}

function markInteracted() {
  sound.ensure();
  if (!gameplayActive) {
    gameplayActive = true;
    sdk.gameplayStart();
  }
}

function bindEvents() {
  $('btn-open-chest').onclick = () => {
    markInteracted();
    const res = game.openChest();
    if (!res.ok && res.reason === 'no_keys') {
      showToast('No keys. A free key comes soon!');
    } else if (res.ok) {
      const btn = $('btn-open-chest');
      btn.classList.remove('bounce');
      void btn.offsetWidth;
      btn.classList.add('bounce');
    }
    refreshUI();
  };

  $('btn-auto-open').onclick = () => {
    markInteracted();
    if (game.keys < 1 && !game.pendingItem && !game.autoOpen) {
      showToast('No keys left.');
      return;
    }
    game.autoOpen = !game.autoOpen;
    if (game.autoOpen) showToast('Auto keeps the stronger gear');
    sound.playClick();
    refreshUI();
  };

  $('btn-challenge-boss').onclick = () => {
    markInteracted();
    game.challengeBossNow();
    refreshUI();
  };

  $('btn-frenzy').onclick = async () => {
    markInteracted();
    if (game.isFrenzyActive()) return;
    const res = await sdk.requestAd('rewarded');
    if (res.ok) {
      game.activateFrenzy(180);
      refreshUI();
    }
  };

  $('btn-daily').onclick = () => { markInteracted(); showDailyModal(); };

  $('btn-mute').onclick = () => {
    sound.setUserMuted(!sound.userMuted);
    refreshUI();
  };

  $('modal-close-x').onclick = closeModal;
  $('modal-backdrop').onclick = (e) => {
    if (e.target === $('modal-backdrop')) closeModal();
  };

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.onclick = () => {
      markInteracted();
      activeTab = btn.dataset.tab;
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
      lastGearSig = '';
      sound.playClick();
      refreshUI();
    };
  });

  // Keyboard shortcuts. Escape and Ctrl+W stay free for the host page.
  window.addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if ($('modal-backdrop').classList.contains('open')) return;
    const k = e.key.toLowerCase();
    if (k === ' ' || k === 'enter') {
      e.preventDefault();
      markInteracted();
      if (game.pendingItem) {
        const cur = game.gear[game.pendingItem.slot];
        if (!cur || game.pendingItem.power > cur.power) game.equipPending();
        else game.salvagePending();
      } else {
        game.openChest();
      }
      refreshUI();
    } else if (k === 'e' && game.pendingItem) {
      markInteracted();
      game.equipPending();
      refreshUI();
    } else if (k === 'q' && game.pendingItem) {
      markInteracted();
      game.salvagePending();
      refreshUI();
    }
  });

  game.onEvent = (type, payload) => {
    if (type === 'toast') showToast(payload);
    else if (type === 'bossCleared') {
      if (payload.isRealmBoss) sdk.happytime();
      showToast('Boss defeated!');
    } else if (type === 'rareDrop') {
      sdk.happytime();
      showToast(`${RARITIES[payload.rarity].name}!`);
    } else if (type === 'heroDefeated' && payload.wasBoss) {
      showBossDefeatOffer();
    } else if (type === 'autoStopped' && payload) {
      showToast(`Auto stopped. You found a ${RARITIES[payload.rarity].name} item!`);
    }
  };
}

async function boot() {
  await sdk.init();
  sound.setSdkMuted(sdk.isMuted());
  sdk.onMuteChange((m) => {
    sound.setSdkMuted(m);
    refreshUI();
  });
  sdk.onPauseChange((paused) => {
    game.paused = paused;
    if (paused) sdk.gameplayStop();
    else if (gameplayActive) sdk.gameplayStart();
  });

  const saved = await sdk.loadData();
  if (saved) game.importSave(saved);

  const canvas = $('arena-canvas');
  renderer = new ArenaRenderer(canvas, game);
  renderer.resize();
  window.addEventListener('resize', () => renderer.resize());

  bindEvents();
  refreshUI();

  if (game.offlineReport) showOfflineModal();

  // Debug hook for automated QA.
  window.__VB = { game, sdk, renderer, refreshUI };
  sdk.sendGameReady?.();

  // Idle game: the hero fights right away, so gameplay starts at load.
  gameplayActive = true;
  sdk.gameplayStart();

  let last = performance.now();
  let uiAccum = 0;

  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    game.update(dt);
    renderer.render();

    uiAccum += dt;
    if (uiAccum >= 0.16) {
      uiAccum = 0;
      if (game.dirty || game.isFrenzyActive() || game.isVaultUpgrading() || activeTab === 'vault') {
        game.dirty = false;
        refreshUI();
      }
      if (now - lastSaveTs > 4500) {
        lastSaveTs = now;
        sdk.saveData(game.exportSave());
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  window.addEventListener('beforeunload', () => {
    sdk.saveData(game.exportSave());
  });
}

if (document.fonts && document.fonts.load) {
  Promise.race([document.fonts.load('600 16px Fredoka'), new Promise((r) => setTimeout(r, 800))]).finally(boot);
} else {
  boot();
}
