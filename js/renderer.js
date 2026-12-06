// Vaultborne — Rich Illustrated Dark Fantasy Battle Arena Renderer (v2.0)

import { RARITIES, SPIRITS, fmtNum } from './config.js';

export class ArenaRenderer {
  constructor(canvas, game) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.game = game;
    this.w = 960;
    this.h = 380;
    this.dpr = 1;
    this.ambientMotes = Array.from({ length: 44 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1 + Math.random() * 2.4,
      sp: 0.012 + Math.random() * 0.036,
      ph: Math.random() * Math.PI * 2,
    }));
    this.stars = Array.from({ length: 36 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.56,
      r: 0.6 + Math.random() * 1.4,
      ph: Math.random() * Math.PI * 2,
    }));
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.w = Math.max(320, Math.floor(rect.width));
    this.h = Math.max(140, Math.floor(rect.height));
    this.canvas.width = Math.floor(this.w * this.dpr);
    this.canvas.height = Math.floor(this.h * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  render() {
    const ctx = this.ctx;
    const g = this.game;
    const W = this.w;
    const H = this.h;
    const t = g.time;
    const realm = g.getRealm();
    const scale = Math.max(0.75, Math.min(1.58, H / 215));

    ctx.save();
    if (g.shake > 0.01) {
      const mag = g.shake * 10;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    // 1. Layered Atmospheric Sky
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.74);
    sky.addColorStop(0, realm.skyTop);
    sky.addColorStop(0.55, realm.skyMid);
    sky.addColorStop(1, realm.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Subtle twinkling stars / embers in upper sky
    for (const st of this.stars) {
      const a = 0.18 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2.1 + st.ph));
      ctx.fillStyle = `rgba(241, 245, 249, ${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(st.x * W, st.y * H, st.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant mountain / fortress ridge silhouette
    this._drawHorizonSilhouette(ctx, W, H, realm);

    // Dramatic Moon / Arcane Eclipse + Volumetric God Rays
    const moonX = W * 0.50;
    const moonY = H * 0.27;
    const moonR = Math.min(W, H) * 0.16;
    const halo = ctx.createRadialGradient(moonX, moonY, moonR * 0.25, moonX, moonY, moonR * 2.8);
    halo.addColorStop(0, realm.accent + '66');
    halo.addColorStop(0.42, realm.accent + '1e');
    halo.addColorStop(1, 'transparent');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR * 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Moon disc
    const moonGrd = ctx.createRadialGradient(moonX - moonR * 0.2, moonY - moonR * 0.2, 2, moonX, moonY, moonR);
    moonGrd.addColorStop(0, '#fffbeb');
    moonGrd.addColorStop(0.55, realm.accent + 'aa');
    moonGrd.addColorStop(1, realm.accent + '00');
    ctx.fillStyle = moonGrd;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
    ctx.fill();

    // Volumetric shafts from top center
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = -2; i <= 2; i++) {
      const rx = W * 0.5 + i * W * 0.11;
      const rayGrad = ctx.createLinearGradient(moonX, 0, rx, H * 0.78);
      rayGrad.addColorStop(0, realm.accent + '16');
      rayGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(moonX + i * 16 - 14, 0);
      ctx.lineTo(moonX + i * 16 + 14, 0);
      ctx.lineTo(rx + 60, H * 0.78);
      ctx.lineTo(rx - 60, H * 0.78);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Gothic Arches, Pillars, Hanging Banners & Braziers
    const floorY = H * 0.74;
    this._drawArchitecture(ctx, W, H, floorY, realm, t, scale);

    // 2. Perspective Stone Arena Floor
    const grd = ctx.createLinearGradient(0, floorY, 0, H);
    grd.addColorStop(0, realm.groundTop);
    grd.addColorStop(0.35, realm.groundBot);
    grd.addColorStop(1, '#050811');
    ctx.fillStyle = grd;
    ctx.fillRect(0, floorY, W, H - floorY);

    // Glowing arena trim lip
    const rim = ctx.createLinearGradient(0, floorY - 2, 0, floorY + 6);
    rim.addColorStop(0, realm.accent + '66');
    rim.addColorStop(1, 'transparent');
    ctx.fillStyle = rim;
    ctx.fillRect(0, floorY - 2, W, 8);

    // Perspective stone flagstones
    ctx.strokeStyle = 'rgba(255,255,255,0.065)';
    ctx.lineWidth = 1;
    for (let i = -6; i <= 6; i++) {
      ctx.beginPath();
      ctx.moveTo(W * 0.5 + i * (W * 0.08), floorY);
      ctx.lineTo(W * 0.5 + i * (W * 0.155), H);
      ctx.stroke();
    }
    for (let row = 1; row <= 3; row++) {
      const y = floorY + Math.pow(row / 3.15, 1.45) * (H - floorY);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Center arcane sigil circle
    const cx = W * 0.5;
    const cy = floorY + (H - floorY) * 0.42;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, 0.29);
    ctx.strokeStyle = realm.accent + '55';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, Math.min(W * 0.17, 130), 0, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(t * 0.35);
    ctx.setLineDash([12, 8]);
    ctx.strokeStyle = realm.accent + '3a';
    ctx.beginPath();
    ctx.arc(0, 0, Math.min(W * 0.135, 100), 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // Inner hex star inside sigil
    ctx.strokeStyle = realm.accent + '28';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const sr = Math.min(W * 0.10, 72);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const sx = Math.cos(a) * sr;
      const sy = Math.sin(a) * sr;
      if (k === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // Low ground mist
    const mist = ctx.createLinearGradient(0, floorY - 30, 0, floorY + 26);
    mist.addColorStop(0, 'transparent');
    mist.addColorStop(0.55, realm.accent + '18');
    mist.addColorStop(1, 'transparent');
    ctx.fillStyle = mist;
    ctx.fillRect(0, floorY - 30, W, 56);

    // 3. Ambient floating motes
    for (const m of this.ambientMotes) {
      const x = ((m.x + t * m.sp * 0.25) % 1) * W;
      const y = ((m.y - t * m.sp) % 1 + 1) % 1 * (H * 0.85);
      const a = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t * 3 + m.ph));
      ctx.fillStyle = realm.accent;
      ctx.globalAlpha = a * 0.65;
      ctx.beginPath();
      ctx.arc(x, y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 4. Entities
    const baseY = floorY + (H - floorY) * 0.34;
    const heroX = W * 0.31 + g.heroLunge * 54 * scale;
    const enemyX = W * 0.69 - g.enemyLunge * 54 * scale;

    // Frenzy golden aura
    if (Date.now() < g.frenzyUntil) {
      const fg = ctx.createRadialGradient(heroX, baseY - 35 * scale, 6, heroX, baseY - 35 * scale, 78 * scale);
      fg.addColorStop(0, 'rgba(251, 191, 36, 0.35)');
      fg.addColorStop(1, 'transparent');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(heroX, baseY - 35 * scale, 78 * scale, 0, Math.PI * 2);
      ctx.fill();
    }

    // Spirit companion floating behind hero
    const sp = SPIRITS.find((s) => s.id === g.activeSpirit);
    if (sp) {
      const sx = heroX - 78 * scale + Math.sin(t * 2.4) * 7;
      const sy = baseY - 78 * scale + Math.cos(t * 3.1) * 7;
      this._drawSpirit(ctx, sx, sy, sp, t, scale);
    }

    // Hero Paladin
    this._drawHero(ctx, heroX, baseY, g, t, scale);

    // Enemy / Boss
    if (g.enemy && g.enemy.hp > 0) {
      this._drawEnemy(ctx, enemyX, baseY, g.enemy, g, t, scale);
    }

    // 5. Slashes (layered glowing crescent arcs)
    for (const s of g.slashes) {
      const px = s.x * W;
      const py = s.y * H;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(s.angle);
      const p = 1 - s.life / s.maxLife;
      ctx.globalAlpha = Math.max(0, 1 - p);
      // Outer bloom
      ctx.strokeStyle = s.color;
      ctx.lineWidth = (s.crit ? 14 : 9) * (1 - p * 0.45) * scale;
      ctx.lineCap = 'round';
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(0, 0, (34 + p * 26) * scale, -1.05, 1.05);
      ctx.stroke();
      // White hot core
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = (s.crit ? 4.5 : 3) * (1 - p * 0.5) * scale;
      ctx.beginPath();
      ctx.arc(0, 0, (34 + p * 26) * scale, -0.85, 0.85);
      ctx.stroke();
      ctx.restore();
    }

    // 6. Spirit projectiles
    for (const pr of g.projectiles) {
      const x = (pr.x0 + (pr.x1 - pr.x0) * pr.t) * W;
      const y = (pr.y0 + (pr.y1 - pr.y0) * pr.t) * H - Math.sin(pr.t * Math.PI) * 34 * scale;
      // Trail
      const tx = (pr.x0 + (pr.x1 - pr.x0) * Math.max(0, pr.t - 0.14)) * W;
      const ty = (pr.y0 + (pr.y1 - pr.y0) * Math.max(0, pr.t - 0.14)) * H - Math.sin(Math.max(0, pr.t - 0.14) * Math.PI) * 34 * scale;
      const tGrd = ctx.createLinearGradient(tx, ty, x, y);
      tGrd.addColorStop(0, 'transparent');
      tGrd.addColorStop(1, pr.color);
      ctx.strokeStyle = tGrd;
      ctx.lineWidth = 6 * scale;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(x, y);
      ctx.stroke();

      ctx.save();
      ctx.shadowColor = pr.color;
      ctx.shadowBlur = 16;
      ctx.fillStyle = pr.color;
      ctx.beginPath();
      ctx.arc(x, y, 7 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, 3.2 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 7. Particles
    for (const p of g.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x * W, p.y * H, p.size * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 8. Floating damage & reward popups
    ctx.textAlign = 'center';
    for (const f of g.floaters) {
      const a = Math.min(1, (f.life / f.maxLife) * 1.6);
      ctx.globalAlpha = Math.max(0, a);
      const fs = Math.round(f.size * scale);
      ctx.font = `900 ${fs}px "Segoe UI", system-ui, sans-serif`;
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(4, 7, 15, 0.92)';
      ctx.strokeText(f.text, f.x * W, f.y * H);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x * W, f.y * H);
    }
    ctx.globalAlpha = 1;

    // 9. Soft dark vignette frame
    const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.36, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
    vig.addColorStop(0, 'transparent');
    vig.addColorStop(1, 'rgba(3, 6, 14, 0.58)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    ctx.restore();
  }

  _drawHorizonSilhouette(ctx, W, H, realm) {
    const base = H * 0.74;
    ctx.fillStyle = 'rgba(5, 9, 18, 0.55)';
    ctx.beginPath();
    ctx.moveTo(0, base);
    const pts = [
      [0.0, 0.56], [0.08, 0.45], [0.15, 0.52], [0.23, 0.38],
      [0.31, 0.48], [0.40, 0.54], [0.50, 0.44], [0.60, 0.54],
      [0.69, 0.48], [0.77, 0.38], [0.85, 0.52], [0.92, 0.45], [1.0, 0.56],
    ];
    for (const [px, py] of pts) ctx.lineTo(px * W, py * H);
    ctx.lineTo(W, base);
    ctx.closePath();
    ctx.fill();
  }

  _drawArchitecture(ctx, W, H, floorY, realm, t, scale) {
    // Gothic stone arches in background
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.fillStyle = 'rgba(7, 11, 20, 0.52)';
    const pillars = [0.06, 0.21, 0.79, 0.94];
    for (let idx = 0; idx < pillars.length; idx++) {
      const px = W * pillars[idx];
      const pw = (idx === 0 || idx === 3 ? 38 : 30) * scale;
      const topY = (idx === 0 || idx === 3 ? H * 0.04 : H * 0.14);

      // Stone column body with bevel highlight
      const colGrd = ctx.createLinearGradient(px - pw / 2, 0, px + pw / 2, 0);
      colGrd.addColorStop(0, '#070b14');
      colGrd.addColorStop(0.45, '#172033');
      colGrd.addColorStop(1, '#070b14');
      ctx.fillStyle = colGrd;
      ctx.fillRect(px - pw / 2, topY, pw, floorY - topY);

      // Pillar capital & plinth
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(px - pw * 0.65, topY, pw * 1.3, 8 * scale);
      ctx.fillRect(px - pw * 0.7, floorY - 10 * scale, pw * 1.4, 10 * scale);

      // Hanging tattered banner on inner pillars
      if (idx === 1 || idx === 2) {
        const bw = 16 * scale;
        const bh = 42 * scale;
        const by = topY + 12 * scale;
        const sway = Math.sin(t * 2.2 + idx) * 2.5;
        ctx.fillStyle = realm.accent + '44';
        ctx.beginPath();
        ctx.moveTo(px - bw / 2, by);
        ctx.lineTo(px + bw / 2, by);
        ctx.lineTo(px + bw / 2 + sway, by + bh);
        ctx.lineTo(px + sway, by + bh - 10 * scale);
        ctx.lineTo(px - bw / 2 + sway, by + bh);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = realm.accent + '88';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Iron wall sconce + flickering torch flame
      const ty = H * 0.44;
      ctx.fillStyle = '#334155';
      ctx.fillRect(px - 4 * scale, ty + 2 * scale, 8 * scale, 10 * scale);

      const flick = Math.sin(t * 14 + px) * 2.2;
      const tg = ctx.createRadialGradient(px, ty - 2 * scale, 2, px, ty - 2 * scale, (36 + flick) * scale);
      tg.addColorStop(0, 'rgba(254, 249, 195, 0.92)');
      tg.addColorStop(0.28, 'rgba(251, 146, 60, 0.45)');
      tg.addColorStop(1, 'transparent');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.arc(px, ty - 2 * scale, (36 + flick) * scale, 0, Math.PI * 2);
      ctx.fill();

      // Flame teardrop
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.moveTo(px - 4.5 * scale, ty + 2 * scale);
      ctx.quadraticCurveTo(px - 5 * scale, ty - 8 * scale, px + flick * 0.4, ty - 14 * scale);
      ctx.quadraticCurveTo(px + 5 * scale, ty - 8 * scale, px + 4.5 * scale, ty + 2 * scale);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.arc(px, ty - 2 * scale, 2.5 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawSpirit(ctx, x, y, sp, t, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Outer halo
    const g = ctx.createRadialGradient(0, 0, 3, 0, 0, 28);
    g.addColorStop(0, sp.color + 'cc');
    g.addColorStop(0.5, sp.color + '33');
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.fill();

    // Orbiting arcane rings
    ctx.strokeStyle = sp.color + 'aa';
    ctx.lineWidth = 1.5;
    ctx.save();
    ctx.rotate(t * 2.6);
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 7, 0.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Flame tail
    ctx.fillStyle = sp.color;
    ctx.beginPath();
    ctx.moveTo(-11, 2);
    ctx.quadraticCurveTo(-18, 0, -23 + Math.sin(t * 10) * 3, -6);
    ctx.quadraticCurveTo(-15, -10, -8, -8);
    ctx.closePath();
    ctx.fill();

    // Glowing core sphere
    const cg = ctx.createRadialGradient(-3, -3, 1, 0, 0, 12);
    cg.addColorStop(0, '#ffffff');
    cg.addColorStop(0.55, sp.color);
    cg.addColorStop(1, '#0f172a');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fill();

    // Expressive glowing eyes
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.ellipse(3, -1, 2.2, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(8, -1, 1.8, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(2.5, -2.5, 1.2, 1.2);
    ctx.fillRect(7.5, -2.2, 1, 1);

    ctx.restore();
  }

  _drawHero(ctx, x, y, g, t, scale) {
    const wepIdx = g.gear.weapon ? g.gear.weapon.rarity : 0;
    const armIdx = g.gear.armor ? g.gear.armor.rarity : 0;
    const helmIdx = g.gear.helm ? g.gear.helm.rarity : -1;
    const wepRar = RARITIES[wepIdx] || RARITIES[0];
    const armRar = RARITIES[armIdx] || RARITIES[0];
    const helmRar = helmIdx >= 0 ? RARITIES[helmIdx] : null;
    const bob = Math.sin(t * 4.5) * 2.6;
    const stride = g.heroLunge * 8;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Contact shadow + rarity ground aura
    ctx.fillStyle = 'rgba(0,0,0,0.52)';
    ctx.beginPath();
    ctx.ellipse(0, 6, 30, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    if (wepIdx >= 2) {
      ctx.strokeStyle = wepRar.color + '88';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 5, 34, 11, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.translate(0, bob);
    const hit = g.heroHitFlash > 0;

    // 1. Flowing Paladin Cape
    const capeWave = Math.sin(t * 6.5) * 4.5;
    const capeGrd = ctx.createLinearGradient(-34, -48, -6, 0);
    capeGrd.addColorStop(0, wepIdx >= 3 ? wepRar.color : '#2563eb');
    capeGrd.addColorStop(1, '#0f172a');
    ctx.fillStyle = hit ? '#ffffff' : capeGrd;
    ctx.beginPath();
    ctx.moveTo(-10, -48);
    ctx.quadraticCurveTo(-28, -30, -34 - capeWave, -2);
    ctx.lineTo(-16 - capeWave * 0.5, 1);
    ctx.quadraticCurveTo(-12, -22, -4, -44);
    ctx.closePath();
    ctx.fill();

    // 2. Armored Greaves / Boots
    ctx.fillStyle = hit ? '#ffffff' : '#334155';
    this._rr(ctx, -12 - stride * 0.4, -14, 10, 18, 4); ctx.fill();
    this._rr(ctx, 3 + stride * 0.5, -14, 10, 18, 4); ctx.fill();
    // Knee plates
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-11 - stride * 0.4, -10, 8, 4);
    ctx.fillRect(4 + stride * 0.5, -10, 8, 4);

    // 3. Sculpted Breastplate Torso
    const bodyGrd = ctx.createLinearGradient(-16, -50, 16, -12);
    bodyGrd.addColorStop(0, hit ? '#ffffff' : '#e2e8f0');
    bodyGrd.addColorStop(0.5, hit ? '#ffffff' : (armIdx >= 2 ? armRar.color : '#64748b'));
    bodyGrd.addColorStop(1, hit ? '#ffffff' : '#1e293b');
    ctx.fillStyle = bodyGrd;
    ctx.beginPath();
    ctx.moveTo(-16, -48);
    ctx.lineTo(16, -48);
    ctx.lineTo(12, -13);
    ctx.lineTo(-12, -13);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Belt + Golden Buckle
    ctx.fillStyle = '#451a03';
    ctx.fillRect(-13, -18, 26, 6);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-4, -18, 8, 6);

    // Chest Emblem Gem
    ctx.save();
    ctx.shadowColor = wepRar.color;
    ctx.shadowBlur = 10;
    ctx.fillStyle = wepRar.color;
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.lineTo(6, -32);
    ctx.lineTo(0, -24);
    ctx.lineTo(-6, -32);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 4. Layered Pauldron (Left Shoulder)
    ctx.fillStyle = hit ? '#ffffff' : '#cbd5e1';
    ctx.beginPath();
    ctx.arc(-15, -44, 10, Math.PI * 0.85, Math.PI * 2.15);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = armRar.color;
    ctx.lineWidth = 2;
    ctx.stroke();

    // 5. Knight Greathelm + Glowing Visor + Plume
    const headY = -63;
    // Plume crest
    ctx.fillStyle = helmRar ? helmRar.color : '#ef4444';
    ctx.beginPath();
    ctx.moveTo(-3, headY - 12);
    ctx.quadraticCurveTo(-18, headY - 24, -26 - capeWave * 0.5, headY - 10);
    ctx.quadraticCurveTo(-14, headY - 8, -4, headY - 6);
    ctx.closePath();
    ctx.fill();

    // Helm dome
    const helmGrd = ctx.createLinearGradient(-12, headY - 14, 14, headY + 12);
    helmGrd.addColorStop(0, hit ? '#ffffff' : '#f8fafc');
    helmGrd.addColorStop(0.6, hit ? '#ffffff' : (helmRar ? helmRar.color : '#94a3b8'));
    helmGrd.addColorStop(1, hit ? '#ffffff' : '#334155');
    ctx.fillStyle = helmGrd;
    ctx.beginPath();
    ctx.arc(0, headY - 2, 13.5, Math.PI, 0);
    ctx.lineTo(13.5, headY + 9);
    ctx.lineTo(5, headY + 14);
    ctx.lineTo(-10, headY + 13);
    ctx.lineTo(-13.5, headY + 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Visor slit + glowing eyes
    ctx.fillStyle = '#090d16';
    this._rr(ctx, -1, headY - 2, 14, 6, 2); ctx.fill();
    ctx.save();
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(3, headY, 3.5, 2.5);
    ctx.fillRect(9, headY, 3, 2.5);
    ctx.restore();

    // 6. Heraldic Tower Shield (Left front)
    ctx.save();
    ctx.translate(-17, -28);
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(-8, -11);
    ctx.lineTo(8, -11);
    ctx.lineTo(7, 4);
    ctx.lineTo(0, 13);
    ctx.lineTo(-7, 4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = wepRar.color;
    ctx.fillRect(-1.5, -7, 3, 14);
    ctx.fillRect(-5, -2, 10, 3);
    ctx.restore();

    // 7. Runed Greatsword (swings smoothly on attack)
    const swingAngle = -0.35 + Math.sin(g.heroSwingAnim * Math.PI) * 1.95;
    ctx.save();
    ctx.translate(15, -36);
    ctx.rotate(swingAngle);
    // Blade glow
    if (wepIdx >= 2) {
      ctx.shadowColor = wepRar.color;
      ctx.shadowBlur = 18;
    }
    // Blade metallic bevel
    const bGrd = ctx.createLinearGradient(-4, -52, 5, 0);
    bGrd.addColorStop(0, '#ffffff');
    bGrd.addColorStop(0.45, wepIdx >= 1 ? wepRar.color : '#e2e8f0');
    bGrd.addColorStop(1, '#475569');
    ctx.fillStyle = bGrd;
    ctx.beginPath();
    ctx.moveTo(-4.5, 0);
    ctx.lineTo(-5.5, -42);
    ctx.lineTo(0, -56);
    ctx.lineTo(5.5, -42);
    ctx.lineTo(4.5, 0);
    ctx.closePath();
    ctx.fill();
    // Fuller line
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(0, -44);
    ctx.stroke();
    // Crossguard + pommel
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#fbbf24';
    this._rr(ctx, -11, -3, 22, 6, 2); ctx.fill();
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-2.5, 3, 5, 11);
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(0, 15, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 8. Hero HP Bar
    const hpRatio = Math.max(0, Math.min(1, g.heroHp / Math.max(1, g.heroMaxHp)));
    this._drawHpBar(ctx, 0, -96, 78, 9, hpRatio, '#10b981', `${fmtNum(g.heroHp)} / ${fmtNum(g.heroMaxHp)}`);

    ctx.restore();
  }

  _drawEnemy(ctx, x, y, e, g, t, scale) {
    const bob = Math.sin(t * 4.2 + 1.1) * 3;
    const isBoss = e.isBoss;
    const s = (isBoss ? 1.38 : 1.0) * scale;
    const hit = g.enemyHitFlash > 0;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);

    // Shadow + Boss crimson ring
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.beginPath();
    ctx.ellipse(0, 6, isBoss ? 36 : 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    if (isBoss) {
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 5, 42, 12, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.translate(0, bob);
    const bodyCol = hit ? '#ffffff' : e.color;
    const sh = e.shape || 'goblin';

    if (sh === 'golem' || sh === 'boss_treant') {
      // Heavy Ancient Golem / Elder Treant with asymmetrical boulders, mossy/stone runes & spiked club
      const isTreant = sh === 'boss_treant';
      // Sturdy legs
      ctx.fillStyle = hit ? '#fff' : (isTreant ? '#451a03' : '#334155');
      this._rr(ctx, -18, -16, 13, 20, 4); ctx.fill();
      this._rr(ctx, 5, -16, 13, 20, 4); ctx.fill();

      // Massive hunched torso
      const tg = ctx.createLinearGradient(-24, -66, 24, -12);
      tg.addColorStop(0, hit ? '#fff' : (isTreant ? '#65a30d' : '#64748b'));
      tg.addColorStop(0.5, bodyCol);
      tg.addColorStop(1, hit ? '#fff' : '#1e293b');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.moveTo(-25, -48);
      ctx.lineTo(-16, -66);
      ctx.lineTo(16, -66);
      ctx.lineTo(25, -48);
      ctx.lineTo(19, -12);
      ctx.lineTo(-19, -12);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Shoulder boulders / branches
      ctx.fillStyle = hit ? '#fff' : (isTreant ? '#365314' : '#475569');
      ctx.beginPath(); ctx.arc(-25, -48, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(25, -48, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Glowing arcane core in chest
      ctx.save();
      ctx.shadowColor = isTreant ? '#a3e635' : '#fbbf24';
      ctx.shadowBlur = 14;
      ctx.fillStyle = isTreant ? '#bef264' : '#fde047';
      ctx.beginPath();
      ctx.moveTo(0, -45); ctx.lineTo(8, -34); ctx.lineTo(0, -23); ctx.lineTo(-8, -34); ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Craggy Head + Glowing Eyes
      ctx.fillStyle = hit ? '#fff' : (isTreant ? '#4d7c0f' : '#94a3b8');
      this._rr(ctx, -14, -76, 28, 22, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-9, -68, 6, 4);
      ctx.fillRect(2, -68, 6, 4);

      // Massive warhammer / gnarled branch arm
      ctx.save();
      ctx.translate(-26, -34);
      ctx.rotate(-0.2 + g.enemyLunge * 0.9);
      ctx.fillStyle = '#475569';
      ctx.fillRect(-5, -26, 8, 42);
      ctx.fillStyle = isTreant ? '#713f12' : '#94a3b8';
      this._rr(ctx, -15, -36, 28, 16, 4); ctx.fill(); ctx.stroke();
      ctx.restore();
    } else if (sh === 'wisp' || sh === 'boss_astral') {
      // Spectral Wraith with tattered cloak, floating hood, glowing scythe
      const wave = Math.sin(t * 7) * 4;
      const wg = ctx.createLinearGradient(0, -72, 0, 2);
      wg.addColorStop(0, bodyCol);
      wg.addColorStop(1, 'rgba(15, 23, 42, 0.1)');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(0, -76);
      ctx.quadraticCurveTo(22, -62, 22, -16);
      ctx.lineTo(14 + wave, 4);
      ctx.lineTo(4, -6);
      ctx.lineTo(-6 - wave, 5);
      ctx.lineTo(-22, -16);
      ctx.quadraticCurveTo(-22, -62, 0, -76);
      ctx.closePath();
      ctx.fill();

      // Deep shadow hood face + piercing eyes
      ctx.fillStyle = '#050811';
      ctx.beginPath();
      ctx.ellipse(-2, -56, 11, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#fb7185';
      ctx.beginPath(); ctx.arc(-6, -57, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(2, -57, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Spectral Scythe
      ctx.save();
      ctx.translate(-20, -34);
      ctx.rotate(-0.35 + g.enemyLunge * 1.1);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 20); ctx.lineTo(0, -34); ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.quadraticCurveTo(-24, -36, -30, -14);
      ctx.quadraticCurveTo(-16, -24, 0, -24);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (sh === 'wolf' || sh === 'imp' || sh === 'boss_ignis') {
      // Winged Ember / Frost Drake
      const flap = Math.sin(t * 9) * 14;
      // Back & front bat wings
      ctx.fillStyle = hit ? '#fff' : '#7f1d1d';
      ctx.beginPath();
      ctx.moveTo(6, -42);
      ctx.lineTo(36, -72 + flap);
      ctx.lineTo(42, -32 + flap * 0.5);
      ctx.lineTo(16, -28);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#090d16'; ctx.lineWidth = 2; ctx.stroke();

      // Scaled serpentine body
      ctx.fillStyle = bodyCol;
      ctx.beginPath();
      ctx.ellipse(2, -30, 22, 16, -0.25, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Belly plates
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.ellipse(-2, -26, 12, 9, -0.25, 0, Math.PI * 2);
      ctx.fill();

      // Neck + Horned Dragon Head
      ctx.fillStyle = bodyCol;
      ctx.beginPath();
      ctx.moveTo(-10, -38);
      ctx.lineTo(-28, -56);
      ctx.lineTo(-10, -64);
      ctx.lineTo(4, -44);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Horns
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath(); ctx.moveTo(-14, -62); ctx.lineTo(-4, -78); ctx.lineTo(-8, -60); ctx.fill();
      // Fierce glowing eye
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(-18, -56, 3.2, 0, Math.PI * 2); ctx.fill();
    } else {
      // Horned Raider / Demon Brute / Dark Knight
      ctx.fillStyle = hit ? '#fff' : '#1e293b';
      this._rr(ctx, -13, -15, 10, 19, 3); ctx.fill();
      this._rr(ctx, 3, -15, 10, 19, 3); ctx.fill();

      const bg = ctx.createLinearGradient(-18, -52, 18, -12);
      bg.addColorStop(0, bodyCol);
      bg.addColorStop(1, '#0f172a');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(-18, -48); ctx.lineTo(18, -48); ctx.lineTo(14, -12); ctx.lineTo(-14, -12); ctx.closePath();
      ctx.fill(); ctx.strokeStyle = '#090d16'; ctx.lineWidth = 2; ctx.stroke();

      // Spiked shoulder pad
      ctx.fillStyle = '#475569';
      ctx.beginPath(); ctx.arc(16, -46, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Head + curved demon horns
      ctx.fillStyle = bodyCol;
      ctx.beginPath(); ctx.arc(0, -60, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath(); ctx.moveTo(-8, -69); ctx.lineTo(-18, -83); ctx.lineTo(-3, -72); ctx.fill();
      ctx.beginPath(); ctx.moveTo(8, -69); ctx.lineTo(18, -83); ctx.lineTo(3, -72); ctx.fill();
      // Angry eyes
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-9, -63, 5, 3);
      ctx.fillRect(-1, -63, 5, 3);

      // Battle Axe
      ctx.save();
      ctx.translate(-18, -36);
      ctx.rotate(-0.3 + g.enemyLunge * 1.1);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-2, -26, 4.5, 42);
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.moveTo(-2, -24);
      ctx.quadraticCurveTo(-20, -28, -18, -8);
      ctx.quadraticCurveTo(-8, -12, -2, -12);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // Boss floating golden crown
    if (isBoss) {
      ctx.save();
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(-14, -84);
      ctx.lineTo(-17, -98);
      ctx.lineTo(-6, -90);
      ctx.lineTo(0, -102);
      ctx.lineTo(6, -90);
      ctx.lineTo(17, -98);
      ctx.lineTo(14, -84);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();

    // Enemy Nameplate + HP Bar (unscaled text crispness)
    const barY = y - (isBoss ? 148 : 104) * scale;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = `900 ${Math.round((isBoss ? 14 : 12) * scale)}px "Segoe UI", system-ui, sans-serif`;
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = 'rgba(4,7,15,0.9)';
    ctx.strokeText(e.name, x, barY - 7 * scale);
    ctx.fillStyle = isBoss ? '#fde047' : '#f1f5f9';
    ctx.fillText(e.name, x, barY - 7 * scale);
    const ratio = Math.max(0, Math.min(1, e.hp / Math.max(1, e.maxHp)));
    this._drawHpBar(ctx, x, barY, (isBoss ? 128 : 88) * scale, (isBoss ? 11 : 9) * scale, ratio, isBoss ? '#f59e0b' : '#ef4444', `${fmtNum(e.hp)}`);
    ctx.restore();
  }

  _drawHpBar(ctx, cx, y, w, h, ratio, color, label) {
    const x = cx - w / 2;
    ctx.fillStyle = 'rgba(5, 8, 17, 0.88)';
    this._rr(ctx, x - 1, y - 1, w + 2, h + 2, h / 2 + 1);
    ctx.fill();

    if (ratio > 0.005) {
      const grd = ctx.createLinearGradient(x, y, x, y + h);
      grd.addColorStop(0, color);
      grd.addColorStop(1, '#090d16');
      ctx.fillStyle = grd;
      this._rr(ctx, x, y, Math.max(h, w * ratio), h, h / 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1;
    this._rr(ctx, x, y, w, h, h / 2);
    ctx.stroke();

    if (label) {
      ctx.font = `800 ${Math.max(9, Math.round(h * 0.92))}px "Segoe UI", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = 'rgba(0,0,0,0.85)';
      ctx.strokeText(label, cx, y + h - 1);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(label, cx, y + h - 1);
    }
  }

  _rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}
