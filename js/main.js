// Vaultborne — Main UI Controller, SVG Icons, Modals & Lifecycle

import {
  RARITIES, SLOTS, VAULT_LEVELS, TALENTS, SPIRITS,
  DAILY_REWARDS, QUESTS, fmtNum,
} from './config.js';
import { VaultborneGame } from './game.js';
import { ArenaRenderer } from './renderer.js';
import { sdk } from './sdk.js';
import { sound } from './audio.js';

const SLOT_SVG = {
  weapon: `<svg viewBox="0 0 36 36" fill="none"><path d="M27 5l4 4-15 15-4-4L27 5z" fill="currentColor" opacity=".95"/><path d="M10 18l8 8-2.5 2.5-8-8L10 18z" fill="#fbbf24"/><path d="M9 24l3 3-4.5 4.5-3-3L9 24z" fill="#94a3b8"/></svg>`,
  helm:   `<svg viewBox="0 0 36 36" fill="none"><path d="M18 6c-7 0-11 5-11 12v8l5 3h12l5-3v-8c0-7-4-12-11-12z" fill="currentColor" opacity=".92"/><path d="M11 19h14v4H11z" fill="#0f172a"/><path d="M18 4l3 4h-6l3-4z" fill="#fbbf24"/></svg>`,
  armor:  `<svg viewBox="0 0 36 36" fill="none"><path d="M11 7l7 3 7-3 5 6-4 5v12H10V18l-4-5 5-6z" fill="currentColor" opacity=".92"/><path d="M18 14l4 5-4 5-4-5 4-5z" fill="#fbbf24"/></svg>`,
  boots:  `<svg viewBox="0 0 36 36" fill="none"><path d="M11 8h8v14l7 3v5H10V8h1z" fill="currentColor" opacity=".92"/><path d="M10 26h16v4H10z" fill="#0f172a" opacity=".55"/></svg>`,
  ring:   `<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="20" r="9" stroke="currentColor" stroke-width="4.5"/><path d="M18 6l5 6-5 4-5-4 5-6z" fill="#fbbf24"/></svg>`,
  relic:  `<svg viewBox="0 0 36 36" fill="none"><path d="M18 4l10 14-10 14L8 18 18 4z" fill="currentColor" opacity=".92"/><circle cx="18" cy="18" r="4.5" fill="#fff"/></svg>`,
};

const CHEST_SVG = `<svg viewBox="0 0 84 68" fill="none" class="chest-svg">
  <defs>
    <linearGradient id="cg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/></linearGradient>
    <linearGradient id="cg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#78350f"/><stop offset="100%" stop-color="#451a03"/></linearGradient>
  </defs>
  <rect x="6" y="24" width="72" height="38" rx="7" fill="url(#cg2)" stroke="#fbbf24" stroke-width="3"/>
  <path d="M6 26C6 13 18 6 42 6s36 7 36 20H6z" fill="url(#cg1)" stroke="#fde68a" stroke-width="3"/>
  <rect x="6" y="25" width="72" height="7" fill="#fbbf24"/>
  <rect x="17" y="10" width="8" height="52" rx="2" fill="#f59e0b" opacity=".85"/>
  <rect x="59" y="10" width="8" height="52" rx="2" fill="#f59e0b" opacity=".85"/>
  <rect x="34" y="22" width="16" height="17" rx="4" fill="#fde047" stroke="#78350f" stroke-width="2.5"/>
  <circle cx="42" cy="30" r="3" fill="#451a03"/>
</svg>`;

const game = new VaultborneGame();
let renderer = null;
let activeTab = 'vault'; // vault | talents | spirits | quests
let lastSaveTs = 0;
let toastTimer = null;
let gameplayActive = false;

const $ = (id) => document.getElementById(id);

