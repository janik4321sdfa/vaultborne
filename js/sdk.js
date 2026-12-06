// Vaultborne — Platform SDK Adapter (CrazyGames SDK v3 + Safe Standalone)
const STORAGE_KEY = 'vaultborne_save_v1';

class PlatformSDK {
  constructor() {
    this.platform = 'standalone';
    this.cg = null;
    this.ready = false;
    this.muted = false;
    this.adActive = false;
    this.adsDisabled = false;
    this._gameplayState = null;
    this._lastGameplayTs = 0;
    this._lastHappyTs = 0;
    this._gameplayTimer = null;
    this._muteListeners = [];
    this._pauseListeners = [];
  }

  async init() {
    const isCGHost = /crazygames\.com|crazygames\.cdn|1001juegos\.com|speelspelletjes\.nl|spiele-kostenlos-online\.de/i.test(
      (document.referrer || '') + ' ' + location.hostname
    );

    if (!window.CrazyGames && isCGHost) {
      await new Promise((resolve) => {
        const start = performance.now();
        const t = setInterval(() => {
          if (window.CrazyGames || performance.now() - start > 900) {
            clearInterval(t);
            resolve();
          }
        }, 40);
      });
    }

    if (window.CrazyGames && window.CrazyGames.SDK) {
      try {
        await Promise.race([
          window.CrazyGames.SDK.init(),
          new Promise((_, rej) => setTimeout(() => rej(new Error('cg-init-timeout')), 1200)),
        ]);
        this.cg = window.CrazyGames.SDK;
        this.platform = 'crazygames';
        try {
          const settings = this.cg.game.settings || {};
          this.muted = !!settings.muteAudio;
          this.cg.game.addSettingsChangeListener((newSettings) => {
            if (newSettings && typeof newSettings.muteAudio === 'boolean') {
              this.muted = newSettings.muteAudio;
              this._muteListeners.forEach((fn) => fn(this.muted));
            }
          });
        } catch (_) {}
      } catch (_) {
        this.cg = null;
        this.platform = 'standalone';
      }
    }

    this.ready = true;
    return this.platform;
  }

  onMuteChange(fn) {
    this._muteListeners.push(fn);
  }

  onPauseChange(fn) {
    this._pauseListeners.push(fn);
  }

  isMuted() {
    return this.muted;
  }

  isRewardedAvailable() {
    if (this.platform === 'crazygames') {
      return !this.adsDisabled;
    }
    return true;
  }

  _dispatchGameplay(want) {
    if (!this.cg || !this.cg.game) return;
    if (this._gameplayState === want) return;
    const now = performance.now();
    const wait = 1150 - (now - this._lastGameplayTs);
    if (this._gameplayTimer) {
      clearTimeout(this._gameplayTimer);
      this._gameplayTimer = null;
    }
    const exec = () => {
      if (this._gameplayState === want) return;
      this._gameplayState = want;
      this._lastGameplayTs = performance.now();
      try {
        if (want === 'start') this.cg.game.gameplayStart();
        else this.cg.game.gameplayStop();
      } catch (_) {}
    };
    if (wait <= 0) exec();
    else this._gameplayTimer = setTimeout(exec, wait);
  }

  gameplayStart() {
    this._dispatchGameplay('start');
  }

  gameplayStop() {
    this._dispatchGameplay('stop');
  }

  happytime() {
    const now = performance.now();
    if (now - this._lastHappyTs < 1200) return;
    this._lastHappyTs = now;
    try {
      if (this.cg && this.cg.game) this.cg.game.happytime();
    } catch (_) {}
  }

  async loadData() {
    let raw = null;
    if (this.cg && this.cg.data) {
      try {
        raw = this.cg.data.getItem(STORAGE_KEY);
      } catch (_) {}
    }
    if (!raw) {
      try {
        raw = localStorage.getItem(STORAGE_KEY);
      } catch (_) {}
    }
    if (!raw) return null;
    try {
      return typeof raw === 'string' ? JSON.parse(raw) : raw;
    } catch (_) {
      return null;
    }
  }

  saveData(obj) {
    const str = JSON.stringify(obj);
    if (this.cg && this.cg.data) {
      try {
        this.cg.data.setItem(STORAGE_KEY, str);
      } catch (_) {}
    }
    try {
      localStorage.setItem(STORAGE_KEY, str);
    } catch (_) {}
  }

  requestAd(type = 'rewarded') {
    if (this.adActive) return Promise.resolve({ ok: false, reason: 'busy' });
    this.adActive = true;
    this._pauseListeners.forEach((fn) => fn(true));

    if (!this.cg || !this.cg.ad) {
      // Standalone / preview fallback: brief smooth confirmation, no broken button
      return new Promise((resolve) => {
        setTimeout(() => {
          this.adActive = false;
          this._pauseListeners.forEach((fn) => fn(false));
          resolve({ ok: true, simulated: true });
        }, 350);
      });
    }

    return new Promise((resolve) => {
      let finished = false;
      const done = (ok, reason = '') => {
        if (finished) return;
        finished = true;
        this.adActive = false;
        this._muteListeners.forEach((fn) => fn(this.muted));
        this._pauseListeners.forEach((fn) => fn(false));
        resolve({ ok, reason });
      };

      const callbacks = {
        adStarted: () => {
          this._muteListeners.forEach((fn) => fn(true));
        },
        adFinished: () => {
          done(true, 'finished');
        },
        adError: (err) => {
          const msg = String((err && (err.code || err.message || err)) || '');
          if (/adblock|disabled|unfilled|noAd/i.test(msg)) {
            if (/disabled/i.test(msg)) this.adsDisabled = true;
          }
          done(false, msg || 'error');
        },
      };

      try {
        this.cg.ad.requestAd(type, callbacks);
      } catch (e) {
        done(false, String(e));
      }
    });
  }
}

export const sdk = new PlatformSDK();
