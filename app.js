(function () {
  'use strict';

  /* ============================================
     ThemeManager
     ============================================ */
  class ThemeManager {
    constructor() {
      this.html = document.documentElement;
      this.btn = document.getElementById('theme-toggle');
      this._init();
    }

    _init() {
      const saved = localStorage.getItem('theme');
      if (saved) {
        this.html.dataset.theme = saved;
      } else {
        const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        this.html.dataset.theme = dark ? 'dark' : 'light';
      }
      this.btn.addEventListener('click', () => {
        const next = this.html.dataset.theme === 'dark' ? 'light' : 'dark';
        this.html.dataset.theme = next;
        localStorage.setItem('theme', next);
      });
    }
  }

  /* ============================================
     ParticleSystem
     ============================================ */
  class ParticleSystem {
    constructor(canvasId) {
      this.canvas = document.getElementById(canvasId);
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      this.pts = [];
      this.count = 65;
      this.raf = null;
      this._init();
    }

    _init() {
      this._resize();
      window.addEventListener('resize', () => this._resize());
      this._spawn();
      this._loop();
    }

    _resize() {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    }

    _spawn() {
      const w = this.canvas.width;
      const h = this.canvas.height;
      for (let i = 0; i < this.count; i++) {
        this.pts.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.25,
          vy: (Math.random() - 0.5) * 0.25,
          r: Math.random() * 2.2 + 0.8,
          o: Math.random() * 0.25 + 0.05,
        });
      }
    }

    _loop() {
      const theme = document.documentElement.dataset.theme;
      const rgb = theme === 'dark' ? '200, 220, 255' : '30, 30, 60';

      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

      for (const p of this.pts) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = this.canvas.width;
        if (p.x > this.canvas.width) p.x = 0;
        if (p.y < 0) p.y = this.canvas.height;
        if (p.y > this.canvas.height) p.y = 0;

        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        this.ctx.fillStyle = `rgba(${rgb}, ${p.o})`;
        this.ctx.fill();
      }

      this.raf = requestAnimationFrame(() => this._loop());
    }
  }

  /* ============================================
     RulesConfig
     ============================================ */
  class RulesConfig {
    constructor() {
      this.checks = {
        length: (p) => p.length >= 8,
        uppercase: (p) => /[A-Z]/.test(p),
        number: (p) => /[0-9]/.test(p),
        symbol: (p) => /[^A-Za-z0-9]/.test(p),
        maxlength: (p) => {
          const el = document.getElementById('maxlength-value');
          return p.length <= parseInt(el.value, 10);
        },
      };
    }

    getPolicyStrength(activeRules) {
      const count = activeRules.length;
      if (count === 0) return { level: 'Configura politicas', color: 'var(--danger)', width: 0 };
      if (count <= 2) return { level: 'Basico', color: 'var(--danger)', width: 33 };
      if (count === 3) return { level: 'Intermedio', color: 'var(--warning)', width: 66 };
      return { level: 'Avanzado', color: 'var(--success)', width: 100 };
    }

    getActive() {
      const names = [];
      document.querySelectorAll('.rule-check input').forEach((cb) => {
        if (cb.checked) names.push(cb.closest('.rule-check').dataset.rule);
      });
      return names;
    }

    evaluate(password, activeRules) {
      if (activeRules.length === 0) return { score: 0, met: {} };

      const met = {};
      let ok = 0;
      for (const name of activeRules) {
        const pass = this.checks[name](password);
        met[name] = pass;
        if (pass) ok++;
      }

      return { score: Math.round((ok / activeRules.length) * 100), met };
    }
  }

  /* ============================================
     StrengthUI
     ============================================ */
  class StrengthUI {
    constructor() {
      this.bar = document.getElementById('meter-bar');
      this.label = document.getElementById('strength-label');
      this.labels = document.querySelectorAll('.rule-check');
      this.activeContainer = document.getElementById('active-rules');
      this.ruleMeta = [
        { id: 'length', label: 'Minimo 8 caracteres' },
        { id: 'uppercase', label: 'Incluir mayusculas' },
        { id: 'number', label: 'Incluir numeros' },
        { id: 'symbol', label: 'Incluir simbolos especiales' },
        { id: 'maxlength', label: 'Longitud maxima' },
      ];
      this.ruleItems = {};
      this._buildRules();
    }

    _buildRules() {
      for (const rule of this.ruleMeta) {
        const li = document.createElement('li');
        li.className = 'active-rule';
        li.dataset.rule = rule.id;
        const icon = document.createElement('span');
        icon.className = 'active-rule-icon';
        icon.textContent = '○';
        const text = document.createElement('span');
        text.className = 'active-rule-text';
        text.textContent = rule.label;
        li.appendChild(icon);
        li.appendChild(text);
        this.activeContainer.appendChild(li);
        this.ruleItems[rule.id] = li;
      }
    }

    update(score, met, active) {
      this._bar(score);
      this._label(score);
      this._rules(met, active);
    }

    _bar(score) {
      this.bar.value = score;
      this.bar.className = 'meter-progress';
      const pwd = document.getElementById('password-input').value;
      if (!pwd) return;
      if (score < 50) this.bar.classList.add('weak');
      else if (score < 75) this.bar.classList.add('acceptable');
      else this.bar.classList.add('strong');
    }

    _label(score) {
      this.label.className = 'strength-label';
      const pwd = document.getElementById('password-input').value;

      if (!pwd && score === 0) {
        this.label.textContent = 'Esperando contrasena...';
        this.label.classList.add('neutral');
      } else if (score < 50) {
        this.label.textContent = 'Debil';
        this.label.classList.add('weak');
      } else if (score < 75) {
        this.label.textContent = 'Aceptable';
        this.label.classList.add('acceptable');
      } else {
        this.label.textContent = 'Fuerte';
        this.label.classList.add('strong');
      }
    }

    _rules(met, active) {
      this.labels.forEach((l) => {
        l.classList.toggle('met', !!met[l.dataset.rule]);
      });
      for (const [id, el] of Object.entries(this.ruleItems)) {
        const isActive = active.includes(id);
        el.classList.toggle('inactive', !isActive);
        el.classList.toggle('met', isActive && !!met[id]);
        const icon = el.querySelector('.active-rule-icon');
        icon.textContent = isActive && met[id] ? '✓' : '○';
      }
    }

    reset(passwordAllowed, active) {
      this.bar.value = 0;
      this.bar.className = 'meter-progress';
      this.label.className = 'strength-label neutral';
      this.label.textContent = passwordAllowed
        ? 'Esperando contrasena...'
        : 'Selecciona al menos 4 reglas primero';
      this.labels.forEach((l) => l.classList.remove('met'));
      for (const [id, el] of Object.entries(this.ruleItems)) {
        const isActive = active.includes(id);
        el.classList.toggle('inactive', !isActive);
        el.classList.remove('met');
        const icon = el.querySelector('.active-rule-icon');
        icon.textContent = '○';
      }
    }
  }

  /* ============================================
     Typewriter
     ============================================ */
  class Typewriter {
    constructor() {
      this._timer = null;
      this._el = null;
      this._cursor = null;
    }

    write(el, text, durationMs) {
      this.clear();
      this._el = el;
      el.textContent = '';

      this._cursor = document.createElement('span');
      this._cursor.className = 'cursor';
      el.appendChild(this._cursor);

      const speed = Math.max(10, Math.min(45, Math.floor(durationMs / text.length)));
      let i = 0;

      return new Promise((resolve) => {
        this._timer = setInterval(() => {
          this._cursor.before(document.createTextNode(text[i]));
          i++;
          if (i >= text.length) {
            clearInterval(this._timer);
            this._timer = null;
            if (this._cursor) { this._cursor.remove(); this._cursor = null; }
            resolve();
          }
        }, speed);
      });
    }

    clear() {
      if (this._timer) { clearInterval(this._timer); this._timer = null; }
      if (this._el) { this._el.textContent = ''; this._el = null; }
      this._cursor = null;
    }
  }

  /* ============================================
     SimulationEngine
     ============================================ */
  class SimulationEngine {
    constructor() {
      this.phases = [
        { endMs: 2000, endPct: 0.30, msg: 'Validando entropia de la clave...' },
        { endMs: 4500, endPct: 0.60, msg: 'Inyectando Salt criptografico aleatorio...' },
        { endMs: 6500, endPct: 0.95, msg: 'Aplicando algoritmo de Hashing...' },
        { endMs: 7000, endPct: 1.00, msg: 'Finalizando y preparando almacenamiento...' },
      ];
    }

    phaseDuration(index) {
      if (index === 0) return this.phases[0].endMs;
      return this.phases[index].endMs - this.phases[index - 1].endMs;
    }

    run(onUpdate) {
      return new Promise((resolve) => {
        const start = performance.now();
        const phases = this.phases;
        let currentPhase = -1;

        const tick = () => {
          const now = performance.now();
          const elapsed = now - start;
          const t = Math.min(elapsed / 7000, 1);

          let pi = 0;
          for (let i = 0; i < phases.length; i++) {
            if (elapsed >= phases[i].endMs) pi = i;
            else break;
          }

          const smoothPct = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

          const newPhase = pi !== currentPhase;
          if (newPhase) currentPhase = pi;

          onUpdate({
            progress: smoothPct,
            phaseMessage: newPhase ? phases[pi].msg : null,
            phaseIndex: pi,
          });

          if (t >= 1) { resolve(); }
          else { requestAnimationFrame(tick); }
        };

        requestAnimationFrame(tick);
      });
    }
  }

  /* ============================================
     HashEngine
     ============================================ */
  class HashEngine {
    constructor() {
      this.enc = new TextEncoder();
    }

    async hash(password) {
      const data = this.enc.encode(password);
      const buf = await crypto.subtle.digest('SHA-256', data);
      return this._hex(buf);
    }

    _hex(buf) {
      const bytes = new Uint8Array(buf);
      let h = '';
      for (const b of bytes) h += b.toString(16).padStart(2, '0');
      return h;
    }
  }

  /* ============================================
     StudentReg
     ============================================ */
  class StudentReg {
    constructor() {
      this.overlay = document.getElementById('reg-overlay');
      this.nameEl = document.getElementById('reg-name');
      this.emailEl = document.getElementById('reg-email');
      this.errorEl = document.getElementById('reg-error');
      this.submitEl = document.getElementById('reg-submit');
      this.formEl = document.getElementById('reg-form');
      this._bind();
    }

    show(onReady) {
      this._onReady = onReady;
      this.nameEl.value = '';
      this.emailEl.value = '';
      this.errorEl.textContent = '';
      this.submitEl.disabled = true;
      this.overlay.classList.remove('hidden');
      this.nameEl.focus();
    }

    _bind() {
      const validate = () => {
        this.submitEl.disabled = !this.nameEl.value.trim() || !this.emailEl.value.trim();
        this.errorEl.textContent = '';
      };
      this.nameEl.addEventListener('input', validate);
      this.emailEl.addEventListener('input', validate);
      this.submitEl.disabled = true;
      this.formEl.addEventListener('submit', (e) => {
        e.preventDefault();
        this._submit();
      });
    }

    _submit() {
      const name = this.nameEl.value.trim();
      const email = this.emailEl.value.trim();

      if (!name || !email) return;

      if (!/^[^@\s]+@stbrendans\.edu\.ar$/i.test(email)) {
        this.errorEl.textContent = 'Debes usar tu correo institucional (@stbrendans.edu.ar)';
        this.emailEl.focus();
        return;
      }

      this.overlay.classList.add('hidden');
      this._onReady({ name, email });
    }
  }

  /* ============================================
     ResultsUI
     ============================================ */
  class ResultsUI {
    constructor() {
      this.origEl = document.getElementById('result-original');
      this.hashEl = document.getElementById('result-hash');
      this.overlay = document.getElementById('results-overlay');
      this.panel = document.getElementById('results-panel');
      this.nameEl = document.getElementById('result-student-name');
      this.emailEl = document.getElementById('result-student-email');
      this.closeEl = document.getElementById('results-close');
      this.closeEl.addEventListener('click', () => {
        this.overlay.classList.add('hidden');
      });
    }

    show(password, hashHex, student) {
      this.origEl.textContent = password || '(vacia)';
      this.hashEl.textContent = hashHex;
      if (student) {
        this.nameEl.textContent = student.name;
        this.emailEl.textContent = student.email;
      }
      this.overlay.classList.remove('hidden');
      this.panel.style.animation = 'none';
      void this.panel.offsetWidth;
      this.panel.style.animation = '';
    }
  }

  /* ============================================
     Controller
     ============================================ */
  class Controller {
    constructor(studentData) {
      this._student = studentData;
      this.rules = new RulesConfig();
      this.ui = new StrengthUI();
      this.tw = new Typewriter();
      this.sim = new SimulationEngine();
      this.hash = new HashEngine();
      this.results = new ResultsUI();

      this.inp = document.getElementById('password-input');
      this.btn = document.getElementById('simulate-btn');
      this.vis = document.getElementById('toggle-visibility');
      this.simPanel = document.getElementById('simulation-panel');
      this.simProgress = document.getElementById('sim-progress');
      this.progPct = document.getElementById('progress-percentage');
      this.statusEl = document.getElementById('status-message');
      this.cbs = document.querySelectorAll('.rule-check input[type="checkbox"]');

      this.policyProgress = document.getElementById('policy-progress');
      this.policyLabel = document.getElementById('policy-label');
      this.maxCb = document.getElementById('rule-maxlength');
      this.maxVal = document.getElementById('maxlength-value');

      this._busy = false;
      this._bind();
      this._eval();
    }

    _bind() {
      this.inp.addEventListener('input', () => this._eval());
      this.vis.addEventListener('click', () => {
        this.inp.type = this.inp.type === 'password' ? 'text' : 'password';
      });
      this.cbs.forEach((cb) => cb.addEventListener('change', () => this._eval()));
      this.btn.addEventListener('click', () => this._go());

      this.maxCb.addEventListener('change', () => {
        this.maxVal.disabled = !this.maxCb.checked;
        this._eval();
      });
      this.maxVal.addEventListener('input', () => this._eval());
    }

    _eval() {
      if (this._busy) return;
      const pwd = this.inp.value;
      const active = this.rules.getActive();

      const policy = this.rules.getPolicyStrength(active);
      this.policyProgress.value = policy.width;
      this.policyProgress.className = 'policy-progress';
      this.policyProgress.style.setProperty('--policy-color', policy.color);
      this.policyLabel.textContent = policy.level;
      this.policyLabel.style.color = policy.color;

      const passwordAllowed = active.length >= 4;
      this.inp.disabled = !passwordAllowed;
      this.inp.placeholder = passwordAllowed
        ? 'Escribe tu contrasena...'
        : 'Selecciona al menos 4 reglas primero';

      if (!passwordAllowed) {
        this.ui.reset(passwordAllowed, active);
        this.btn.disabled = true;
        return;
      }

      const { score, met } = this.rules.evaluate(pwd, active);
      this.ui.update(score, met, active);
      this.btn.disabled = score < 100 || !pwd;
    }

    async _go() {
      if (this._busy) return;
      this._busy = true;

      const pwd = this.inp.value;

      this.btn.disabled = true;
      this.inp.disabled = true;
      this.cbs.forEach((cb) => { cb.disabled = true; });
      this.maxVal.disabled = true;

      this.simPanel.classList.remove('hidden');
      document.getElementById('results-overlay').classList.add('hidden');
      this.tw.clear();
      this.statusEl.textContent = '';
      this.simProgress.value = 0;
      this.progPct.textContent = '0%';

      await this.sim.run(({ progress, phaseMessage, phaseIndex }) => {
        this.simProgress.value = progress * 100;

        if (progress >= 1) {
          this.progPct.textContent = 'Completado';
        } else {
          this.progPct.textContent = Math.round(progress * 100) + '%';
        }

        if (phaseMessage) {
          const dur = this.sim.phaseDuration(phaseIndex);
          this.tw.write(this.statusEl, phaseMessage, dur);
        }
      });

      let hashHex;
      try {
        hashHex = await this.hash.hash(pwd);
      } catch {
        hashHex = 'Error: Web Crypto API no disponible en este contexto.';
      }

      this.results.show(pwd, hashHex, this._student);

      this.inp.disabled = false;
      this.cbs.forEach((cb) => { cb.disabled = false; });
      this.maxVal.disabled = !this.maxCb.checked;
      this._busy = false;
      this._eval();
    }
  }

  /* ============================================
     Boot
     ============================================ */
  document.addEventListener('DOMContentLoaded', () => {
    new ThemeManager();
    new ParticleSystem('particles-canvas');
    const reg = new StudentReg();
    reg.show((data) => {
      new Controller(data);
    });
  });
})();