function showToast(msg) {
  const el = $('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return m > 0 ? `${m}m ${String(rem).padStart(2, '0')}s` : `${rem}s`;
}

function renderTopBar() {
  const st = game.getHeroStats();
  const realm = game.getRealm();
  $('stat-level').textContent = `LV ${game.level}`;
  $('stat-xp-bar').style.width = `${Math.min(100, (game.xp / Math.max(1, game.xpForNextLevel())) * 100)}%`;
  $('stat-power').textContent = fmtNum(st.power);
  $('stat-gold').textContent = fmtNum(game.gold);
  $('stat-gems').textContent = fmtNum(game.gems);
  $('stat-keys').textContent = fmtNum(game.keys);

  const stageLabel = game.farmMode
    ? `${realm.name} · Stage ${game.stage} (Farming)`
    : `${realm.name} · Stage ${game.stage}-${game.subWave >= 4 ? 'BOSS' : game.subWave}`;
  $('arena-stage').textContent = stageLabel;

  const bossBtn = $('btn-challenge-boss');
  bossBtn.style.display = game.farmMode ? 'inline-flex' : 'none';

  const frenzyBtn = $('btn-frenzy');
  if (game.isFrenzyActive()) {
    frenzyBtn.classList.add('active');
    frenzyBtn.textContent = `2x FRENZY ${formatTime(game.frenzySecondsLeft())}`;
  } else {
    frenzyBtn.classList.remove('active');
    frenzyBtn.textContent = '2x FRENZY (Ad)';
    frenzyBtn.style.display = sdk.isRewardedAvailable() ? 'inline-flex' : 'none';
  }

  $('btn-daily').classList.toggle('pulse-badge', game.canClaimDaily());
  $('tab-quests').classList.toggle('has-dot', game.hasAnyClaimableQuest());
  $('btn-mute').textContent = sound.isMuted() ? 'SFX OFF' : 'SFX ON';
}

function renderGearGrid() {
  const wrap = $('gear-grid');
  const html = SLOTS.map((slot) => {
    const it = game.gear[slot.id];
    const r = it ? RARITIES[it.rarity] : null;
    const border = r ? r.color : '#2a3448';
    const bg = r ? r.bg : 'rgba(15,23,42,0.72)';
    const iconColor = r ? r.color : '#475569';
    const sub = it ? `Lv.${it.level} · ⚡${fmtNum(it.power)}` : 'Empty';
    return `
      <div class="gear-slot" data-slot="${slot.id}" style="border-color:${border};background:${bg}">
        <div class="gear-icon" style="color:${iconColor}">${SLOT_SVG[slot.id]}</div>
        <div class="gear-meta">
          <div class="gear-slot-name">${slot.name}</div>
          <div class="gear-item-name" style="color:${r ? r.color : '#64748b'}">${it ? it.name : 'Empty Slot'}</div>
          <div class="gear-sub">${sub}</div>
        </div>
      </div>`;
  }).join('');
  wrap.innerHTML = html;
}

function renderStatsStrip() {
  const st = game.getHeroStats();
  $('stats-strip').innerHTML = `
    <span>ATK <b>${fmtNum(st.atk)}</b></span>
    <span>HP <b>${fmtNum(st.hp)}</b></span>
    <span>DEF <b>${fmtNum(st.def)}</b></span>
    <span>CRIT <b>${st.crit}%</b></span>
    <span>SPD <b>${st.spd.toFixed(2)}x</b></span>
    <span>LEECH <b>${st.lifesteal}%</b></span>
  `;
}

function renderPendingCompare() {
  const box = $('compare-card');
  const item = game.pendingItem;
  if (!item) {
    box.classList.add('empty');
    box.innerHTML = `
      <div class="compare-idle">
        <div class="idle-title">${game.onboardingStep === 0 ? 'Tap OPEN CHEST to forge your first Epic blade!' : 'Open the Vault Chest for stronger loot'}</div>
        <div class="idle-sub">Vault Lv.${game.vaultLevel} · Salvaging unwanted gear gives Gold + Hero XP.</div>
      </div>`;
    return;
  }

  box.classList.remove('empty');
  const r = RARITIES[item.rarity];
  const cur = game.gear[item.slot];
  const curPower = cur ? cur.power : 0;
  const delta = item.power - curPower;
  const isUp = delta > 0;
  const salvage = game.salvageValue(item);

  const statLine = (lbl, nv, ov) => {
    if (!nv && !ov) return '';
    const d = (nv || 0) - (ov || 0);
    const cls = d > 0 ? 'up' : (d < 0 ? 'dn' : '');
    const sign = d > 0 ? `+${fmtNum(d)}` : (d < 0 ? `${fmtNum(d)}` : '');
    return `<span class="cmp-stat">${lbl} <b>${fmtNum(nv || 0)}</b> <em class="${cls}">${sign}</em></span>`;
  };

  const affixesHtml = (item.affixes || [])
    .map((a) => `<span class="affix-pill">+${a.value}${a.unit || '%'} ${a.label || a.key}</span>`)
    .join('');

  box.innerHTML = `
    <div class="cmp-head" style="border-color:${r.color}">
      <div class="cmp-icon" style="color:${r.color};background:${r.bg};border-color:${r.color}">${SLOT_SVG[item.slot]}</div>
      <div class="cmp-title-wrap">
        <div class="cmp-rarity" style="color:${r.color}">${r.name.toUpperCase()} · LV.${item.level} ${item.slot.toUpperCase()}</div>
        <div class="cmp-name">${item.name}</div>
        <div class="cmp-stats">
          ${statLine('ATK', item.atk, cur && cur.atk)}
          ${statLine('HP', item.hp, cur && cur.hp)}
          ${statLine('DEF', item.def, cur && cur.def)}
        </div>
        ${affixesHtml ? `<div class="cmp-affixes">${affixesHtml}</div>` : ''}
      </div>
      <div class="cmp-power ${isUp ? 'up' : 'dn'}">
        <div class="cmp-p-num">⚡ ${fmtNum(item.power)}</div>
        <div class="cmp-p-delta">${isUp ? '▲ +' : '▼ '}${fmtNum(delta)}</div>
      </div>
    </div>
    <div class="cmp-actions">
      <button id="btn-equip" class="btn ${isUp ? 'btn-gold' : 'btn-muted'}">Equip ${cur ? '& Melt Old' : ''}</button>
      <button id="btn-salvage" class="btn ${!isUp ? 'btn-emerald' : 'btn-muted'}">Melt (+${fmtNum(salvage.gold)}G · +${fmtNum(salvage.xp)} XP)</button>
    </div>
  `;

  $('btn-equip').onclick = () => {
    game.equipPending();
    refreshUI();
  };
  $('btn-salvage').onclick = () => {
    game.salvagePending();
    refreshUI();
  };
}

function renderVaultControls() {
  const chestBtn = $('btn-open-chest');
  const vDef = VAULT_LEVELS[Math.min(VAULT_LEVELS.length - 1, game.vaultLevel - 1)];
  const nextV = game.getNextVaultDef();

  $('chest-art').innerHTML = CHEST_SVG;
  $('chest-key-badge').textContent = `${fmtNum(game.keys)} Keys`;
  chestBtn.disabled = !!game.pendingItem;
  chestBtn.classList.toggle('highlight-onboard', game.onboardingStep === 0 && !game.pendingItem);

  const autoBtn = $('btn-auto-open');
  autoBtn.classList.toggle('active', game.autoOpen);
  autoBtn.textContent = game.autoOpen ? 'AUTO: ON' : 'AUTO OPEN';

  const vBox = $('vault-upgrade-box');
  if (!nextV) {
    vBox.innerHTML = `<div class="v-lvl">Vault Lv.${game.vaultLevel} (MAX)</div><div class="v-odds">Ancient 24% · Mythic 28%</div>`;
  } else if (game.isVaultUpgrading()) {
    const left = game.vaultUpgradeSecondsLeft();
    const gemCost = Math.max(5, Math.ceil(left / 20));
    vBox.innerHTML = `
      <div class="v-lvl">Upgrading to Lv.${nextV.level} · ${formatTime(left)}</div>
      <div class="v-row">
        <button id="btn-v-gem" class="btn btn-sm btn-muted" ${game.gems < gemCost ? 'disabled' : ''}>Finish (${gemCost} Gems)</button>
        ${sdk.isRewardedAvailable() ? `<button id="btn-v-ad" class="btn btn-sm btn-gold">Instant (Ad)</button>` : ''}
      </div>`;
    $('btn-v-gem').onclick = () => { game.finishVaultUpgradeNow(true); refreshUI(); };
    const adBtn = $('btn-v-ad');
    if (adBtn) adBtn.onclick = async () => {
      const res = await sdk.requestAd('rewarded');
      if (res.ok) { game.finishVaultUpgradeNow(false); refreshUI(); }
    };
  } else {
    const canAfford = game.gold >= nextV.cost;
    const topR = vDef.odds.map((p, i) => (p > 0 ? `<span style="color:${RARITIES[i].color}">${RARITIES[i].name[0]}:${p}%</span>` : '')).filter(Boolean).slice(-3).join(' ');
    vBox.innerHTML = `
      <div class="v-lvl">Vault Lv.${game.vaultLevel} <span class="v-odds-inline">${topR}</span></div>
      <button id="btn-v-up" class="btn btn-sm ${canAfford ? 'btn-indigo' : 'btn-muted'}" ${!canAfford ? 'disabled' : ''}>Upgrade Lv.${nextV.level} (${fmtNum(nextV.cost)}G)</button>
    `;
    $('btn-v-up').onclick = () => { game.startVaultUpgrade(); refreshUI(); };
  }

  // Key refill strip (equal-styled gem + ad option)
  const keyShop = $('key-refill-bar');
  const adLeft = game.adKeysRemainingToday();
  const adKeyAmt = 15 + Math.floor(game.vaultLevel * 2);
  keyShop.innerHTML = `
    <button id="btn-keys-gem" class="btn btn-sm btn-muted" ${game.gems < 25 ? 'disabled' : ''}>+20 Keys (25 Gems)</button>
    ${sdk.isRewardedAvailable() && adLeft > 0
      ? `<button id="btn-keys-ad" class="btn btn-sm btn-emerald">+${adKeyAmt} Keys (Ad · ${adLeft}/5)</button>`
      : `<span class="regen-note">+1 Key / 12s auto</span>`}
  `;
  $('btn-keys-gem').onclick = () => { game.buyKeyPackWithGems(); refreshUI(); };
  const adKeyBtn = $('btn-keys-ad');
  if (adKeyBtn) adKeyBtn.onclick = async () => {
    const res = await sdk.requestAd('rewarded');
    if (res.ok) { game.grantAdKeys(); refreshUI(); }
  };
}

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
    panel.className = 'subtab-content grid-talents';
    panel.innerHTML = TALENTS.map((t) => {
      const rank = game.talents[t.id] || 0;
      const max = rank >= t.maxRank;
      const cost = game.getTalentCost(t.id);
      const afford = !max && game.gold >= cost;
      return `
        <div class="card-row">
          <div>
            <div class="cr-title">${t.name} <span class="cr-rank">Rank ${rank}/${t.maxRank}</span></div>
            <div class="cr-desc">${t.desc}</div>
          </div>
          <button class="btn btn-sm ${afford ? 'btn-gold' : 'btn-muted'}" data-talent="${t.id}" ${!afford ? 'disabled' : ''}>
            ${max ? 'MAX' : `${fmtNum(cost)}G`}
          </button>
        </div>`;
    }).join('');
    panel.querySelectorAll('[data-talent]').forEach((b) => {
      b.onclick = () => { game.buyTalent(b.dataset.talent); refreshUI(); };
    });
  } else if (activeTab === 'spirits') {
    panel.className = 'subtab-content grid-talents';
    panel.innerHTML = SPIRITS.map((sp) => {
      const unlocked = game.maxStage >= sp.unlockStage;
      const active = game.activeSpirit === sp.id;
      return `
        <div class="card-row ${active ? 'active-row' : ''}">
          <div class="spirit-dot" style="background:${sp.color};box-shadow:0 0 12px ${sp.color}"></div>
          <div style="flex:1">
            <div class="cr-title">${sp.name}</div>
            <div class="cr-desc">${sp.desc}</div>
          </div>
          <button class="btn btn-sm ${active ? 'btn-emerald' : (unlocked ? 'btn-indigo' : 'btn-muted')}" data-spirit="${sp.id}" ${!unlocked || active ? 'disabled' : ''}>
            ${active ? 'Active' : (unlocked ? 'Summon' : `Stage ${sp.unlockStage}`)}
          </button>
        </div>`;
    }).join('');
    panel.querySelectorAll('[data-spirit]').forEach((b) => {
      b.onclick = () => { game.selectSpirit(b.dataset.spirit); refreshUI(); };
    });
  } else if (activeTab === 'quests') {
    panel.className = 'subtab-content grid-talents';
    panel.innerHTML = QUESTS.map((q) => {
      const p = game.getQuestProgress(q);
      const mult = 1 + p.tier * 0.45;
      const rk = Math.round(q.rewardKeys * mult);
      const rg = Math.round(q.rewardGems * mult);
      return `
        <div class="card-row ${p.claimable ? 'active-row' : ''}">
          <div style="flex:1">
            <div class="cr-title">${q.title} <span class="cr-rank">${fmtNum(Math.min(p.current, p.target))}/${fmtNum(p.target)}</span></div>
            <div class="cr-desc">Reward: +${rk} Keys · +${rg} Gems</div>
          </div>
          <button class="btn btn-sm ${p.claimable ? 'btn-gold' : 'btn-muted'}" data-quest="${q.id}" ${!p.claimable ? 'disabled' : ''}>
            ${p.done ? 'Done' : (p.claimable ? 'Claim' : 'In Progress')}
          </button>
        </div>`;
    }).join('');
    panel.querySelectorAll('[data-quest]').forEach((b) => {
      b.onclick = () => { game.claimQuest(b.dataset.quest); refreshUI(); };
    });
  }
}

function openModal(title, bodyHtml) {
  $('modal-title').textContent = title;
  $('modal-body').innerHTML = bodyHtml;
  $('modal-backdrop').classList.add('open');
}

function closeModal() {
  $('modal-backdrop').classList.remove('open');
}

function showDailyModal() {
  const can = game.canClaimDaily();
  const curIdx = game.dailyStreak % DAILY_REWARDS.length;
  const cells = DAILY_REWARDS.map((r, i) => {
    const claimed = i < curIdx || (!can && i === curIdx);
    const active = can && i === curIdx;
    return `
      <div class="daily-cell ${active ? 'today' : ''} ${claimed ? 'claimed' : ''}">
        <div class="d-day">Day ${r.day}</div>
        <div class="d-val">${r.keys} Keys</div>
        <div class="d-sub">+${fmtNum(r.gold)}G · ${r.gems}💎</div>
      </div>`;
  }).join('');
  openModal('7-Day Vault Login Bonus', `
    <div class="daily-grid">${cells}</div>
    <div class="modal-actions">
      <button id="m-claim-daily" class="btn btn-gold" ${!can ? 'disabled' : ''}>${can ? 'Claim Today’s Loot' : 'Come Back Tomorrow'}</button>
      <button id="m-close-daily" class="btn btn-muted">Close</button>
    </div>
  `);
  $('m-claim-daily').onclick = () => {
    if (game.claimDaily()) {
      sdk.happytime();
      closeModal();
      refreshUI();
    }
  };
  $('m-close-daily').onclick = closeModal;
}

function showOfflineModal() {
  const rep = game.offlineReport;
  if (!rep) return;
  openModal('Welcome Back, Champion!', `
    <p class="modal-p">While away for <b>${formatTime(rep.elapsedSec)}</b>, your Hero guarded the Vault and collected:</p>
    <div class="offline-loot">
      <div><span>🪙 Gold</span><b>+${fmtNum(rep.gold)}</b></div>
      <div><span>🗝️ Vault Keys</span><b>+${fmtNum(rep.keys)}</b></div>
    </div>
    <div class="modal-actions">
      <button id="m-off-1x" class="btn btn-muted">Collect 1x</button>
      ${sdk.isRewardedAvailable() ? `<button id="m-off-2x" class="btn btn-gold">Collect 2x (Watch Ad)</button>` : ''}
    </div>
  `);
  $('m-off-1x').onclick = () => { game.claimOffline(false); closeModal(); refreshUI(); };
  const b2 = $('m-off-2x');
  if (b2) b2.onclick = async () => {
    const res = await sdk.requestAd('rewarded');
    if (res.ok) { game.claimOffline(true); closeModal(); refreshUI(); }
  };
}

function showBossDefeatOffer(stage) {
  if (!sdk.isRewardedAvailable()) return;
  openModal(`Stage ${stage} Boss Prevails`, `
    <p class="modal-p">Open more Vault Chests to raise your Power, or activate <b>Second Wind (+30% ATK)</b> and rematch right away.</p>
    <div class="modal-actions">
      <button id="m-farm" class="btn btn-muted">Farm & Upgrade</button>
      <button id="m-rematch" class="btn btn-gold">+30% ATK Rematch (Ad)</button>
    </div>
  `);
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
  renderGearGrid();
  renderStatsStrip();
  renderPendingCompare();
  renderVaultControls();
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
      showToast('Out of Keys! Defeat mobs, claim quests, or refill Keys.');
    }
    refreshUI();
  };

  $('btn-auto-open').onclick = () => {
    markInteracted();
    if (game.keys < 1 && !game.pendingItem) {
      showToast('No Vault Keys left for Auto-Open.');
      return;
    }
    game.autoOpen = !game.autoOpen;
    sound.playClick();
    refreshUI();
  };

  $('auto-rarity-select').onchange = (e) => {
    game.autoMinRarity = Number(e.target.value) || 2;
    game.dirty = true;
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

  $('btn-daily').onclick = () => {
    markInteracted();
    showDailyModal();
  };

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
      sound.playClick();
      refreshUI();
    };
  });

  // Safe keyboard shortcuts (no Escape / Ctrl+W!)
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
      showToast(`Stage ${payload.stage} Boss Slain! Advancing to Stage ${game.stage}!`);
    } else if (type === 'rareDrop') {
      sdk.happytime();
      showToast(`${RARITIES[payload.rarity].name} Drop: ${payload.name}!`);
    } else if (type === 'heroDefeated' && payload.wasBoss) {
      showBossDefeatOffer(payload.stage);
    } else if (type === 'autoStopped' && payload) {
      showToast(`Auto-Open Paused: Found ${RARITIES[payload.rarity].name} Upgrade!`);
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

  $('auto-rarity-select').value = String(game.autoMinRarity);
  bindEvents();
  refreshUI();

  if (game.offlineReport) {
    showOfflineModal();
  }

  // Expose debug hook for automated QA
  window.__VB = { game, sdk, renderer, refreshUI };
  sdk.sendGameReady?.();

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
      if (game.dirty || game.isFrenzyActive() || game.isVaultUpgrading()) {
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

boot();
