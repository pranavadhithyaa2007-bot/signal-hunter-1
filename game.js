(() => {
  "use strict";

  // ------------------------------------------------------------
  // DOM References
  // ------------------------------------------------------------
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const scopeCanvas = document.getElementById("scopeCanvas");
  const scopeCtx = scopeCanvas.getContext("2d");

  const hudTopLeft = document.getElementById("hud-top-left");
  const hudCompass = document.getElementById("hud-compass");
  const hudTopRight = document.getElementById("hud-top-right");
  const hudTuner = document.getElementById("hud-tuner");
  const hudControls = document.getElementById("hud-controls");

  const compassNeedleEl = document.getElementById("compass-needle");
  const compassNeedleTipEl = compassNeedleEl ? compassNeedleEl.querySelector(".needle-tip") : null;
  const compassTargetEl = document.getElementById("compass-target");
  const compassDegEl = document.getElementById("compass-deg");
  const compassDistEl = document.getElementById("compass-dist");

  const sectorBadgeEl = document.getElementById("sector-badge");
  const sectorNameEl = document.getElementById("sector-name");
  const batteryBarEl = document.getElementById("battery-bar");
  const batteryValEl = document.getElementById("battery-val");
  const signalDotsEl = document.getElementById("signal-dots");
  const signalCountEl = document.getElementById("signal-count");
  const missionStatusEl = document.getElementById("mission-status");
  const timerValEl = document.getElementById("timer-val");
  const scoreValEl = document.getElementById("score-val");

  const freqValEl = document.getElementById("freq-val");
  const freqLockBadgeEl = document.getElementById("freq-lock-badge");
  const dialNeedleEl = document.getElementById("dial-needle");
  const dialGhostsEl = document.getElementById("dial-ghosts");
  const strengthDbEl = document.getElementById("strength-db");
  const strengthPctEl = document.getElementById("strength-pct");
  const signalTrendEl = document.getElementById("signal-trend");
  const signalMeterSegs = Array.from(document.querySelectorAll("#signal-meter .meter-seg"));
  const bearingTxtEl = document.getElementById("bearing-txt");

  const toastEl = document.getElementById("transmission-toast");
  const toastKickerEl = document.getElementById("toast-kicker");
  const toastTitleEl = document.getElementById("toast-title");
  const toastBodyEl = document.getElementById("toast-body");

  const overlayStart = document.getElementById("overlay-start");
  const overlayPause = document.getElementById("overlay-pause");
  const overlaySector = document.getElementById("overlay-sector");
  const overlayPuzzle = document.getElementById("overlay-puzzle");
  const overlayEnd = document.getElementById("overlay-end");

  const puzzleCanvas = document.getElementById("puzzleCanvas");
  const puzzleCtx = puzzleCanvas ? puzzleCanvas.getContext("2d") : null;
  const puzFreqEl = document.getElementById("puz-freq");
  const puzPhaseEl = document.getElementById("puz-phase");
  const puzAmpEl = document.getElementById("puz-amp");
  const puzFreqValEl = document.getElementById("puz-freq-val");
  const puzPhaseValEl = document.getElementById("puz-phase-val");
  const puzAmpValEl = document.getElementById("puz-amp-val");
  const puzFreqPillEl = document.getElementById("puz-freq-pill");
  const puzPhasePillEl = document.getElementById("puz-phase-pill");
  const puzAmpPillEl = document.getElementById("puz-amp-pill");
  const puzzleMatchPctEl = document.getElementById("puzzle-match-pct");
  const btnPuzzleCancel = document.getElementById("btn-puzzle-cancel");
  const btnPuzzleConfirm = document.getElementById("btn-puzzle-confirm");

  const btnStart = document.getElementById("btn-start");
  const btnLvl1 = document.getElementById("btn-lvl-1");
  const btnLvl2 = document.getElementById("btn-lvl-2");
  const lvl2StatusEl = document.getElementById("lvl-2-status");
  const btnResume = document.getElementById("btn-resume");
  const btnRestart = document.getElementById("btn-restart");
  const btnNextSector = document.getElementById("btn-next-sector");
  const btnSectorRestart = document.getElementById("btn-sector-restart");
  const btnHudRestart = document.getElementById("btn-hud-restart");
  const btnEndMenu = document.getElementById("btn-end-menu");
  const btnRetry = document.getElementById("btn-retry");
  const btnMute = document.getElementById("btn-mute");
  const btnPause = document.getElementById("btn-pause");

  const sectorClearKickerEl = document.getElementById("sector-clear-kicker");
  const sectorClearTitleEl = document.getElementById("sector-clear-title");
  const sectorSummaryEl = document.getElementById("sector-summary");

  const endKickerEl = document.getElementById("end-kicker");
  const endTitleEl = document.getElementById("end-title");
  const endSubtitleEl = document.getElementById("end-subtitle");
  const endSummaryEl = document.getElementById("end-summary");

  // ------------------------------------------------------------
  // Constants & Sector Definitions
  // ------------------------------------------------------------
  const FREQ_MIN = 88.0;
  const FREQ_MAX = 108.0;
  const FREQ_STEP = 0.2;

  const SIGNAL_ZONES = {
    weak: { radius: 420, label: "WEAK ZONE", color: "89, 213, 255", hex: "#59d5ff" },
    medium: { radius: 255, label: "MEDIUM ZONE", color: "247, 185, 85", hex: "#f7b955" },
    strong: { radius: 120, label: "STRONG ZONE", color: "77, 240, 184", hex: "#4df0b8" },
  };

  function getSignalZone(d, scale = 1) {
    if (d <= SIGNAL_ZONES.strong.radius * scale) return "STRONG";
    if (d <= SIGNAL_ZONES.medium.radius * scale) return "MEDIUM";
    if (d <= SIGNAL_ZONES.weak.radius * scale) return "WEAK";
    return "NONE";
  }

  const SECTORS = [
    {
      code: "SECTOR 01",
      name: "Pine Relay Basin",
      worldW: 2100,
      worldH: 1500,
      beacons: 3,
      cells: 5,
      anomalies: 2,
      trees: 112,
      rocks: 34,
      lakes: 3,
      palette: {
        groundA: "#0d1f1b",
        groundB: "#173026",
        pathEdge: "#2d2419",
        pathFill: "#4a3b2a",
        pathInner: "#5e4c36",
        grid: "rgba(96, 180, 152, 0.045)",
        water: "#0c2e38",
        waterEdge: "rgba(89, 213, 255, 0.28)",
        treeDark: "#091813",
        treeMid: "#183e2f",
        treeLight: "#2e644a",
        rock: "#334241",
        rockHi: "#566b68",
        moss: "#346e48",
        ambient: "rgba(4, 14, 13, 0.54)",
        firefly: "#86ffcb",
      },
      logs: [
        ["ALPHA", "Relay mast online. Weather front moving east."],
        ["BRAVO", "Supply crate left near the twin boulders."],
        ["CHARLIE", "Final uplink armed — return to the central tower."],
      ],
    },
    {
      code: "LEVEL 2",
      name: "Dark Mountain Ridge",
      worldW: 2300,
      worldH: 1650,
      beacons: 4,
      cells: 6,
      anomalies: 4,
      trees: 36,
      rocks: 58,
      lakes: 2,
      palette: {
        groundA: "#0c0f16",
        groundB: "#171d29",
        pathEdge: "#181f2c",
        pathFill: "#2d3748",
        pathInner: "#435169",
        grid: "rgba(130, 170, 235, 0.055)",
        water: "#0a1c2e",
        waterEdge: "rgba(120, 195, 255, 0.34)",
        treeDark: "#0b111a",
        treeMid: "#192638",
        treeLight: "#2c405c",
        rock: "#2a3140",
        rockHi: "#56637a",
        moss: "#28404a",
        ambient: "rgba(4, 6, 13, 0.7)",
        firefly: "#9ec5ff",
      },
      logs: [
        ["RIDGE", "Storm clouds pressing over the obsidian peaks."],
        ["SUMMIT", "Cold wind interference — sweep slowly to hold carrier lock."],
        ["CRAG", "Abandoned weather relay found above the north scree."],
        ["OBSIDIAN", "Hidden mountain transmitter located near the jagged ridge!"],
      ],
    },
    {
      code: "SECTOR 03",
      name: "Aurora Permafrost",
      worldW: 2500,
      worldH: 1800,
      beacons: 5,
      cells: 7,
      anomalies: 6,
      trees: 54,
      rocks: 34,
      lakes: 4,
      palette: {
        groundA: "#101b27",
        groundB: "#162535",
        grid: "rgba(115, 210, 255, 0.065)",
        water: "#0a2236",
        waterEdge: "rgba(130, 224, 255, 0.35)",
        treeDark: "#0c1824",
        treeMid: "#1e384e",
        treeLight: "#365f7a",
        rock: "#334457",
        rockHi: "#56708a",
        ambient: "rgba(5, 11, 22, 0.58)",
        firefly: "#8ee6ff",
      },
      logs: [
        ["HOTEL", "Sub-zero wind. Radio propagation is crystal clear."],
        ["INDIA", "Ionospheric interference peaking near the lakes."],
        ["JULIET", "Backup generator holding at 62%."],
        ["KILO", "Deep-space carrier wave detected above the ridge."],
        ["LIMA", "Network restored. Central tower ready for extraction."],
      ],
    },
  ];

  // ------------------------------------------------------------
  // Procedural Web Audio Engine
  // ------------------------------------------------------------
  const audio = {
    ctx: null,
    muted: false,
    staticGain: null,
    beepCooldown: 0,
    init() {
      if (this.ctx) {
        if (this.ctx.state === "suspended") this.ctx.resume();
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();

      // Subtle continuous radio static hiss
      const bufferSize = this.ctx.sampleRate * 2;
      const noiseBuf = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.25;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = noiseBuf;
      src.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1400;
      filter.Q.value = 0.8;

      this.staticGain = this.ctx.createGain();
      this.staticGain.gain.value = 0;

      src.connect(filter);
      filter.connect(this.staticGain);
      this.staticGain.connect(this.ctx.destination);
      src.start();
    },
    setStatic(level) {
      if (!this.ctx || !this.staticGain) return;
      const target = this.muted || state.mode !== "playing" ? 0 : Math.min(0.035, Math.max(0, level * 0.035));
      this.staticGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
    },
    tone(freq, dur, type = "sine", vol = 0.08, slideTo = null) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + dur);
      }
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    },
    ping() {
      this.tone(540, 0.32, "sine", 0.11, 1180);
      this.tone(270, 0.45, "triangle", 0.05, 590);
    },
    echo(strength) {
      this.tone(680 + strength * 380, 0.18, "sine", 0.05 + strength * 0.05);
    },
    tuneTick(locked) {
      this.tone(locked ? 980 : 320, 0.045, locked ? "sine" : "triangle", locked ? 0.055 : 0.025);
    },
    pickup() {
      this.tone(520, 0.12, "triangle", 0.09, 780);
      setTimeout(() => this.tone(780, 0.18, "sine", 0.09, 1040), 70);
    },
    decodeComplete() {
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((n, i) => {
        setTimeout(() => this.tone(n, 0.28, "triangle", 0.09), i * 80);
      });
    },
    damage() {
      this.tone(150, 0.24, "sawtooth", 0.08, 65);
    },
    dash() {
      this.tone(360, 0.14, "triangle", 0.055, 130);
    },
    towerReady() {
      const notes = [392, 523.25, 659.25, 783.99];
      notes.forEach((n, i) => {
        setTimeout(() => this.tone(n, 0.4, "sine", 0.1), i * 110);
      });
    },
    victory() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        setTimeout(() => this.tone(n, 0.42, "triangle", 0.11), i * 115);
      });
    },
    gameOver() {
      const notes = [311.13, 277.18, 233.08, 174.61];
      notes.forEach((n, i) => {
        setTimeout(() => this.tone(n, 0.36, "sawtooth", 0.065), i * 130);
      });
    },
  };

  // ------------------------------------------------------------
  // Game State
  // ------------------------------------------------------------
  // Load saved level unlock progress
  let savedUnlocked = 1;
  try {
    savedUnlocked = Math.max(1, parseInt(localStorage.getItem("signalHunterUnlockedLevel") || "1", 10) || 1);
  } catch {
    savedUnlocked = 1;
  }

  const state = {
    mode: "title", // title | playing | paused | sector_clear | game_over | victory
    sectorIndex: 0,
    selectedLevel: 0,
    unlockedLevel: savedUnlocked,
    score: 0,
    totalDecoded: 0,
    timeElapsed: 0,
    sectorTime: 0,
    pingsUsed: 0,
    shake: 0,
    toastTimer: 0,
    lastFrame: 0,
    viewW: window.innerWidth,
    viewH: window.innerHeight,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
  };

  const input = {
    keys: new Set(),
    mouseX: window.innerWidth / 2,
    mouseY: window.innerHeight / 2,
    mouseMoved: false,
  };

  let world = null;
  let player = null;
  let cam = { x: 0, y: 0 };

  // ------------------------------------------------------------
  // Utility Helpers
  // ------------------------------------------------------------
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
  const rand = (min, max) => min + Math.random() * (max - min);

  function angleDiff(a, b) {
    let d = a - b;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function resize() {
    state.viewW = window.innerWidth;
    state.viewH = window.innerHeight;
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(state.viewW * state.dpr);
    canvas.height = Math.floor(state.viewH * state.dpr);
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  }
  window.addEventListener("resize", resize);
  resize();

  function showToast(kicker, title, body, duration = 4.2) {
    toastKickerEl.textContent = kicker;
    toastTitleEl.textContent = title;
    toastBodyEl.textContent = body;
    toastEl.classList.remove("hidden");
    state.toastTimer = duration;
  }

  function hideOverlays() {
    overlayStart.classList.add("hidden");
    overlayPause.classList.add("hidden");
    overlaySector.classList.add("hidden");
    if (overlayPuzzle) overlayPuzzle.classList.add("hidden");
    overlayEnd.classList.add("hidden");
  }

  function setHudVisible(visible) {
    const fn = visible ? "remove" : "add";
    hudTopLeft.classList[fn]("hidden");
    hudCompass.classList[fn]("hidden");
    hudTopRight.classList[fn]("hidden");
    hudTuner.classList[fn]("hidden");
    hudControls.classList[fn]("hidden");
  }

  // ------------------------------------------------------------
  // World Generation
  // ------------------------------------------------------------
  function isClearOf(list, x, y, pad) {
    for (const item of list) {
      if (dist(x, y, item.x, item.y) < item.r + pad) return false;
    }
    return true;
  }

  function buildSector(index) {
    const cfg = SECTORS[index];
    const cx = cfg.worldW / 2;
    const cy = cfg.worldH / 2;

    const obstacles = [];
    const barriers = [];
    const buildings = [];
    const hazards = [];
    const drones = [];
    const lakes = [];
    const beacons = [];
    const paths = [];
    const cells = [];
    const anomalies = [];
    const fireflies = [];
    const tufts = [];
    const pings = [];
    const particles = [];
    const footsteps = [];

    const tower = { x: cx, y: cy, r: 42, active: false, pulse: 0 };

    // Helper: distance from point to any polyline path segment
    function distToPathPoint(px, py, pts) {
      let best = Infinity;
      for (let i = 0; i < pts.length - 1; i++) {
        const ax = pts[i].x, ay = pts[i].y;
        const bx = pts[i + 1].x, by = pts[i + 1].y;
        const dx = bx - ax, dy = by - ay;
        const lenSq = dx * dx + dy * dy;
        const t = lenSq > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1) : 0;
        const d = dist(px, py, ax + dx * t, ay + dy * t);
        if (d < best) best = d;
      }
      return best;
    }

    function isClearOfPaths(x, y, pad) {
      for (const p of paths) {
        if (distToPathPoint(x, y, p.pts) < p.width * 0.5 + pad) return false;
      }
      return true;
    }

    function makeWindingPath(sx, sy, ex, ey, width, hidden = false) {
      const pts = [];
      const steps = 14;
      const ang = Math.atan2(ey - sy, ex - sx);
      const perpX = -Math.sin(ang);
      const perpY = Math.cos(ang);
      const waveA = rand(38, 86) * (Math.random() < 0.5 ? -1 : 1);
      const waveB = rand(22, 48) * (Math.random() < 0.5 ? -1 : 1);
      const stopT = hidden ? 0.72 : 1.0; // hidden trail fades out before the secret grove
      for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * stopT;
        const env = Math.sin(t * Math.PI);
        const offset = (Math.sin(t * Math.PI * 2) * waveA + Math.sin(t * Math.PI * 4) * waveB) * env;
        pts.push({
          x: sx + (ex - sx) * t + perpX * offset,
          y: sy + (ey - sy) * t + perpY * offset,
        });
      }
      // Scatter a few small pebbles along the edges
      const pebbles = [];
      for (let i = 1; i < pts.length - 1; i++) {
        if (Math.random() < 0.65) {
          const side = Math.random() < 0.5 ? -1 : 1;
          pebbles.push({
            x: pts[i].x + perpX * side * (width * 0.42 + rand(-4, 6)),
            y: pts[i].y + perpY * side * (width * 0.42 + rand(-4, 6)),
            r: rand(2.2, 4.4),
          });
        }
      }
      return { pts, width, pebbles, hidden };
    }

    // Lakes (soft slow-down / visual landmarks, non-blocking edges avoided for spawn)
    for (let i = 0; i < cfg.lakes; i++) {
      let lx, ly, lr;
      let tries = 0;
      do {
        lx = rand(220, cfg.worldW - 220);
        ly = rand(220, cfg.worldH - 220);
        lr = rand(75, 130);
        tries++;
      } while (
        tries < 40 &&
        (dist(lx, ly, cx, cy) < lr + 200 || !isClearOf(lakes, lx, ly, lr + 80))
      );
      lakes.push({ x: lx, y: ly, r: lr, wobble: rand(0, Math.PI * 2) });
    }

    // Generate Beacons around distinct angular sectors so exploration feels deliberate
    const usedFreqs = [];
    for (let i = 0; i < cfg.beacons; i++) {
      const baseAngle = (i / cfg.beacons) * Math.PI * 2 + rand(-0.32, 0.32);
      const radius = rand(Math.min(cfg.worldW, cfg.worldH) * 0.28, Math.min(cfg.worldW, cfg.worldH) * 0.42);
      let bx = clamp(cx + Math.cos(baseAngle) * radius, 170, cfg.worldW - 170);
      let by = clamp(cy + Math.sin(baseAngle) * radius, 170, cfg.worldH - 170);

      // Push out of lakes
      for (const lake of lakes) {
        const d = dist(bx, by, lake.x, lake.y);
        if (d < lake.r + 75) {
          const ang = Math.atan2(by - lake.y, bx - lake.x);
          bx = clamp(lake.x + Math.cos(ang) * (lake.r + 95), 160, cfg.worldW - 160);
          by = clamp(lake.y + Math.sin(ang) * (lake.r + 95), 160, cfg.worldH - 160);
        }
      }

      // Unique frequency spaced by at least 2.2 MHz
      let freq = 90;
      let ftries = 0;
      do {
        freq = Math.round(rand(FREQ_MIN + 1.0, FREQ_MAX - 1.0) / FREQ_STEP) * FREQ_STEP;
        freq = Number(freq.toFixed(1));
        ftries++;
      } while (ftries < 60 && usedFreqs.some((f) => Math.abs(f - freq) < 2.2));
      usedFreqs.push(freq);

      const logPair = cfg.logs[i] || [`NODE-${i + 1}`, "Encrypted signal decoded."];
      const isHidden = i === cfg.beacons - 1; // last beacon is tucked in a secret rocky grove
      const isHighPower = isHidden && index >= 1; // Level 2+ hidden transmitter is high-power & frequency-hopping
      const hopFreqs = isHighPower
        ? [
            freq,
            Number(clamp(freq + (freq > 98 ? -4.2 : 4.2), FREQ_MIN + 0.8, FREQ_MAX - 0.8).toFixed(1)),
            Number(clamp(freq + (freq > 100 ? -8.4 : freq < 95 ? 8.4 : -3.4), FREQ_MIN + 0.8, FREQ_MAX - 0.8).toFixed(1)),
          ]
        : null;
      beacons.push({
        x: bx,
        y: by,
        r: 22,
        freq,
        callsign: isHighPower ? `${logPair[0]} [HV-HOP]` : isHidden ? `${logPair[0]} [HIDDEN]` : logPair[0],
        log: isHighPower
          ? `High-power hopping transmitter secured! ${logPair[1]}`
          : isHidden
            ? `Hidden signal found in the grove! ${logPair[1]}`
            : logPair[1],
        isHidden,
        isHighPower,
        powerScale: isHighPower ? 1.3 : 1.0,
        hopFreqs,
        hopIndex: 0,
        hopInterval: 7.5,
        hopTimer: 7.5,
        decoded: false,
        progress: 0,
        revealed: 0, // fades when pinged
        discovered: false,
        phase: rand(0, Math.PI * 2),
      });

      // Carve a winding dirt path from the central tower toward each beacon
      paths.push(makeWindingPath(cx, cy, bx, by, isHidden ? 38 : 48, isHidden));
    }

    // Collectible battery items (standard cells + rare heavy packs)
    const totalCells = cfg.cells + 3;
    for (let i = 0; i < totalCells; i++) {
      let px, py;
      let tries = 0;
      do {
        px = rand(140, cfg.worldW - 140);
        py = rand(140, cfg.worldH - 140);
        tries++;
      } while (
        tries < 40 &&
        (dist(px, py, cx, cy) < 130 || !isClearOf(lakes, px, py, 36) || !isClearOf(beacons, px, py, 60))
      );
      const isHeavy = i % 3 === 0;
      cells.push({
        x: px,
        y: py,
        r: isHeavy ? 16 : 14,
        isHeavy,
        charge: isHeavy ? 45 : 25,
        taken: false,
        phase: rand(0, Math.PI * 2),
      });
    }

    // Secret rocky pine grove around the hidden beacon (leaves a walk-in gap facing the path)
    const hiddenBeacon = beacons.find((b) => b.isHidden);
    if (hiddenBeacon) {
      const gapAng = Math.atan2(cy - hiddenBeacon.y, cx - hiddenBeacon.x);
      for (let k = 0; k < 7; k++) {
        const a = gapAng + 0.55 + (k / 6) * (Math.PI * 2 - 1.1);
        const gx = hiddenBeacon.x + Math.cos(a) * (k % 2 === 0 ? 74 : 86);
        const gy = hiddenBeacon.y + Math.sin(a) * (k % 2 === 0 ? 74 : 86);
        if (k % 2 === 0) {
          const verts = [];
          const count = 6 + Math.floor(Math.random() * 2);
          for (let j = 0; j < count; j++) verts.push({ a: (j / count) * Math.PI * 2, m: rand(0.78, 1.12) });
          obstacles.push({ kind: "rock", x: gx, y: gy, r: rand(19, 25), verts, mossy: true });
        } else {
          obstacles.push({ kind: "tree", x: gx, y: gy, r: 21, canopy: 40, sway: rand(0, 6.28), pine: true });
        }
      }
    }

    // Obstacles: rocks
    for (let i = 0; i < cfg.rocks; i++) {
      let rx, ry, rr;
      let tries = 0;
      do {
        rx = rand(90, cfg.worldW - 90);
        ry = rand(90, cfg.worldH - 90);
        rr = rand(18, 34);
        tries++;
      } while (
        tries < 40 &&
        (dist(rx, ry, cx, cy) < (index === 1 ? 375 : 155) ||
          !isClearOfPaths(rx, ry, rr + 16) ||
          !isClearOf(beacons, rx, ry, rr + 64) ||
          !isClearOf(cells, rx, ry, rr + 38) ||
          !isClearOf(lakes, rx, ry, rr + 14) ||
          !isClearOf(obstacles, rx, ry, rr + 22))
      );
      if (tries < 40) {
        const verts = [];
        const count = 6 + Math.floor(Math.random() * 3);
        for (let k = 0; k < count; k++) {
          const a = (k / count) * Math.PI * 2;
          verts.push({ a, m: rand(0.76, 1.12) });
        }
        obstacles.push({ kind: "rock", x: rx, y: ry, r: rr, verts, mossy: Math.random() < 0.72 });
      }
    }

    // Obstacles: trees
    for (let i = 0; i < cfg.trees; i++) {
      let tx, ty, tr;
      let tries = 0;
      do {
        tx = rand(70, cfg.worldW - 70);
        ty = rand(70, cfg.worldH - 70);
        tr = rand(16, 26);
        tries++;
      } while (
        tries < 45 &&
        (dist(tx, ty, cx, cy) < (index === 1 ? 375 : 155) ||
          !isClearOfPaths(tx, ty, tr + 14) ||
          !isClearOf(beacons, tx, ty, tr + 66) ||
          !isClearOf(cells, tx, ty, tr + 40) ||
          !isClearOf(lakes, tx, ty, tr + 16) ||
          !isClearOf(obstacles, tx, ty, tr + 24))
      );
      if (tries < 45) {
        obstacles.push({
          kind: "tree",
          x: tx,
          y: ty,
          r: tr,
          canopy: tr * rand(1.5, 1.95),
          sway: rand(0, 6.28),
          pine: index === 0 || index === 2 || Math.random() < 0.5,
        });
      }
    }

    // Forest / Mountain Barriers
    if (index === 1) {
      // LEVEL 2: Mountain Research Station compound around the central tower
      const compoundBuildings = [
        { x: cx - 220, y: cy - 175, w: 128, h: 82, kind: "lab", label: "LAB-01" },
        { x: cx + 100, y: cy - 180, w: 108, h: 78, kind: "gen", label: "GEN-02" },
        { x: cx - 210, y: cy + 125, w: 112, h: 72, kind: "hab", label: "HAB-03" },
        { x: cx + 145, y: cy + 150, w: 84, h: 84, kind: "dome", label: "RADOME" },
      ];
      for (const bld of compoundBuildings) {
        buildings.push(bld);
      }

      // Perimeter electric fences with wide walkable gates on N/S/E/W
      const fx1 = cx - 320, fx2 = cx + 320;
      const fy1 = cy - 260, fy2 = cy + 260;
      const eFences = [
        // Top left & right (north gate gap in center)
        [fx1, fy1, cx - 75, fy1],
        [cx + 75, fy1, fx2, fy1],
        // Bottom left & right (south gate gap in center)
        [fx1, fy2, cx - 75, fy2],
        [cx + 75, fy2, fx2, fy2],
        // West top & bottom (west gate gap)
        [fx1, fy1, fx1, cy - 68],
        [fx1, cy + 68, fx1, fy2],
        // East top & bottom (east gate gap)
        [fx2, fy1, fx2, cy - 68],
        [fx2, cy + 68, fx2, fy2],
      ];
      for (const [x1, y1, x2, y2] of eFences) {
        barriers.push({
          kind: "electric",
          x1,
          y1,
          x2,
          y2,
          cx: (x1 + x2) / 2,
          cy: (y1 + y2) / 2,
          r: 10,
          ang: Math.atan2(y2 - y1, x2 - x1),
          len: Math.hypot(x2 - x1, y2 - y1),
          phase: rand(0, Math.PI * 2),
        });
      }

      // Additional scattered mountain electric fence segments guarding approaches
      for (let i = 0; i < 6; i++) {
        let tries = 0;
        while (tries < 35) {
          tries++;
          const bx = rand(210, cfg.worldW - 210);
          const by = rand(210, cfg.worldH - 210);
          const ang = rand(0, Math.PI);
          const halfLen = rand(46, 72);
          const x1 = bx - Math.cos(ang) * halfLen;
          const y1 = by - Math.sin(ang) * halfLen;
          const x2 = bx + Math.cos(ang) * halfLen;
          const y2 = by + Math.sin(ang) * halfLen;
          if (
            dist(bx, by, cx, cy) < 420 ||
            !isClearOfPaths(bx, by, halfLen * 0.55 + 24) ||
            !isClearOf(beacons, bx, by, halfLen + 78) ||
            !isClearOf(cells, bx, by, halfLen + 38) ||
            !isClearOf(lakes, bx, by, halfLen + 20)
          ) {
            continue;
          }
          barriers.push({
            kind: "electric",
            x1,
            y1,
            x2,
            y2,
            cx: bx,
            cy: by,
            r: 10,
            ang,
            len: halfLen * 2,
            phase: rand(0, Math.PI * 2),
          });
          break;
        }
      }

      // Dangerous mountain paths (unstable scree / electrified cable faults along trails)
      for (const p of paths) {
        if (p.pts.length < 6) continue;
        const idxs = [Math.floor(p.pts.length * 0.42), Math.floor(p.pts.length * 0.68)];
        for (const k of idxs) {
          const pt = p.pts[k];
          if (dist(pt.x, pt.y, cx, cy) < 340) continue;
          if (!isClearOf(beacons, pt.x, pt.y, 110)) continue;
          hazards.push({
            x: pt.x,
            y: pt.y,
            r: rand(36, 48),
            kind: Math.random() < 0.5 ? "voltage" : "rockslide",
            phase: rand(0, Math.PI * 2),
          });
        }
      }
    } else {
      // Forest Barriers: fallen mossy logs & weathered wooden rail fences
      const barrierCount = 14;
      for (let i = 0; i < barrierCount; i++) {
        let tries = 0;
        while (tries < 40) {
          tries++;
          const bx = rand(180, cfg.worldW - 180);
          const by = rand(180, cfg.worldH - 180);
          const ang = rand(0, Math.PI);
          const halfLen = rand(42, 68);
          const x1 = bx - Math.cos(ang) * halfLen;
          const y1 = by - Math.sin(ang) * halfLen;
          const x2 = bx + Math.cos(ang) * halfLen;
          const y2 = by + Math.sin(ang) * halfLen;
          const radius = rand(11, 14);
          const kind = i % 2 === 0 ? "log" : "fence";

          if (
            dist(bx, by, cx, cy) < 185 ||
            !isClearOfPaths(bx, by, halfLen * 0.6 + 26) ||
            !isClearOfPaths(x1, y1, 24) ||
            !isClearOfPaths(x2, y2, 24) ||
            !isClearOf(beacons, bx, by, halfLen + 74) ||
            !isClearOf(cells, bx, by, halfLen + 40) ||
            !isClearOf(lakes, bx, by, halfLen + 18) ||
            !isClearOf(obstacles, bx, by, halfLen * 0.5 + 22)
          ) {
            continue;
          }
          barriers.push({ kind, x1, y1, x2, y2, cx: bx, cy: by, r: radius, ang, len: halfLen * 2 });
          break;
        }
      }
    }

    // Standalone dangerous electric zones (in both Level 1 & Level 2)
    const eZoneCount = index === 0 ? 3 : 4;
    for (let i = 0; i < eZoneCount; i++) {
      let tries = 0;
      while (tries < 35) {
        tries++;
        const ex = rand(180, cfg.worldW - 180);
        const ey = rand(180, cfg.worldH - 180);
        if (
          dist(ex, ey, cx, cy) < (index === 1 ? 390 : 210) ||
          !isClearOf(beacons, ex, ey, 115) ||
          !isClearOf(cells, ex, ey, 70) ||
          !isClearOf(lakes, ex, ey, 65)
        ) {
          continue;
        }
        hazards.push({ x: ex, y: ey, r: rand(44, 58), kind: "voltage", phase: rand(0, Math.PI * 2) });
        break;
      }
    }

    // Moving autonomous patrol drones with sweeping scanner cones
    const droneCount = index === 0 ? 2 : 4;
    for (let i = 0; i < droneCount; i++) {
      const ang = (i / droneCount) * Math.PI * 2 + rand(-0.3, 0.3);
      const orbitR = rand(index === 1 ? 380 : 290, Math.min(cfg.worldW, cfg.worldH) * 0.4);
      const dx = clamp(cx + Math.cos(ang) * orbitR, 180, cfg.worldW - 180);
      const dy = clamp(cy + Math.sin(ang) * orbitR, 180, cfg.worldH - 180);
      drones.push({
        x: dx,
        y: dy,
        homeX: dx,
        homeY: dy,
        patrolR: rand(150, 260),
        patrolAng: rand(0, Math.PI * 2),
        speed: index === 1 ? rand(1.05, 1.38) : rand(0.75, 1.0),
        heading: rand(0, Math.PI * 2),
        rotor: rand(0, Math.PI * 2),
        coneR: index === 1 ? 155 : 132,
        alert: false,
        alertTimer: 0,
      });
    }

    // Static anomalies (patrolling EM storms)
    for (let i = 0; i < cfg.anomalies; i++) {
      const ang = (i / Math.max(1, cfg.anomalies)) * Math.PI * 2 + rand(-0.4, 0.4);
      const rad = rand(280, Math.min(cfg.worldW, cfg.worldH) * 0.36);
      const ax = clamp(cx + Math.cos(ang) * rad, 180, cfg.worldW - 180);
      const ay = clamp(cy + Math.sin(ang) * rad, 180, cfg.worldH - 180);
      anomalies.push({
        x: ax,
        y: ay,
        homeX: ax,
        homeY: ay,
        vx: rand(-55, 55),
        vy: rand(-55, 55),
        r: rand(34, 48),
        phase: rand(0, Math.PI * 2),
        patrolR: rand(120, 230),
        revealed: 0,
      });
    }

    // Ambient fireflies & grass tufts
    for (let i = 0; i < 65; i++) {
      fireflies.push({
        x: rand(40, cfg.worldW - 40),
        y: rand(40, cfg.worldH - 40),
        vx: rand(-14, 14),
        vy: rand(-14, 14),
        phase: rand(0, Math.PI * 2),
        size: rand(1.4, 2.8),
      });
    }

    for (let i = 0; i < 180; i++) {
      tufts.push({
        x: rand(20, cfg.worldW - 20),
        y: rand(20, cfg.worldH - 20),
        len: rand(6, 12),
        tilt: rand(-0.35, 0.35),
      });
    }

    player = {
      x: cx,
      y: cy + 88,
      vx: 0,
      vy: 0,
      r: 14,
      aim: -Math.PI / 2,
      speed: 235,
      accel: 1650,
      friction: 1450,
      speedRatio: 0,
      battery: 100,
      freq: 98.0,
      pingCooldown: 0,
      dashCooldown: 0,
      dashTimer: 0,
      dashDx: 0,
      dashDy: 0,
      hurtTimer: 0,
      stepDist: 0,
      bestSignal: 0,
      prevSignal: 0,
      signalTrend: 0,
      bestFreqDiff: 99,
      bestBearing: 0,
      bestBeacon: null,
      inWater: false,
      bob: 0,
    };

    world = {
      cfg,
      tower,
      obstacles,
      barriers,
      buildings,
      hazards,
      drones,
      lakes,
      beacons,
      paths,
      cells,
      anomalies,
      fireflies,
      tufts,
      pings,
      particles,
      footsteps,
      explored: new Set(),
      gridSize: 120,
    };

    cam.x = player.x;
    cam.y = player.y;
    state.sectorTime = 0;

    buildSignalDotsUI();
    updateHud();
    showToast(cfg.code, cfg.name.toUpperCase(), `Locate and decode ${cfg.beacons} lost beacons to arm the tower.`, 4.2);
  }

  function buildSignalDotsUI() {
    signalDotsEl.innerHTML = "";
    world.beacons.forEach((b, idx) => {
      const dot = document.createElement("span");
      dot.className = "sig-dot";
      dot.id = `sig-dot-${idx}`;
      signalDotsEl.appendChild(dot);
    });
  }

  function spawnParticles(x, y, count, color, speedMin = 40, speedMax = 160, life = 0.7) {
    for (let i = 0; i < count; i++) {
      const a = rand(0, Math.PI * 2);
      const sp = rand(speedMin, speedMax);
      world.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: rand(1.8, 4.2),
        color,
        life: rand(life * 0.5, life),
        maxLife: life,
      });
    }
  }

  // ------------------------------------------------------------
  // Controls & Actions
  // ------------------------------------------------------------
  function adjustFreq(delta) {
    if (!player || state.mode !== "playing") return;
    const prev = player.freq;
    player.freq = clamp(Math.round((player.freq + delta) / FREQ_STEP) * FREQ_STEP, FREQ_MIN, FREQ_MAX);
    player.freq = Number(player.freq.toFixed(1));
    if (player.freq !== prev) {
      const locked = world.beacons.some((b) => !b.decoded && Math.abs(b.freq - player.freq) <= 0.6);
      audio.tuneTick(locked);
    }
  }

  function triggerPing() {
    if (!player || !world || state.mode !== "playing") return;
    if (player.pingCooldown > 0 || player.battery < 2) return;

    player.pingCooldown = 0.75;
    player.battery = Math.max(0, player.battery - 2.2);
    state.pingsUsed += 1;

    world.pings.push({
      x: player.x,
      y: player.y,
      r: 18,
      maxR: 680,
      speed: 520,
      color: "#4df0b8",
      echoed: new Set(),
    });
    state.shake = Math.max(state.shake, 3.5);
    audio.ping();
    spawnParticles(player.x, player.y, 10, "#4df0b8", 40, 120, 0.45);
  }

  function triggerDash() {
    if (!player || state.mode !== "playing") return;
    if (player.dashCooldown > 0 || player.battery < 4) return;

    let dx = 0;
    let dy = 0;
    if (input.keys.has("KeyW") || input.keys.has("ArrowUp")) dy -= 1;
    if (input.keys.has("KeyS") || input.keys.has("ArrowDown")) dy += 1;
    if (input.keys.has("KeyA") || input.keys.has("ArrowLeft")) dx -= 1;
    if (input.keys.has("KeyD") || input.keys.has("ArrowRight")) dx += 1;

    if (dx === 0 && dy === 0) {
      dx = Math.cos(player.aim);
      dy = Math.sin(player.aim);
    } else {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
    }

    player.dashDx = dx;
    player.dashDy = dy;
    player.dashTimer = 0.16;
    player.dashCooldown = 1.05;
    player.battery = Math.max(0, player.battery - 3.5);
    audio.dash();
    spawnParticles(player.x, player.y, 12, "#59d5ff", 50, 140, 0.4);
  }

  function updateLevelSelectUI() {
    const lvl2Unlocked = state.unlockedLevel >= 2;
    if (btnLvl2) {
      btnLvl2.disabled = !lvl2Unlocked;
      btnLvl2.classList.toggle("locked", !lvl2Unlocked);
    }
    if (lvl2StatusEl) {
      lvl2StatusEl.textContent = lvl2Unlocked ? "UNLOCKED" : "LOCKED";
      lvl2StatusEl.classList.toggle("unlocked", lvl2Unlocked);
    }
    if (btnLvl1) btnLvl1.classList.toggle("selected", state.selectedLevel === 0);
    if (btnLvl2) btnLvl2.classList.toggle("selected", state.selectedLevel === 1 && lvl2Unlocked);
    if (btnStart) {
      btnStart.textContent = state.selectedLevel === 1 && lvl2Unlocked ? "DEPLOY TO LEVEL 2" : "DEPLOY TO LEVEL 1";
    }
  }

  function unlockNextLevel(completedIndex) {
    const nextNum = completedIndex + 2;
    if (nextNum > state.unlockedLevel) {
      state.unlockedLevel = nextNum;
      try {
        localStorage.setItem("signalHunterUnlockedLevel", String(state.unlockedLevel));
      } catch {
        // Ignore storage errors in restricted contexts
      }
    }
    updateLevelSelectUI();
  }

  let puzzleState = {
    beacon: null,
    targetFreq: 6.2,
    targetPhase: 2.1,
    targetAmp: 0.82,
    locked: false,
  };

  function openFrequencyPuzzle(b) {
    if (!b || b.decoded || !overlayPuzzle) {
      activateHiddenTransmitter(b);
      return;
    }
    puzzleState = {
      beacon: b,
      targetFreq: Number(rand(2.2, 8.8).toFixed(1)),
      targetPhase: Number(rand(0.5, 5.7).toFixed(2)),
      targetAmp: Number(rand(0.52, 0.94).toFixed(2)),
      locked: false,
    };
    puzFreqEl.value = "5.0";
    puzPhaseEl.value = "0.2";
    puzAmpEl.value = "0.45";
    state.mode = "puzzle";
    audio.setStatic(0);
    overlayPuzzle.classList.remove("hidden");
    updatePuzzleUI();
  }

  function closeFrequencyPuzzle() {
    if (state.mode !== "puzzle") return;
    if (overlayPuzzle) overlayPuzzle.classList.add("hidden");
    state.mode = "playing";
  }

  function updatePuzzleUI() {
    if (!puzzleCtx) return;
    const f = parseFloat(puzFreqEl.value);
    const ph = parseFloat(puzPhaseEl.value);
    const amp = parseFloat(puzAmpEl.value);

    puzFreqValEl.textContent = f.toFixed(1);
    puzPhaseValEl.textContent = `${Math.round((ph * 180) / Math.PI)}°`;
    puzAmpValEl.textContent = `${Math.round(amp * 100)}%`;

    const df = Math.abs(f - puzzleState.targetFreq);
    const dp = Math.min(Math.abs(ph - puzzleState.targetPhase), Math.PI * 2 - Math.abs(ph - puzzleState.targetPhase));
    const da = Math.abs(amp - puzzleState.targetAmp);

    const setPill = (el, diff, tol, near) => {
      el.className = "lock-pill";
      if (diff <= tol) {
        el.textContent = "LOCK";
        el.classList.add("locked");
        return true;
      }
      if (diff <= near) {
        el.textContent = "NEAR";
        el.classList.add("near");
        return false;
      }
      el.textContent = "ADJ";
      return false;
    };

    const fOk = setPill(puzFreqPillEl, df, 0.35, 1.1);
    const pOk = setPill(puzPhasePillEl, dp, 0.32, 0.9);
    const aOk = setPill(puzAmpPillEl, da, 0.06, 0.16);

    const match = Math.round(
      clamp(1 - (df / 6 + dp / 3.2 + da / 0.6) / 3, 0, 1) * 100
    );
    puzzleMatchPctEl.textContent = `MATCH ${match}%`;
    puzzleState.locked = fOk && pOk && aOk;
    btnPuzzleConfirm.disabled = !puzzleState.locked;
    btnPuzzleConfirm.textContent = puzzleState.locked ? "CONFIRM LOCK & ACTIVATE" : "ALIGN WAVE TO LOCK";

    // Render target & player waveforms
    const w = puzzleCanvas.width;
    const h = puzzleCanvas.height;
    puzzleCtx.clearRect(0, 0, w, h);

    // Subtle grid
    puzzleCtx.strokeStyle = "rgba(77, 240, 184, 0.12)";
    puzzleCtx.lineWidth = 1;
    puzzleCtx.beginPath();
    puzzleCtx.moveTo(0, h / 2);
    puzzleCtx.lineTo(w, h / 2);
    for (let x = 42; x < w; x += 42) {
      puzzleCtx.moveTo(x, 0);
      puzzleCtx.lineTo(x, h);
    }
    puzzleCtx.stroke();

    const drawWave = (freq, phase, a, color, dashed = false) => {
      puzzleCtx.save();
      puzzleCtx.strokeStyle = color;
      puzzleCtx.lineWidth = dashed ? 2.2 : 2.6;
      if (dashed) puzzleCtx.setLineDash([7, 5]);
      puzzleCtx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const nx = x / w;
        const y = h / 2 - Math.sin(nx * Math.PI * freq + phase) * (h * 0.4 * a);
        if (x === 0) puzzleCtx.moveTo(x, y);
        else puzzleCtx.lineTo(x, y);
      }
      puzzleCtx.stroke();
      puzzleCtx.restore();
    };

    drawWave(puzzleState.targetFreq, puzzleState.targetPhase, puzzleState.targetAmp, "#f7b955", true);
    drawWave(f, ph, amp, puzzleState.locked ? "#4df0b8" : "#59d5ff", false);
  }

  function activateHiddenTransmitter(b) {
    if (!b || b.decoded || state.mode !== "playing") return;
    b.discovered = true;
    b.progress = 1;
    b.decoded = true;
    state.totalDecoded += 1;
    state.score += 500 + Math.round(player.battery * 4);
    state.shake = Math.max(state.shake, 7.5);
    audio.decodeComplete();
    audio.towerReady();
    spawnParticles(b.x, b.y, 44, "#4df0b8", 65, 240, 1.0);
    spawnParticles(b.x, b.y, 26, "#f7b955", 45, 190, 0.85);
    audio.setStatic(0);

    // Completing Level 1 unlocks Level 2 (Dark Mountain) and shows the transition overlay
    if (state.sectorIndex === 0) {
      unlockNextLevel(0);
      state.mode = "sector_clear";
      audio.victory();
      showToast(
        "TRANSMITTER ACTIVATED",
        "LEVEL 2 UNLOCKED!",
        "Pine Forest cleared. Dark Mountain Ridge is now unlocked!",
        5.0
      );
      updateHud();
      openSectorClearOverlay(true);
      return;
    }

    showToast(
      "TRANSMITTER ACTIVATED",
      "MISSION COMPLETE!",
      "Hidden radio transmitter is online. Signal restored across the mountains!",
      5.0
    );
    state.mode = "victory";
    audio.victory();
    updateHud();
    openEndOverlay(true, "transmitter");
  }

  function startGame(levelIdx = state.selectedLevel) {
    audio.init();
    const safeIdx = levelIdx === 1 && state.unlockedLevel >= 2 ? 1 : 0;
    state.selectedLevel = safeIdx;
    state.sectorIndex = safeIdx;
    state.score = 0;
    state.totalDecoded = 0;
    state.timeElapsed = 0;
    state.pingsUsed = 0;
    hideOverlays();
    setHudVisible(true);
    buildSector(safeIdx);
    state.mode = "playing";
  }

  function restartSector() {
    audio.init();
    hideOverlays();
    setHudVisible(true);
    buildSector(state.sectorIndex);
    state.mode = "playing";
  }

  function nextSector() {
    audio.init();
    if (state.sectorIndex + 1 >= SECTORS.length) {
      startGame();
      return;
    }
    state.sectorIndex += 1;
    hideOverlays();
    setHudVisible(true);
    buildSector(state.sectorIndex);
    state.mode = "playing";
  }

  function togglePause() {
    if (state.mode === "playing") {
      state.mode = "paused";
      overlayPause.classList.remove("hidden");
      audio.setStatic(0);
    } else if (state.mode === "paused") {
      state.mode = "playing";
      overlayPause.classList.add("hidden");
    }
  }

  function toggleMute() {
    audio.muted = !audio.muted;
    btnMute.textContent = audio.muted ? "SFX OFF" : "SFX ON";
    if (audio.muted) audio.setStatic(0);
  }

  // Event listeners
  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      e.preventDefault();
    }
    input.keys.add(e.code);

    if (e.code === "KeyM") toggleMute();
    if (e.code === "KeyR" && (state.mode === "playing" || state.mode === "paused" || state.mode === "game_over")) {
      restartSector();
    }
    if (e.code === "KeyP" || e.code === "Escape") {
      if (state.mode === "playing" || state.mode === "paused") togglePause();
    }
    if (state.mode === "playing") {
      if (e.code === "Space") triggerPing();
      if (e.code === "ShiftLeft" || e.code === "ShiftRight") triggerDash();
      if (e.code === "KeyF" || e.code === "Enter") {
        const hidden = world && world.beacons.find((b) => b.isHidden && !b.decoded);
        if (hidden && dist(player.x, player.y, hidden.x, hidden.y) < 105) {
          openFrequencyPuzzle(hidden);
        }
      }
    } else if (state.mode === "title" && e.code === "Enter") {
      startGame();
    }
  });

  window.addEventListener("keyup", (e) => {
    input.keys.delete(e.code);
  });

  window.addEventListener("blur", () => {
    input.keys.clear();
  });

  canvas.addEventListener("mousemove", (e) => {
    input.mouseX = e.clientX;
    input.mouseY = e.clientY;
    input.mouseMoved = true;
  });

  canvas.addEventListener("mousedown", (e) => {
    if (e.button === 0 && state.mode === "playing") {
      audio.init();
      triggerPing();
    }
  });

  window.addEventListener(
    "wheel",
    (e) => {
      if (state.mode !== "playing") return;
      e.preventDefault();
      adjustFreq(e.deltaY < 0 ? 0.4 : -0.4);
    },
    { passive: false }
  );

  if (btnLvl1) {
    btnLvl1.addEventListener("click", () => {
      state.selectedLevel = 0;
      updateLevelSelectUI();
    });
  }
  if (btnLvl2) {
    btnLvl2.addEventListener("click", () => {
      if (state.unlockedLevel >= 2) {
        state.selectedLevel = 1;
        updateLevelSelectUI();
      }
    });
  }
  btnStart.addEventListener("click", () => startGame(state.selectedLevel));
  btnResume.addEventListener("click", togglePause);
  btnRestart.addEventListener("click", restartSector);
  btnNextSector.addEventListener("click", nextSector);
  btnRetry.addEventListener("click", () => {
    if (state.mode === "victory") startGame(0);
    else restartSector();
  });
  if (puzFreqEl) puzFreqEl.addEventListener("input", () => { audio.tuneTick(false); updatePuzzleUI(); });
  if (puzPhaseEl) puzPhaseEl.addEventListener("input", () => { audio.tuneTick(false); updatePuzzleUI(); });
  if (puzAmpEl) puzAmpEl.addEventListener("input", () => { audio.tuneTick(false); updatePuzzleUI(); });
  if (btnPuzzleCancel) btnPuzzleCancel.addEventListener("click", closeFrequencyPuzzle);
  if (btnPuzzleConfirm) {
    btnPuzzleConfirm.addEventListener("click", () => {
      if (puzzleState.locked && puzzleState.beacon) {
        if (overlayPuzzle) overlayPuzzle.classList.add("hidden");
        state.mode = "playing";
        activateHiddenTransmitter(puzzleState.beacon);
      }
    });
  }
  updateLevelSelectUI();
  btnMute.addEventListener("click", toggleMute);
  btnPause.addEventListener("click", togglePause);
  if (btnHudRestart) btnHudRestart.addEventListener("click", restartSector);
  if (btnSectorRestart) btnSectorRestart.addEventListener("click", restartSector);
  if (btnEndMenu) {
    btnEndMenu.addEventListener("click", () => {
      audio.setStatic(0);
      hideOverlays();
      setHudVisible(false);
      updateLevelSelectUI();
      overlayStart.classList.remove("hidden");
      state.mode = "title";
    });
  }

  // ------------------------------------------------------------
  // Update Loop
  // ------------------------------------------------------------
  function update(dt) {
    if (state.mode !== "playing" || !world || !player) {
      if (state.toastTimer > 0) {
        state.toastTimer -= dt;
        if (state.toastTimer <= 0) toastEl.classList.add("hidden");
      }
      return;
    }

    state.timeElapsed += dt;
    state.sectorTime += dt;
    if (state.toastTimer > 0) {
      state.toastTimer -= dt;
      if (state.toastTimer <= 0) toastEl.classList.add("hidden");
    }

    // Continuous frequency tuning with Q / E
    if (input.keys.has("KeyQ")) adjustFreq(-dt * 7.5);
    if (input.keys.has("KeyE")) adjustFreq(dt * 7.5);

    // Cooldowns
    player.pingCooldown = Math.max(0, player.pingCooldown - dt);
    player.dashCooldown = Math.max(0, player.dashCooldown - dt);
    player.hurtTimer = Math.max(0, player.hurtTimer - dt);
    state.shake = Math.max(0, state.shake - dt * 22);

    // Check water & dangerous path hazard zones
    player.inWater = world.lakes.some((lk) => dist(player.x, player.y, lk.x, lk.y) < lk.r - 6);
    const inHazard = world.hazards.find((hz) => dist(player.x, player.y, hz.x, hz.y) < hz.r);
    player.inHazard = Boolean(inHazard);
    if (inHazard && player.dashTimer <= 0) {
      player.battery = Math.max(0, player.battery - dt * (inHazard.kind === "voltage" ? 9.5 : 5.5));
      if (player.hurtTimer <= 0) {
        player.hurtTimer = 0.55;
        state.shake = Math.max(state.shake, 4.5);
        audio.damage();
        spawnParticles(
          player.x,
          player.y,
          8,
          inHazard.kind === "voltage" ? "#59d5ff" : "#f7b955",
          35,
          120,
          0.35
        );
      }
    }

    // Smooth velocity-based movement (WASD + Arrow Keys) with acceleration & friction
    if (player.dashTimer > 0) {
      player.dashTimer -= dt;
      player.vx = player.dashDx * 640;
      player.vy = player.dashDy * 640;
      if (Math.random() < 0.7) {
        world.particles.push({
          x: player.x + rand(-6, 6),
          y: player.y + rand(-6, 6),
          vx: -player.dashDx * 40,
          vy: -player.dashDy * 40,
          r: rand(2, 4),
          color: "#59d5ff",
          life: 0.25,
          maxLife: 0.25,
        });
      }
    } else {
      let ix = 0;
      let iy = 0;
      if (input.keys.has("KeyW") || input.keys.has("ArrowUp")) iy -= 1;
      if (input.keys.has("KeyS") || input.keys.has("ArrowDown")) iy += 1;
      if (input.keys.has("KeyA") || input.keys.has("ArrowLeft")) ix -= 1;
      if (input.keys.has("KeyD") || input.keys.has("ArrowRight")) ix += 1;

      const speedMul = player.inHazard ? 0.68 : player.inWater ? 0.66 : 1.0;
      if (ix !== 0 || iy !== 0) {
        const len = Math.hypot(ix, iy);
        ix /= len;
        iy /= len;
        const targetVx = ix * player.speed * speedMul;
        const targetVy = iy * player.speed * speedMul;
        const blend = 1 - Math.exp(-dt * 11.5);
        player.vx += (targetVx - player.vx) * blend;
        player.vy += (targetVy - player.vy) * blend;

        if (!input.mouseMoved) {
          const targetAim = Math.atan2(iy, ix);
          player.aim += angleDiff(targetAim, player.aim) * Math.min(1, dt * 12);
        }
      } else {
        const damping = Math.exp(-dt * 10.5);
        player.vx *= damping;
        player.vy *= damping;
        if (Math.hypot(player.vx, player.vy) < 4) {
          player.vx = 0;
          player.vy = 0;
        }
      }
    }

    const curSpeed = Math.hypot(player.vx, player.vy);
    player.speedRatio = clamp(curSpeed / player.speed, 0, 1.4);
    if (curSpeed > 8) {
      player.bob += dt * (4 + player.speedRatio * 9);
    }

    const oldX = player.x;
    const oldY = player.y;
    player.x = clamp(player.x + player.vx * dt, 34, world.cfg.worldW - 34);
    player.y = clamp(player.y + player.vy * dt, 34, world.cfg.worldH - 34);

    // Solid multi-pass collision solver (rocks, trees, barriers & central tower)
    const resolveCircleHit = (cxOb, cyOb, rad) => {
      const dx = player.x - cxOb;
      const dy = player.y - cyOb;
      const d = Math.hypot(dx, dy);
      const minD = player.r + rad;
      if (d < minD && d > 0.0001) {
        const nx = dx / d;
        const ny = dy / d;
        const push = minD - d;
        player.x += nx * push;
        player.y += ny * push;
        const vn = player.vx * nx + player.vy * ny;
        if (vn < 0) {
          player.vx -= vn * nx;
          player.vy -= vn * ny;
        }
      }
    };

    const resolveRectHit = (rx, ry, rw, rh) => {
      const closestX = clamp(player.x, rx, rx + rw);
      const closestY = clamp(player.y, ry, ry + rh);
      resolveCircleHit(closestX, closestY, 0);
    };

    for (let pass = 0; pass < 3; pass++) {
      // Rocks & trees
      for (const ob of world.obstacles) {
        resolveCircleHit(ob.x, ob.y, ob.r * (ob.kind === "tree" ? 0.72 : 0.92));
      }
      // Research station buildings (solid walls & dome)
      for (const bld of world.buildings) {
        if (bld.kind === "dome") {
          resolveCircleHit(bld.x + bld.w / 2, bld.y + bld.h / 2, bld.w * 0.48);
        } else {
          resolveRectHit(bld.x, bld.y, bld.w, bld.h);
        }
      }
      // Fallen logs, wooden fences & electric fences (capsule segment collision)
      for (const br of world.barriers) {
        const sx = br.x2 - br.x1;
        const sy = br.y2 - br.y1;
        const lenSq = sx * sx + sy * sy;
        const t = lenSq > 0 ? clamp(((player.x - br.x1) * sx + (player.y - br.y1) * sy) / lenSq, 0, 1) : 0;
        const hx = br.x1 + sx * t;
        const hy = br.y1 + sy * t;
        const beforeX = player.x;
        const beforeY = player.y;
        resolveCircleHit(hx, hy, br.r);
        if (br.kind === "electric" && (player.x !== beforeX || player.y !== beforeY)) {
          if (player.hurtTimer <= 0) {
            player.hurtTimer = 0.55;
            player.battery = Math.max(0, player.battery - 10);
            state.shake = Math.max(state.shake, 7);
            const ang = Math.atan2(player.y - hy, player.x - hx);
            player.vx += Math.cos(ang) * 240;
            player.vy += Math.sin(ang) * 240;
            audio.damage();
            spawnParticles(hx, hy, 14, "#59d5ff", 50, 170, 0.45);
            spawnParticles(hx, hy, 6, "#f7b955", 40, 120, 0.35);
          }
        }
      }
      // Central tower base
      if (!world.tower.active) {
        resolveCircleHit(world.tower.x, world.tower.y, 22);
      }
      // Keep inside world perimeter fence
      player.x = clamp(player.x, 34, world.cfg.worldW - 34);
      player.y = clamp(player.y, 34, world.cfg.worldH - 34);
    }

    // Footsteps trail
    const moved = dist(oldX, oldY, player.x, player.y);
    player.stepDist += moved;
    if (player.stepDist > 22) {
      player.stepDist = 0;
      world.footsteps.push({ x: player.x, y: player.y + 8, life: 5.5, maxLife: 5.5 });
      if (world.footsteps.length > 60) world.footsteps.shift();
    }

    // Aim toward mouse in world space
    if (input.mouseMoved) {
      const wx = cam.x + (input.mouseX - state.viewW / 2);
      const wy = cam.y + (input.mouseY - state.viewH / 2);
      player.aim = Math.atan2(wy - player.y, wx - player.x);
    }

    // Mark explored minimap cells
    const gx = Math.floor(player.x / world.gridSize);
    const gy = Math.floor(player.y / world.gridSize);
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        world.explored.add(`${gx + dx},${gy + dy}`);
      }
    }

    // Passive radio detector battery drain (recharges near central tower pad)
    const nearTower = dist(player.x, player.y, world.tower.x, world.tower.y) < 110;
    if (nearTower) {
      player.battery = Math.min(100, player.battery + dt * 11.0);
    } else {
      const drainRate = state.sectorIndex >= 1 ? 1.3 : 1.0;
      player.battery = Math.max(0, player.battery - dt * drainRate);
    }

    // Periodic low-battery chirp warning when <= 22%
    if (player.battery <= 22 && player.battery > 0) {
      player.lowBatTimer = (player.lowBatTimer || 0) - dt;
      if (player.lowBatTimer <= 0) {
        player.lowBatTimer = 2.6;
        audio.tone(420, 0.08, "triangle", 0.04, 340);
      }
    }

    // Collectible battery pickups
    for (const c of world.cells) {
      if (c.taken) continue;
      c.phase += dt * 3;
      if (dist(player.x, player.y, c.x, c.y) < player.r + c.r + 8) {
        c.taken = true;
        const charge = c.charge || 25;
        player.battery = Math.min(100, player.battery + charge);
        state.score += c.isHeavy ? 125 : 75;
        audio.pickup();
        spawnParticles(c.x, c.y, c.isHeavy ? 22 : 16, c.isHeavy ? "#f7b955" : "#4df0b8", 40, 160, 0.6);
        showToast(
          c.isHeavy ? "HEAVY BATTERY PACK" : "BATTERY CELL",
          `+${charge}% DETECTOR PWR`,
          c.isHeavy ? "High-capacity pack installed!" : "Radio detector recharged.",
          2.2
        );
      }
    }

    // Update pings & check echo bounces
    for (let i = world.pings.length - 1; i >= 0; i--) {
      const p = world.pings[i];
      p.r += p.speed * dt;

      for (const b of world.beacons) {
        if (b.decoded) continue;
        const d = dist(p.x, p.y, b.x, b.y);
        if (Math.abs(d - p.r) < 28 && !p.echoed.has(b)) {
          p.echoed.add(b);
          b.revealed = 4.2;
          if (!b.discovered && b.isHidden) {
            state.score += 100;
            spawnParticles(b.x, b.y, 18, "#f7b955", 40, 150, 0.7);
            showToast(
              "TRANSMITTER DETECTED",
              `${b.freq.toFixed(1)} MHz // +100 PTS`,
              "Ping echoed off a hidden field transmitter in the forest grove!",
              3.8
            );
          }
          b.discovered = true;
          const freqMatch = Math.max(0, 1 - Math.abs(b.freq - player.freq) / 5);
          audio.echo(freqMatch);
          world.pings.push({
            x: b.x,
            y: b.y,
            r: 8,
            maxR: 130,
            speed: 220,
            color: "#f7b955",
            echoed: new Set(),
            isEcho: true,
          });
        }
      }

      for (const an of world.anomalies) {
        const d = dist(p.x, p.y, an.x, an.y);
        if (Math.abs(d - p.r) < 24 && !p.echoed.has(an)) {
          p.echoed.add(an);
          an.revealed = 3.5;
        }
      }

      if (p.r >= p.maxR) world.pings.splice(i, 1);
    }

    // Update beacons & compute scanner telemetry
    let bestSignal = 0;
    let bestBeacon = null;
    let bestFreqDiff = 99;
    let bestBearing = 0;
    let bestZone = "NONE";
    let bestDist = Infinity;

    for (const b of world.beacons) {
      b.phase += dt * 2.5;
      b.revealed = Math.max(0, b.revealed - dt);
      if (b.decoded) continue;

      const d = dist(player.x, player.y, b.x, b.y);
      const pScale = b.powerScale || 1;
      const zone = getSignalZone(d, pScale);

      // High-power transmitter periodically hops to a new frequency
      if (b.isHighPower && b.hopFreqs && b.hopFreqs.length > 1) {
        b.hopTimer -= dt;
        if (b.hopTimer <= 0) {
          b.hopTimer = b.hopInterval;
          b.hopIndex = (b.hopIndex + 1) % b.hopFreqs.length;
          b.freq = b.hopFreqs[b.hopIndex];
          world.pings.push({
            x: b.x,
            y: b.y,
            r: 12,
            maxR: 185,
            speed: 260,
            color: "#59d5ff",
            echoed: new Set(),
            isEcho: true,
          });
          if (b.discovered || d < 580) {
            audio.tuneTick(true);
            showToast(
              "FREQUENCY HOPPED",
              `NOW ON ${b.freq.toFixed(1)} MHz`,
              "High-power transmitter shifted channel — retune with [Q/E] or scroll!",
              2.6
            );
          }
        }
      }

      // One-time visual discovery when walking up to the hidden forest transmitter
      if (b.isHidden && !b.discovered && d < 175) {
        b.discovered = true;
        b.revealed = 4.5;
        state.score += 100;
        audio.pickup();
        spawnParticles(b.x, b.y, 22, "#f7b955", 35, 160, 0.75);
        showToast(
          "HIDDEN TRANSMITTER FOUND",
          `${b.freq.toFixed(1)} MHz // +100 PTS`,
          "You uncovered the camouflaged radio transmitter! Move closer to decode it.",
          4.2
        );
      }
      const ang = Math.atan2(b.y - player.y, b.x - player.x);
      const aimFactor = Math.max(0, Math.cos(angleDiff(player.aim, ang))); // 0..1
      const distFactor = clamp(1 - d / (1250 * pScale), 0.08, 1);
      const fDiff = Math.abs(b.freq - player.freq);
      const freqFactor = fDiff <= 0.6 ? 1 : clamp(1 - (fDiff - 0.6) / 6.5, 0.06, 1);

      let sig = distFactor * (0.35 + 0.65 * aimFactor) * (0.28 + 0.72 * freqFactor) * (b.isHighPower ? 1.15 : 1);
      sig = clamp(sig, 0, 1);
      // Distance-based signal zone floors so stepping inward unmistakably boosts strength
      if (zone === "STRONG") sig = Math.max(sig, 0.8 + 0.16 * aimFactor);
      else if (zone === "MEDIUM") sig = Math.max(sig, 0.5 + 0.18 * aimFactor);
      else if (zone === "WEAK") sig = Math.max(sig, 0.22 + 0.12 * aimFactor);

      if (sig > bestSignal) {
        bestSignal = sig;
        bestBeacon = b;
        bestFreqDiff = fDiff;
        bestBearing = ang;
        bestZone = zone;
        bestDist = d;
      }

      // Close enough to decode automatically (faster when tuned!)
      if (d < 92) {
        b.discovered = true;
        const rate = fDiff <= 0.8 ? 0.68 : fDiff <= 2.2 ? 0.36 : 0.16;
        b.progress = Math.min(1, b.progress + dt * rate);
        if (b.progress >= 1) {
          if (b.isHidden) {
            activateHiddenTransmitter(b);
            return;
          }
          b.decoded = true;
          state.totalDecoded += 1;
          state.score += b.isHidden ? 500 : fDiff <= 0.8 ? 350 : 250;
          player.battery = Math.min(100, player.battery + 18);
          state.shake = Math.max(state.shake, 5.5);
          audio.decodeComplete();
          spawnParticles(b.x, b.y, 34, "#4df0b8", 55, 220, 0.9);
          spawnParticles(b.x, b.y, 18, "#f7b955", 35, 160, 0.75);
          showToast(
            `BEACON ${b.callsign} DECODED`,
            `${b.freq.toFixed(1)} MHz // +18% PWR`,
            b.log,
            4.8
          );

          const allDecoded = world.beacons.every((bn) => bn.decoded);
          if (allDecoded) {
            world.tower.active = true;
            audio.towerReady();
            showToast(
              "CENTRAL RELAY ARMED",
              "RETURN TO EXTRACTION TOWER",
              "All beacons decoded. Follow the emerald uplink beam home.",
              5.2
            );
          }
        }
      } else {
        b.progress = Math.max(0, b.progress - dt * 0.25);
      }
    }

    // Compute radio interference from EM storms, electric fences & voltage hazards
    let interference = state.sectorIndex >= 1 ? 0.08 : 0.0;
    for (const an of world.anomalies) {
      const ad = dist(player.x, player.y, an.x, an.y);
      const jamRange = an.r + 195;
      if (ad < jamRange) {
        interference = Math.max(interference, clamp(1 - (ad - an.r) / 195, 0, 1));
      }
    }
    for (const hz of world.hazards) {
      const hd = dist(player.x, player.y, hz.x, hz.y);
      if (hd < hz.r + 80) {
        const str = hz.kind === "voltage" ? 0.65 : 0.25;
        interference = Math.max(interference, str * clamp(1 - (hd - hz.r) / 80, 0, 1));
      }
    }
    for (const br of world.barriers) {
      if (br.kind !== "electric") continue;
      const bd = dist(player.x, player.y, br.cx, br.cy);
      if (bd < br.len * 0.55 + 75) {
        interference = Math.max(interference, 0.36 * clamp(1 - bd / (br.len * 0.55 + 75), 0, 1));
      }
    }
    player.interference = interference;

    // Apply erratic jitter to displayed signal readings under interference
    const jitter = interference > 0.05 ? (Math.sin(state.timeElapsed * 27) * 0.55 + (Math.random() - 0.5)) * interference * 0.38 : 0;
    player.displaySignal = clamp(bestSignal + jitter, 0, 1);

    const prevZone = player.signalZone || "NONE";
    player.signalTrend = bestSignal - (player.prevSignal || 0);
    player.prevSignal = player.prevSignal + (bestSignal - player.prevSignal) * Math.min(1, dt * 3.5);
    player.bestSignal = bestSignal;
    player.bestBeacon = bestBeacon;
    player.bestFreqDiff = bestFreqDiff;
    player.bestBearing = bestBearing;
    player.signalZone = bestZone;

    // Gentle feedback when entering a stronger signal zone
    const rank = { NONE: 0, WEAK: 1, MEDIUM: 2, STRONG: 3 };
    if (bestBeacon && rank[bestZone] > rank[prevZone] && state.sectorTime > 1.2) {
      const zInfo = SIGNAL_ZONES[bestZone.toLowerCase()];
      audio.tone(bestZone === "STRONG" ? 880 : bestZone === "MEDIUM" ? 660 : 480, 0.14, "sine", 0.06);
      if (bestZone === "STRONG" || bestZone === "MEDIUM") {
        showToast(
          zInfo.label,
          `DISTANCE: ~${Math.round(bestDist / 6)}m`,
          bestZone === "STRONG"
            ? "Strong carrier detected! Hold position to decode."
            : "Medium signal zone — keep moving inward toward the source.",
          2.2
        );
      }
    }

    // Subtle proximity beep when strongly locked on
    audio.beepCooldown -= dt;
    if (bestBeacon && bestSignal > 0.55 && audio.beepCooldown <= 0) {
      audio.beepCooldown = clamp(1.15 - bestSignal * 0.85, 0.22, 1.0);
      audio.tone(520 + bestSignal * 520, 0.06, "sine", 0.03 + bestSignal * 0.025);
    }
    audio.setStatic(
      bestBeacon
        ? clamp((1 - bestSignal * 0.85) + (player.interference || 0) * 0.85, 0.12, 1.3)
        : 0.2 + (player.interference || 0) * 0.75
    );

    // Anomalies (patrolling static storms)
    for (const an of world.anomalies) {
      an.phase += dt * 4.2;
      an.revealed = Math.max(0, an.revealed - dt);
      an.x += an.vx * dt;
      an.y += an.vy * dt;

      const hd = dist(an.x, an.y, an.homeX, an.homeY);
      if (hd > an.patrolR) {
        const back = Math.atan2(an.homeY - an.y, an.homeX - an.x);
        an.vx += Math.cos(back) * 80 * dt;
        an.vy += Math.sin(back) * 80 * dt;
      }
      const sp = Math.hypot(an.vx, an.vy);
      if (sp > 78) {
        an.vx = (an.vx / sp) * 78;
        an.vy = (an.vy / sp) * 78;
      }

      const pd = dist(player.x, player.y, an.x, an.y);
      if (pd < player.r + an.r && player.dashTimer <= 0) {
        player.battery = Math.max(0, player.battery - dt * 19);
        if (player.hurtTimer <= 0) {
          player.hurtTimer = 0.45;
          state.shake = Math.max(state.shake, 7);
          audio.damage();
          spawnParticles(player.x, player.y, 10, "#ff5c72", 40, 140, 0.4);
        }
      }
    }

    // Autonomous patrol drones (sweeping scanner cones & pursuit alert)
    for (const dr of world.drones) {
      dr.rotor += dt * 24;
      const dToP = dist(dr.x, dr.y, player.x, player.y);
      const angToP = Math.atan2(player.y - dr.y, player.x - dr.x);
      const inCone = dToP < dr.coneR && Math.abs(angleDiff(dr.heading, angToP)) < 0.48;

      if (inCone) {
        if (!dr.alert) audio.tone(720, 0.14, "sawtooth", 0.045, 520);
        dr.alert = true;
        dr.alertTimer = 1.6;
      } else if (dr.alertTimer > 0) {
        dr.alertTimer -= dt;
        if (dr.alertTimer <= 0) dr.alert = false;
      }

      if (dr.alert) {
        // Turn and pursue player smoothly
        dr.heading += angleDiff(angToP, dr.heading) * Math.min(1, dt * 4.5);
        const chaseSp = 128;
        dr.x = clamp(dr.x + Math.cos(angToP) * chaseSp * dt, 70, world.cfg.worldW - 70);
        dr.y = clamp(dr.y + Math.sin(angToP) * chaseSp * dt, 70, world.cfg.worldH - 70);
        player.interference = Math.max(player.interference || 0, 0.42);
      } else {
        // Smooth figure-8 / elliptical patrol route
        dr.patrolAng += dt * dr.speed * 0.65;
        const tx = clamp(dr.homeX + Math.cos(dr.patrolAng) * dr.patrolR, 120, world.cfg.worldW - 120);
        const ty = clamp(dr.homeY + Math.sin(dr.patrolAng * 2) * (dr.patrolR * 0.55), 120, world.cfg.worldH - 120);
        const ang = Math.atan2(ty - dr.y, tx - dr.x);
        dr.x += (tx - dr.x) * Math.min(1, dt * 2.2);
        dr.y += (ty - dr.y) * Math.min(1, dt * 2.2);
        dr.heading += angleDiff(ang, dr.heading) * Math.min(1, dt * 3.5);
      }

      if (dToP < player.r + 22 && player.dashTimer <= 0) {
        player.battery = Math.max(0, player.battery - dt * 22);
        if (player.hurtTimer <= 0) {
          player.hurtTimer = 0.5;
          state.shake = Math.max(state.shake, 7.5);
          audio.damage();
          spawnParticles(player.x, player.y, 12, "#ff5c72", 45, 160, 0.42);
        }
      }
    }

    // Tower extraction check
    world.tower.pulse += dt * 3;
    if (world.tower.active && dist(player.x, player.y, world.tower.x, world.tower.y) < 58) {
      state.score += Math.round(player.battery * 4) + 500;
      audio.decodeComplete();
      if (state.sectorIndex + 1 >= SECTORS.length) {
        state.mode = "victory";
        audio.setStatic(0);
        openEndOverlay(true);
      } else {
        state.mode = "sector_clear";
        audio.setStatic(0);
        openSectorClearOverlay();
      }
      return;
    }

    // Battery depleted check
    if (player.battery <= 0) {
      state.mode = "game_over";
      audio.setStatic(0);
      audio.gameOver();
      openEndOverlay(false);
      return;
    }

    // Ambient fireflies
    for (const f of world.fireflies) {
      f.phase += dt * 2.2;
      f.x += (f.vx + Math.sin(f.phase) * 8) * dt;
      f.y += (f.vy + Math.cos(f.phase * 0.8) * 8) * dt;
      if (f.x < 20) f.x = world.cfg.worldW - 20;
      if (f.x > world.cfg.worldW - 20) f.x = 20;
      if (f.y < 20) f.y = world.cfg.worldH - 20;
      if (f.y > world.cfg.worldH - 20) f.y = 20;
    }

    // Particles
    for (let i = world.particles.length - 1; i >= 0; i--) {
      const pt = world.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.94;
      pt.vy *= 0.94;
      pt.life -= dt;
      if (pt.life <= 0) world.particles.splice(i, 1);
    }

    // Footsteps fade
    for (let i = world.footsteps.length - 1; i >= 0; i--) {
      world.footsteps[i].life -= dt;
      if (world.footsteps[i].life <= 0) world.footsteps.splice(i, 1);
    }

    // Smooth camera follow with subtle look-ahead
    const lookX = Math.cos(player.aim) * 42;
    const lookY = Math.sin(player.aim) * 42;
    const targetX = clamp(
      player.x + lookX,
      Math.min(world.cfg.worldW / 2, state.viewW / 2),
      Math.max(world.cfg.worldW / 2, world.cfg.worldW - state.viewW / 2)
    );
    const targetY = clamp(
      player.y + lookY,
      Math.min(world.cfg.worldH / 2, state.viewH / 2),
      Math.max(world.cfg.worldH / 2, world.cfg.worldH - state.viewH / 2)
    );
    cam.x += (targetX - cam.x) * Math.min(1, dt * 6.5);
    cam.y += (targetY - cam.y) * Math.min(1, dt * 6.5);

    updateHud();
  }

  function openSectorClearOverlay(unlockedLevel2 = false) {
    const cfg = SECTORS[state.sectorIndex];
    if (unlockedLevel2) {
      sectorClearKickerEl.textContent = "LEVEL 2 UNLOCKED";
      sectorClearTitleEl.textContent = "LEVEL 1 CLEAR!";
      btnNextSector.textContent = "PLAY LEVEL 2: DARK MOUNTAIN";
    } else {
      sectorClearKickerEl.textContent = "UPLINK ESTABLISHED";
      sectorClearTitleEl.textContent = `${cfg.code} CLEAR`;
      btnNextSector.textContent = "NEXT SECTOR";
    }
    const mins = Math.floor(state.sectorTime / 60);
    const secs = Math.floor(state.sectorTime % 60);
    const formattedTime = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    sectorSummaryEl.innerHTML = `
      <div class="summary-cell"><div class="lbl">TIME</div><div class="val">${formattedTime}</div></div>
      <div class="summary-cell"><div class="lbl">BATTERY LEFT</div><div class="val">${Math.round(player.battery)}%</div></div>
      <div class="summary-cell"><div class="lbl">DECODED</div><div class="val">${state.totalDecoded}</div></div>
      <div class="summary-cell"><div class="lbl">SCORE</div><div class="val">${state.score}</div></div>
    `;
    overlaySector.classList.remove("hidden");
  }

  function openEndOverlay(victory, reason = "") {
    if (victory) {
      if (reason === "transmitter") {
        endKickerEl.textContent = "TRANSMITTER ACTIVATED";
        endTitleEl.textContent = "SIGNAL RESTORED!";
        endSubtitleEl.textContent =
          "You found and activated the hidden forest radio transmitter. Mission complete, Unit 07!";
      } else {
        endKickerEl.textContent = "ALL SECTORS ONLINE";
        endTitleEl.textContent = "NETWORK RESTORED";
        endSubtitleEl.textContent = "Every lost radio beacon is humming again. Outstanding field work, Unit 07.";
      }
      btnRetry.textContent = "PLAY AGAIN";
    } else {
      endKickerEl.textContent = "SIGNAL LOST";
      endTitleEl.textContent = "BATTERY DEPLETED";
      endSubtitleEl.textContent = "Your radio scanner powered down before reaching the relay uplink.";
      btnRetry.textContent = "REDEPLOY";
    }
    const mins = Math.floor(state.timeElapsed / 60);
    const secs = Math.floor(state.timeElapsed % 60);
    const formattedTime = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    endSummaryEl.innerHTML = `
      <div class="summary-cell"><div class="lbl">FINAL SCORE</div><div class="val">${state.score}</div></div>
      <div class="summary-cell"><div class="lbl">DECODED</div><div class="val">${state.totalDecoded}</div></div>
      <div class="summary-cell"><div class="lbl">PINGS SENT</div><div class="val">${state.pingsUsed}</div></div>
      <div class="summary-cell"><div class="lbl">TIME</div><div class="val">${formattedTime}</div></div>
    `;
    overlayEnd.classList.remove("hidden");
  }

  // ------------------------------------------------------------
  // HUD & Oscilloscope Rendering
  // ------------------------------------------------------------
  function updateHud() {
    if (!world || !player) return;
    const cfg = world.cfg;
    sectorBadgeEl.textContent = cfg.code;
    sectorNameEl.textContent = cfg.name;

    const bat = Math.round(player.battery);
    batteryBarEl.style.width = `${bat}%`;
    batteryValEl.textContent = `${bat}%`;
    batteryBarEl.classList.toggle("warn", bat <= 45 && bat > 20);
    batteryBarEl.classList.toggle("low", bat <= 20);

    const decodedCount = world.beacons.filter((b) => b.decoded).length;
    signalCountEl.textContent = `${decodedCount}/${world.beacons.length}`;
    world.beacons.forEach((b, idx) => {
      const dot = document.getElementById(`sig-dot-${idx}`);
      if (dot) dot.classList.toggle("decoded", b.decoded);
    });

    scoreValEl.textContent = String(state.score).padStart(4, "0");

    // Formatted mission timer (MM:SS)
    const totalSecs = Math.max(0, Math.floor(state.sectorTime));
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    if (timerValEl) {
      timerValEl.textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }

    // Live mission status
    if (missionStatusEl) {
      missionStatusEl.className = "mission-status";
      const remaining = world.beacons.length - decodedCount;
      const hiddenBeacon = world.beacons.find((b) => b.isHidden && !b.decoded);
      if (state.mode === "paused") {
        missionStatusEl.textContent = "PAUSED";
        missionStatusEl.classList.add("amber");
      } else if (state.mode === "sector_clear") {
        missionStatusEl.textContent = "SECTOR CLEAR";
        missionStatusEl.classList.add("ready");
      } else if (state.mode === "victory") {
        missionStatusEl.textContent = "MISSION COMPLETE";
        missionStatusEl.classList.add("ready");
      } else if (state.mode === "game_over") {
        missionStatusEl.textContent = "MISSION FAILED";
        missionStatusEl.classList.add("danger");
      } else if (world.tower.active) {
        missionStatusEl.textContent = "EXTRACT AT TOWER";
        missionStatusEl.classList.add("ready");
      } else if (hiddenBeacon && !hiddenBeacon.discovered) {
        missionStatusEl.textContent = `FIND TRANSMITTER (${remaining} LEFT)`;
        missionStatusEl.classList.add("amber");
      } else if (player.signalZone === "STRONG") {
        missionStatusEl.textContent = "DECODING SIGNAL...";
        missionStatusEl.classList.add("ready");
      } else if (remaining > 0) {
        missionStatusEl.textContent = `DECODE ${remaining} SIGNAL${remaining > 1 ? "S" : ""}`;
      } else {
        missionStatusEl.textContent = "ACTIVE";
      }
    }

    // Tuner readout
    freqValEl.textContent = player.freq.toFixed(1);
    const pct = ((player.freq - FREQ_MIN) / (FREQ_MAX - FREQ_MIN)) * 100;
    dialNeedleEl.style.left = `${pct}%`;

    // Show faint amber markers on the frequency dial for discovered/nearby beacons
    let ghostsHtml = "";
    for (const b of world.beacons) {
      if (b.decoded) continue;
      if (b.discovered || dist(player.x, player.y, b.x, b.y) < 620) {
        const bpct = ((b.freq - FREQ_MIN) / (FREQ_MAX - FREQ_MIN)) * 100;
        ghostsHtml += `<span class="dial-ghost" style="left:${bpct}%"></span>`;
      }
    }
    dialGhostsEl.innerHTML = ghostsHtml;

    const fDiff = player.bestFreqDiff;
    freqLockBadgeEl.className = "lock-pill";
    if (!player.bestBeacon) {
      freqLockBadgeEl.textContent = world.tower.active ? "TOWER LIVE" : "CLEAR";
      freqLockBadgeEl.classList.add("locked");
      strengthDbEl.textContent = world.tower.active ? "UPLINK" : "00 dBm";
      bearingTxtEl.textContent = `${((Math.atan2(world.tower.y - player.y, world.tower.x - player.x) * 180) / Math.PI + 360) % 360 | 0}°`;
    } else if (fDiff <= 0.7 && player.bestSignal > 0.35) {
      freqLockBadgeEl.textContent = "LOCKED";
      freqLockBadgeEl.classList.add("locked");
      const dbm = Math.round(-96 + player.bestSignal * 72);
      strengthDbEl.textContent = `${dbm} dBm`;
      bearingTxtEl.textContent = `${(((player.bestBearing * 180) / Math.PI) + 360) % 360 | 0}°`;
    } else if (player.bestSignal > 0.25) {
      freqLockBadgeEl.textContent = "CARRIER";
      freqLockBadgeEl.classList.add("near");
      const dbm = Math.round(-96 + player.bestSignal * 72);
      strengthDbEl.textContent = `${dbm} dBm`;
      bearingTxtEl.textContent = `${(((player.bestBearing * 180) / Math.PI) + 360) % 360 | 0}°`;
    } else {
      freqLockBadgeEl.textContent = "SCANNING";
      strengthDbEl.textContent = "-94 dBm";
      bearingTxtEl.textContent = "---°";
    }

    const jam = player.interference || 0;
    const unstable = jam >= 0.32;
    const sigVal = player.bestBeacon
      ? clamp(player.displaySignal !== undefined ? player.displaySignal : player.bestSignal, 0, 1)
      : world.tower.active
        ? 1
        : 0;
    const sigPct = Math.round(sigVal * 100);
    const activeCount = Math.round(sigVal * signalMeterSegs.length);
    const levelClass = unstable ? "mid" : sigVal >= 0.72 ? "high" : sigVal >= 0.36 ? "mid" : "low";
    strengthPctEl.textContent = unstable ? `${sigPct}% !` : `${sigPct}%`;
    strengthPctEl.style.color = unstable ? "#ff5c72" : sigVal >= 0.72 ? "#4df0b8" : sigVal >= 0.36 ? "#f7b955" : "#59d5ff";
    signalMeterSegs.forEach((seg, i) => {
      seg.className = "meter-seg";
      if (i < activeCount) seg.classList.add("active", levelClass);
    });

    signalTrendEl.className = "signal-trend";
    if (jam >= 0.45) {
      signalTrendEl.textContent = "⚠ INTERFERENCE";
      signalTrendEl.classList.add("cold");
    } else if (!player.bestBeacon) {
      signalTrendEl.textContent = world.tower.active ? "TOWER SIGNAL" : "NO SIGNAL";
      if (world.tower.active) signalTrendEl.classList.add("hot");
    } else if (player.signalZone === "STRONG") {
      signalTrendEl.textContent = "● STRONG ZONE";
      signalTrendEl.classList.add("hot");
    } else if (player.signalZone === "MEDIUM") {
      signalTrendEl.textContent = player.signalTrend > 0.008 ? "▲ MED ZONE" : "● MED ZONE";
      signalTrendEl.classList.add("warm");
    } else if (player.signalZone === "WEAK") {
      signalTrendEl.textContent = player.signalTrend > 0.008 ? "▲ WEAK ZONE" : "● WEAK ZONE";
    } else if (player.signalTrend > 0.008) {
      signalTrendEl.textContent = "▲ WARMER";
      signalTrendEl.classList.add("hot");
    } else if (player.signalTrend < -0.008) {
      signalTrendEl.textContent = "▼ COLDER";
      signalTrendEl.classList.add("cold");
    } else {
      signalTrendEl.textContent = "OUT OF RANGE";
    }

    // Top-center Compass Indicator — guides toward the hidden radio signal (or tower when armed)
    let compassTarget = null;
    let isTowerTarget = false;
    if (world.tower.active) {
      compassTarget = world.tower;
      isTowerTarget = true;
    } else {
      const hidden = world.beacons.find((b) => b.isHidden && !b.decoded);
      if (hidden) {
        compassTarget = hidden;
      } else {
        // Fallback to nearest undecoded beacon
        let nearest = null;
        let bestD = Infinity;
        for (const b of world.beacons) {
          if (b.decoded) continue;
          const d = dist(player.x, player.y, b.x, b.y);
          if (d < bestD) {
            bestD = d;
            nearest = b;
          }
        }
        compassTarget = nearest;
      }
    }

    if (compassTarget) {
      const dx = compassTarget.x - player.x;
      const dy = compassTarget.y - player.y;
      const dMeters = Math.max(0, Math.round(Math.hypot(dx, dy) / 6));
      const wobble = (player.interference || 0) >= 0.3 ? Math.sin(performance.now() * 0.03) * player.interference * 22 : 0;
      // Angle where 0° = North (up), 90° = East (right)
      const deg = ((Math.atan2(dy, dx) * 180) / Math.PI + 90 + wobble + 360) % 360;
      compassNeedleEl.style.transform = `rotate(${deg.toFixed(1)}deg)`;
      compassDegEl.textContent = `${String(Math.round(deg) % 360).padStart(3, "0")}°`;
      compassDistEl.textContent = (player.interference || 0) >= 0.6 ? "??m" : `${dMeters}m`;

      if (isTowerTarget) {
        compassTargetEl.textContent = "RELAY TOWER";
        compassTargetEl.classList.add("tower");
        if (compassNeedleTipEl) compassNeedleTipEl.classList.add("tower");
      } else {
        compassTargetEl.textContent = compassTarget.isHidden ? "HIDDEN SIG" : `BEACON ${compassTarget.callsign}`;
        compassTargetEl.classList.remove("tower");
        if (compassNeedleTipEl) compassNeedleTipEl.classList.remove("tower");
      }
    }

    drawScope();
  }

  function drawScope() {
    const w = scopeCanvas.width;
    const h = scopeCanvas.height;
    scopeCtx.clearRect(0, 0, w, h);

    // Subtle reticle grid
    scopeCtx.strokeStyle = "rgba(77, 240, 184, 0.12)";
    scopeCtx.lineWidth = 1;
    scopeCtx.beginPath();
    scopeCtx.moveTo(0, h / 2);
    scopeCtx.lineTo(w, h / 2);
    for (let x = 30; x < w; x += 30) {
      scopeCtx.moveTo(x, 0);
      scopeCtx.lineTo(x, h);
    }
    scopeCtx.stroke();

    const sig = player.displaySignal !== undefined ? player.displaySignal : (player.bestSignal || 0);
    const jam = player.interference || 0;
    const t = performance.now() * 0.008;
    const locked = player.bestBeacon && player.bestFreqDiff <= 0.7 && jam < 0.4;

    scopeCtx.strokeStyle = jam >= 0.45 ? "#ff5c72" : locked ? "#4df0b8" : sig > 0.28 ? "#f7b955" : "#59d5ff";
    scopeCtx.lineWidth = jam >= 0.45 ? 2.1 : 1.8;
    scopeCtx.beginPath();
    for (let x = 0; x <= w; x += 2) {
      const nx = x / w;
      const noiseAmp = (1 - sig) * 14 + 1.5 + jam * 20;
      const noise = (Math.sin(x * 0.9 + t * 5) * 0.5 + (Math.random() - 0.5)) * noiseAmp;
      const carrierAmp = 5 + sig * 18;
      const carrier = Math.sin(nx * Math.PI * (4 + sig * 6) + t * 2.2) * carrierAmp;
      const env = Math.sin(nx * Math.PI);
      const y = h / 2 + (carrier + noise * (1 - sig * 0.55 + jam * 0.7)) * (0.35 + 0.65 * env);
      if (x === 0) scopeCtx.moveTo(x, y);
      else scopeCtx.lineTo(x, y);
    }
    scopeCtx.stroke();
  }

  // ------------------------------------------------------------
  // Main Canvas Renderer
  // ------------------------------------------------------------
  function render() {
    ctx.save();
    if (!world || !player) {
      // Animated ambient background for title screen
      ctx.fillStyle = "#081416";
      ctx.fillRect(0, 0, state.viewW, state.viewH);
      const t = performance.now() * 0.001;
      for (let i = 0; i < 4; i++) {
        const r = ((t * 95 + i * 160) % 640) + 40;
        ctx.strokeStyle = `rgba(77, 240, 184, ${Math.max(0, 0.22 - r / 3000)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(state.viewW / 2, state.viewH / 2, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    const pal = world.cfg.palette;
    const shakeX = state.shake > 0 ? rand(-state.shake, state.shake) : 0;
    const shakeY = state.shake > 0 ? rand(-state.shake, state.shake) : 0;
    const ox = Math.floor(state.viewW / 2 - cam.x + shakeX);
    const oy = Math.floor(state.viewH / 2 - cam.y + shakeY);

    // Base background outside world border
    ctx.fillStyle = "#040a0c";
    ctx.fillRect(0, 0, state.viewW, state.viewH);

    ctx.save();
    ctx.translate(ox, oy);

    // World ground gradient
    const bgGrad = ctx.createRadialGradient(
      world.cfg.worldW / 2,
      world.cfg.worldH / 2,
      80,
      world.cfg.worldW / 2,
      world.cfg.worldH / 2,
      Math.max(world.cfg.worldW, world.cfg.worldH) * 0.72
    );
    bgGrad.addColorStop(0, pal.groundB);
    bgGrad.addColorStop(1, pal.groundA);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, world.cfg.worldW, world.cfg.worldH);

    // Tactical topo grid
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    const step = 100;
    const startX = Math.max(0, Math.floor((cam.x - state.viewW / 2) / step) * step);
    const endX = Math.min(world.cfg.worldW, cam.x + state.viewW / 2 + step);
    const startY = Math.max(0, Math.floor((cam.y - state.viewH / 2) / step) * step);
    const endY = Math.min(world.cfg.worldH, cam.y + state.viewH / 2 + step);
    ctx.beginPath();
    for (let x = startX; x <= endX; x += step) {
      ctx.moveTo(x, startY);
      ctx.lineTo(x, endY);
    }
    for (let y = startY; y <= endY; y += step) {
      ctx.moveTo(startX, y);
      ctx.lineTo(endX, y);
    }
    ctx.stroke();

    // World border fence
    ctx.strokeStyle = "rgba(77, 240, 184, 0.25)";
    ctx.lineWidth = 4;
    ctx.strokeRect(12, 12, world.cfg.worldW - 24, world.cfg.worldH - 24);

    // Winding dirt forest paths
    const pathEdge = pal.pathEdge || "#2b2319";
    const pathFill = pal.pathFill || "#443728";
    const pathInner = pal.pathInner || "#574734";
    for (const p of world.paths) {
      if (p.pts.length < 2) continue;
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.globalAlpha = p.hidden ? 0.58 : 0.92;

      const tracePath = () => {
        ctx.beginPath();
        ctx.moveTo(p.pts[0].x, p.pts[0].y);
        for (let i = 1; i < p.pts.length - 1; i++) {
          const mx = (p.pts[i].x + p.pts[i + 1].x) * 0.5;
          const my = (p.pts[i].y + p.pts[i + 1].y) * 0.5;
          ctx.quadraticCurveTo(p.pts[i].x, p.pts[i].y, mx, my);
        }
        const last = p.pts[p.pts.length - 1];
        ctx.lineTo(last.x, last.y);
      };

      // Outer mossy dirt border
      ctx.strokeStyle = pathEdge;
      ctx.lineWidth = p.width + 12;
      tracePath();
      ctx.stroke();

      // Main compacted dirt trail
      ctx.strokeStyle = pathFill;
      ctx.lineWidth = p.width;
      tracePath();
      ctx.stroke();

      // Sun-worn center track
      ctx.strokeStyle = pathInner;
      ctx.lineWidth = p.width * 0.42;
      ctx.setLineDash([16, 14]);
      tracePath();
      ctx.stroke();
      ctx.setLineDash([]);

      // Trail edge pebbles
      ctx.fillStyle = pal.rockHi || "#566b68";
      ctx.globalAlpha = p.hidden ? 0.35 : 0.5;
      for (const pb of p.pebbles) {
        ctx.beginPath();
        ctx.arc(pb.x, pb.y, pb.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Lakes
    const now = performance.now() * 0.001;

    // Dangerous mountain path hazard zones (voltage faults & unstable rockslides)
    for (const hz of world.hazards) {
      if (Math.abs(hz.x - cam.x) > state.viewW * 0.65 || Math.abs(hz.y - cam.y) > state.viewH * 0.65) continue;
      const pulse = (Math.sin(now * 4 + hz.phase) + 1) * 0.5;
      ctx.save();
      const grad = ctx.createRadialGradient(hz.x, hz.y, 6, hz.x, hz.y, hz.r + 6);
      if (hz.kind === "voltage") {
        grad.addColorStop(0, `rgba(89, 213, 255, ${0.22 + pulse * 0.16})`);
        grad.addColorStop(1, "rgba(89, 213, 255, 0)");
      } else {
        grad.addColorStop(0, `rgba(255, 92, 114, ${0.2 + pulse * 0.14})`);
        grad.addColorStop(1, "rgba(255, 92, 114, 0)");
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(hz.x, hz.y, hz.r + 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = hz.kind === "voltage" ? "rgba(89, 213, 255, 0.58)" : "rgba(255, 130, 120, 0.58)";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(hz.x, hz.y, hz.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Small warning icon / label
      ctx.font = "700 9px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = hz.kind === "voltage" ? "#8be2ff" : "#ff9aa6";
      ctx.fillText(hz.kind === "voltage" ? "⚡ HAZARD" : "▲ UNSTABLE", hz.x, hz.y + 3);
      ctx.restore();
    }

    for (const lk of world.lakes) {
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const rr = lk.r + Math.sin(a * 3 + lk.wobble) * 10 + Math.cos(a * 5 + now * 0.8) * 3;
        const x = lk.x + Math.cos(a) * rr;
        const y = lk.y + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = pal.water;
      ctx.fill();
      ctx.strokeStyle = pal.waterEdge;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }

    // Grass / scrub tufts
    ctx.strokeStyle = pal.treeLight;
    ctx.lineWidth = 1.6;
    ctx.globalAlpha = 0.5;
    for (const tf of world.tufts) {
      if (Math.abs(tf.x - cam.x) > state.viewW * 0.65 || Math.abs(tf.y - cam.y) > state.viewH * 0.65) continue;
      const sway = Math.sin(now * 2 + tf.x * 0.04) * 2.5;
      ctx.beginPath();
      ctx.moveTo(tf.x, tf.y);
      ctx.lineTo(tf.x + sway + tf.tilt * 8, tf.y - tf.len);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Footsteps
    for (const fs of world.footsteps) {
      const a = (fs.life / fs.maxLife) * 0.28;
      ctx.fillStyle = `rgba(180, 240, 220, ${a})`;
      ctx.beginPath();
      ctx.arc(fs.x, fs.y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pings & echo rings
    for (const p of world.pings) {
      const alpha = Math.max(0, 1 - p.r / p.maxR);
      ctx.save();
      ctx.strokeStyle = p.isEcho
        ? `rgba(247, 185, 85, ${alpha * 0.9})`
        : `rgba(77, 240, 184, ${alpha * 0.72})`;
      ctx.lineWidth = p.isEcho ? 3 : 2.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.stroke();
      if (!p.isEcho && p.r > 24) {
        ctx.strokeStyle = `rgba(77, 240, 184, ${alpha * 0.2})`;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r - 10, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Collectible battery items (standard cells + heavy packs)
    for (const c of world.cells) {
      if (c.taken) continue;
      const bob = Math.sin(c.phase) * 3;
      const col = c.isHeavy ? "247, 185, 85" : "77, 240, 184";
      const hex = c.isHeavy ? "#f7b955" : "#4df0b8";
      const glow = ctx.createRadialGradient(c.x, c.y + bob, 2, c.x, c.y + bob, c.isHeavy ? 34 : 28);
      glow.addColorStop(0, `rgba(${col}, 0.58)`);
      glow.addColorStop(1, `rgba(${col}, 0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(c.x, c.y + bob, c.isHeavy ? 34 : 28, 0, Math.PI * 2);
      ctx.fill();

      // Battery terminal cap
      const bw = c.isHeavy ? 20 : 16;
      const bh = c.isHeavy ? 24 : 20;
      ctx.fillStyle = hex;
      ctx.fillRect(c.x - 4, c.y - bh / 2 - 4 + bob, 8, 4);

      // Battery body
      ctx.fillStyle = c.isHeavy ? "#2a2010" : "#11362c";
      ctx.strokeStyle = hex;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(c.x - bw / 2, c.y - bh / 2 + bob, bw, bh, 4);
      ctx.fill();
      ctx.stroke();

      // Charge bars inside battery
      ctx.fillStyle = hex;
      const bars = c.isHeavy ? 3 : 2;
      for (let k = 0; k < bars; k++) {
        ctx.fillRect(c.x - bw / 2 + 4, c.y + bh / 2 - 6 - k * 5 + bob, bw - 8, 3.5);
      }

      if (dist(player.x, player.y, c.x, c.y) < 170) {
        ctx.font = "700 9px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = hex;
        ctx.fillText(`+${c.charge || 25}%`, c.x, c.y - bh / 2 - 8 + bob);
      }
    }

    // Signal Beacons + Concentric Weak / Medium / Strong Signal Zones
    for (const b of world.beacons) {
      if (b.decoded) continue;
      const dToPlayer = dist(player.x, player.y, b.x, b.y);
      const zoneAlpha = b.isHidden && b.revealed <= 0 && dToPlayer > SIGNAL_ZONES.weak.radius + 40
        ? 0.04
        : clamp(Math.max(b.revealed > 0 ? 0.95 : 0, 1 - dToPlayer / 780), 0.12, 0.9);
      const pScale = b.powerScale || 1;
      const activeZone = getSignalZone(dToPlayer, pScale);

      const drawZone = (zKey, zInfo, dash) => {
        const isCurrent = activeZone === zKey;
        const zr = zInfo.radius * pScale;
        ctx.save();
        ctx.fillStyle = `rgba(${zInfo.color}, ${(isCurrent ? 0.09 : 0.025) * zoneAlpha})`;
        ctx.strokeStyle = `rgba(${zInfo.color}, ${(isCurrent ? 0.55 : 0.22) * zoneAlpha})`;
        ctx.lineWidth = isCurrent ? 2 : 1.25;
        ctx.setLineDash(dash);
        ctx.beginPath();
        ctx.arc(b.x, b.y, zr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
        if (zoneAlpha > 0.22 && (isCurrent || b.revealed > 0)) {
          ctx.font = "700 9px Consolas, monospace";
          ctx.textAlign = "center";
          ctx.fillStyle = `rgba(${zInfo.color}, ${clamp(zoneAlpha * 0.9, 0.2, 0.85)})`;
          ctx.fillText(b.isHighPower ? `HV ${zKey}` : zKey, b.x, b.y - zr + 13);
        }
        ctx.restore();
      };

      drawZone("WEAK", SIGNAL_ZONES.weak, [10, 10]);
      drawZone("MEDIUM", SIGNAL_ZONES.medium, [7, 7]);
      drawZone("STRONG", SIGNAL_ZONES.strong, [4, 4]);
    }

    // Signal Beacons
    for (const b of world.beacons) {
      const pulse = (Math.sin(b.phase) + 1) * 0.5;
      const dToPlayer = dist(player.x, player.y, b.x, b.y);
      const isRevealedHidden = !b.isHidden || b.discovered || b.decoded || b.revealed > 0 || dToPlayer < 175;
      const visibleStrength = b.decoded
        ? 1
        : isRevealedHidden
          ? clamp(Math.max(b.revealed > 0 ? 1 : 0, 1 - dToPlayer / 420), 0.22, 1)
          : 0.14;

      // Soft ground pad
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.beginPath();
      ctx.arc(b.x, b.y + 4, 28, 0, Math.PI * 2);
      ctx.fill();

      // Lock ring
      ctx.strokeStyle = b.decoded
        ? "rgba(77, 240, 184, 0.65)"
        : `rgba(247, 185, 85, ${(0.25 + pulse * 0.35) * visibleStrength})`;
      ctx.lineWidth = 2;
      ctx.setLineDash(b.decoded ? [] : [6, 5]);
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.decoded ? 36 : 44 + pulse * 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Progress ring while decoding
      if (!b.decoded && b.progress > 0) {
        ctx.strokeStyle = "#4df0b8";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 48, -Math.PI / 2, -Math.PI / 2 + b.progress * Math.PI * 2);
        ctx.stroke();
      }

      // Beacon glow
      const glowColor = b.decoded ? "rgba(77, 240, 184, 0.45)" : `rgba(247, 185, 85, ${0.42 * visibleStrength})`;
      const g = ctx.createRadialGradient(b.x, b.y, 4, b.x, b.y, 44);
      g.addColorStop(0, glowColor);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 44, 0, Math.PI * 2);
      ctx.fill();

      if (b.isHidden) {
        // Detailed vintage field radio transmitter station
        ctx.save();
        ctx.translate(b.x, b.y);

        // Coiled ground cable
        ctx.strokeStyle = "rgba(38, 48, 46, 0.9)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-18, 12);
        ctx.bezierCurveTo(-24, 2, -8, -16, 4, -14);
        ctx.stroke();

        // Olive weathered steel transmitter crate
        ctx.fillStyle = "#2b3831";
        ctx.strokeStyle = b.decoded ? "#4df0b8" : isRevealedHidden ? "#f7b955" : "#5a7060";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-16, -12, 32, 24, 4);
        ctx.fill();
        ctx.stroke();

        // Glowing frequency meter window
        ctx.fillStyle = "#081718";
        ctx.fillRect(-11, -7, 14, 9);
        ctx.fillStyle = b.decoded ? "#4df0b8" : "#f7b955";
        ctx.fillRect(-9, -4, 4 + Math.sin(now * 6) * 2.5, 3);

        // Tuning knobs
        ctx.fillStyle = "#9fb3a6";
        ctx.beginPath();
        ctx.arc(9, -4, 2.2, 0, Math.PI * 2);
        ctx.arc(9, 4, 2.2, 0, Math.PI * 2);
        ctx.fill();

        // Tripod antenna mast with blinking beacon LED
        ctx.strokeStyle = "#cfdcd4";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-10, 10);
        ctx.lineTo(-20, -24);
        ctx.stroke();
        const blinkOn = Math.sin(now * 7) > 0;
        ctx.fillStyle = b.decoded ? "#4df0b8" : blinkOn ? "#ff5c72" : "#f7b955";
        ctx.beginPath();
        ctx.arc(-20, -24, blinkOn ? 3.8 : 2.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      } else {
        ctx.fillStyle = "#182428";
        ctx.strokeStyle = b.decoded ? "#4df0b8" : "#f7b955";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Rotating dish bar
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(now * (b.decoded ? 2.2 : 1.1) + b.phase);
        ctx.strokeStyle = b.decoded ? "#b7ffe6" : "#ffd88a";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-10, 0);
        ctx.lineTo(10, 0);
        ctx.stroke();
        ctx.restore();
      }

      // Low bush camouflage over hidden transmitter until pinged or approached
      if (b.isHidden && !b.decoded && !isRevealedHidden) {
        ctx.save();
        ctx.globalAlpha = 0.84;
        ctx.fillStyle = pal.treeMid;
        ctx.beginPath();
        ctx.arc(b.x - 10, b.y + 4, 16, 0, Math.PI * 2);
        ctx.arc(b.x + 11, b.y - 3, 15, 0, Math.PI * 2);
        ctx.arc(b.x + 2, b.y + 10, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Frequency label when close or pinged
      if (b.decoded || b.revealed > 0 || (isRevealedHidden && dToPlayer < 260)) {
        ctx.font = "700 11px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = b.decoded ? "#4df0b8" : b.isHighPower ? "#59d5ff" : "#f7b955";
        const label = b.decoded
          ? `${b.callsign} ✓`
          : b.isHighPower
            ? `⚡ ${b.freq.toFixed(1)} MHz (${Math.ceil(b.hopTimer)}s)`
            : b.isHidden
              ? `HIDDEN · ${b.freq.toFixed(1)} MHz`
              : `${b.freq.toFixed(1)} MHz`;
        ctx.fillText(label, b.x, b.y - 30);
      }

      // Clear activation prompt when standing next to the hidden transmitter
      if (b.isHidden && !b.decoded && dToPlayer < 105) {
        const promptY = b.y - 48 + Math.sin(now * 6) * 2.5;
        ctx.save();
        ctx.font = "700 10px Consolas, monospace";
        const txt = "[F] TUNE & ACTIVATE";
        const tw = ctx.measureText(txt).width + 16;
        ctx.fillStyle = "rgba(6, 20, 22, 0.9)";
        ctx.strokeStyle = "#4df0b8";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(b.x - tw / 2, promptY - 12, tw, 18, 5);
        ctx.fill();
        ctx.stroke();
        ctx.textAlign = "center";
        ctx.fillStyle = "#4df0b8";
        ctx.fillText(txt, b.x, promptY + 0.5);
        ctx.restore();
      }
    }

    // Central Relay Tower
    {
      const t = world.tower;
      const p = (Math.sin(t.pulse) + 1) * 0.5;
      const auraR = t.active ? 95 + p * 25 : 68;
      const aura = ctx.createRadialGradient(t.x, t.y, 8, t.x, t.y, auraR);
      aura.addColorStop(0, t.active ? "rgba(77, 240, 184, 0.55)" : "rgba(89, 213, 255, 0.28)");
      aura.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(t.x, t.y, auraR, 0, Math.PI * 2);
      ctx.fill();

      // Solar pad
      ctx.strokeStyle = t.active ? "rgba(77, 240, 184, 0.55)" : "rgba(89, 213, 255, 0.3)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(t.x, t.y, 56, 0, Math.PI * 2);
      ctx.stroke();

      // Base hexagon
      ctx.fillStyle = "#16262c";
      ctx.strokeStyle = t.active ? "#4df0b8" : "#59d5ff";
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 6;
        const x = t.x + Math.cos(a) * 26;
        const y = t.y + Math.sin(a) * 26;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = t.active ? "#4df0b8" : "#59d5ff";
      ctx.beginPath();
      ctx.arc(t.x, t.y, 8 + p * 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = "700 10px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = t.active ? "#b7ffe6" : "#8ddfff";
      ctx.fillText(t.active ? "UPLINK READY" : "RECHARGE PAD", t.x, t.y - 36);
    }

    // Player directional scanner beam
    {
      const coneRange = 250 + (player.bestSignal || 0) * 120;
      const spread = 0.42;
      const grad = ctx.createRadialGradient(player.x, player.y, 12, player.x, player.y, coneRange);
      const locked = player.bestBeacon && player.bestFreqDiff <= 0.7 && player.bestSignal > 0.35;
      grad.addColorStop(0, locked ? "rgba(77, 240, 184, 0.28)" : "rgba(120, 235, 220, 0.2)");
      grad.addColorStop(1, "rgba(77, 240, 184, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(player.x, player.y);
      ctx.arc(player.x, player.y, coneRange, player.aim - spread, player.aim + spread);
      ctx.closePath();
      ctx.fill();
    }

    // Player explorer sprite
    {
      const bobY = Math.sin(player.bob) * 2;
      // Ground shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
      ctx.beginPath();
      ctx.ellipse(player.x, player.y + 11, 13, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Diegetic compass ring pointing to best signal OR active tower
      let targetAng = null;
      let ringColor = "#4df0b8";
      if (world.tower.active) {
        targetAng = Math.atan2(world.tower.y - player.y, world.tower.x - player.x);
        ringColor = "#4df0b8";
      } else if (player.bestBeacon && player.bestSignal > 0.16) {
        targetAng = player.bestBearing;
        ringColor = player.bestFreqDiff <= 0.7 ? "#4df0b8" : "#f7b955";
      }

      if (targetAng !== null) {
        ctx.save();
        ctx.strokeStyle = ringColor;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(player.x, player.y, 30, targetAng - 0.34, targetAng + 0.34);
        ctx.stroke();

        const tipX = player.x + Math.cos(targetAng) * 38;
        const tipY = player.y + Math.sin(targetAng) * 38;
        ctx.fillStyle = ringColor;
        ctx.beginPath();
        ctx.arc(tipX, tipY, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Explorer body (animated stride boots + forward lean + swaying antenna)
      const stride = Math.sin(player.bob) * 5.2 * Math.min(1, player.speedRatio);
      const lean = Math.min(2.6, player.speedRatio * 2.2);
      const antSway = Math.sin(player.bob * 0.8 + now * 2.2) * (1.2 + player.speedRatio * 2.6);

      ctx.save();
      ctx.translate(player.x, player.y + bobY * Math.min(1, player.speedRatio));
      ctx.rotate(player.aim);

      // Animated boots
      ctx.fillStyle = "#18282e";
      ctx.beginPath();
      ctx.ellipse(-2 + stride, -7, 5, 3.2, 0, 0, Math.PI * 2);
      ctx.ellipse(-2 - stride, 7, 5, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Shoulders / jacket
      ctx.fillStyle = "#2d4c52";
      ctx.beginPath();
      ctx.ellipse(lean * 0.5, 0, 9.5, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      // Radio backpack
      ctx.fillStyle = "#263b42";
      ctx.strokeStyle = "#4df0b8";
      ctx.lineWidth = 1.5;
      ctx.fillRect(-14, -8, 8, 16);
      ctx.strokeRect(-14, -8, 8, 16);

      // Antenna mast with swaying amber tip
      ctx.strokeStyle = "#e6f7f2";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-10, -6);
      ctx.lineTo(-18, -14 + antSway);
      ctx.stroke();
      ctx.fillStyle = "#f7b955";
      ctx.beginPath();
      ctx.arc(-18, -14 + antSway, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Coat / helmet
      ctx.fillStyle = player.hurtTimer > 0 ? "#ff5c72" : "#e8f3f0";
      ctx.beginPath();
      ctx.arc(lean, 0, 11.5, 0, Math.PI * 2);
      ctx.fill();

      // Visor
      ctx.fillStyle = "#0e2930";
      ctx.beginPath();
      ctx.arc(4 + lean, 0, 6.2, -Math.PI * 0.42, Math.PI * 0.42);
      ctx.fill();

      // Handheld dish
      ctx.strokeStyle = "#4df0b8";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(14 + lean, 0, 7, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();

      // Pulsing signal wave arcs from dish scaled by signal strength
      if (player.bestBeacon && player.bestSignal > 0.14) {
        const waveCol = player.bestSignal >= 0.72 ? "77, 240, 184" : player.bestSignal >= 0.36 ? "247, 185, 85" : "89, 213, 255";
        const wavePulse = (now * (1.8 + player.bestSignal * 3.2)) % 1;
        ctx.strokeStyle = `rgba(${waveCol}, ${(1 - wavePulse) * (0.35 + player.bestSignal * 0.5)})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(16 + lean, 0, 8 + wavePulse * (12 + player.bestSignal * 16), -0.65, 0.65);
        ctx.stroke();
      }
      ctx.restore();

      // Diegetic floating signal percentage bar directly under the explorer
      if (player.bestBeacon && player.bestSignal > 0.08) {
        const sigPct = Math.round(clamp(player.bestSignal, 0, 1) * 100);
        const barW = 36;
        const bx = player.x - barW / 2;
        const by = player.y + 24;
        const col = player.bestSignal >= 0.72 ? "#4df0b8" : player.bestSignal >= 0.36 ? "#f7b955" : "#59d5ff";
        ctx.save();
        ctx.fillStyle = "rgba(5, 14, 17, 0.78)";
        ctx.beginPath();
        ctx.roundRect(bx - 3, by - 2, barW + 6, 8, 4);
        ctx.fill();
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.roundRect(bx, by, Math.max(2, barW * clamp(player.bestSignal, 0, 1)), 4, 2);
        ctx.fill();
        ctx.font = "700 9px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = col;
        ctx.fillText(`${sigPct}%`, player.x, by + 16);
        ctx.restore();
      }
    }

    // Research Station courtyard pad & perimeter gate lights (Level 2)
    if (world.buildings.length > 0) {
      const scx = world.tower.x;
      const scy = world.tower.y;
      ctx.save();
      // Concrete foundation slab
      ctx.fillStyle = "rgba(38, 47, 62, 0.72)";
      ctx.strokeStyle = "rgba(130, 170, 225, 0.25)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(scx - 310, scy - 250, 620, 500, 14);
      ctx.fill();
      ctx.stroke();

      // Painted cross walkways leading to the 4 gates
      ctx.fillStyle = "rgba(56, 68, 88, 0.7)";
      ctx.fillRect(scx - 38, scy - 260, 76, 520);
      ctx.fillRect(scx - 320, scy - 38, 640, 76);

      // Dashed amber center guide lines
      ctx.strokeStyle = "rgba(247, 185, 85, 0.35)";
      ctx.lineWidth = 2;
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      ctx.moveTo(scx, scy - 255);
      ctx.lineTo(scx, scy + 255);
      ctx.moveTo(scx - 315, scy);
      ctx.lineTo(scx + 315, scy);
      ctx.stroke();
      ctx.setLineDash([]);

      // Gate beacon lamps (N / S / E / W)
      const gateLights = [
        [scx - 75, scy - 260],
        [scx + 75, scy - 260],
        [scx - 75, scy + 260],
        [scx + 75, scy + 260],
        [scx - 320, scy - 68],
        [scx - 320, scy + 68],
        [scx + 320, scy - 68],
        [scx + 320, scy + 68],
      ];
      for (const [gx, gy] of gateLights) {
        const g = ctx.createRadialGradient(gx, gy, 2, gx, gy, 32);
        g.addColorStop(0, "rgba(247, 185, 85, 0.55)");
        g.addColorStop(1, "rgba(247, 185, 85, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(gx, gy, 32, 0, Math.PI * 2);
        ctx.fill();
      }

      // Station stencil title on courtyard floor
      ctx.font = "700 12px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(180, 212, 255, 0.36)";
      ctx.fillText("MT. OBSIDIAN RESEARCH STATION // SECTOR 02", scx, scy + 236);
      ctx.restore();
    }

    // Research Station Buildings (Level 2 Dark Mountain compound)
    for (const bld of world.buildings) {
      if (Math.abs(bld.x + bld.w / 2 - cam.x) > state.viewW * 0.72 || Math.abs(bld.y + bld.h / 2 - cam.y) > state.viewH * 0.72) continue;
      ctx.save();
      if (bld.kind === "dome") {
        const dcx = bld.x + bld.w / 2;
        const dcy = bld.y + bld.h / 2;
        const dr = bld.w * 0.48;
        ctx.fillStyle = "rgba(0, 0, 0, 0.46)";
        ctx.beginPath();
        ctx.arc(dcx + 6, dcy + 10, dr + 2, 0, Math.PI * 2);
        ctx.fill();

        const domeGrad = ctx.createRadialGradient(dcx - 10, dcy - 10, 6, dcx, dcy, dr);
        domeGrad.addColorStop(0, "#7589a6");
        domeGrad.addColorStop(0.65, "#3a4659");
        domeGrad.addColorStop(1, "#1e2633");
        ctx.fillStyle = domeGrad;
        ctx.strokeStyle = "#89b8ff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(dcx, dcy, dr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Geodesic seams
        ctx.strokeStyle = "rgba(180, 215, 255, 0.25)";
        ctx.lineWidth = 1.2;
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(dcx, dcy);
          ctx.lineTo(dcx + Math.cos(a) * dr, dcy + Math.sin(a) * dr);
          ctx.stroke();
        }
        ctx.font = "700 9px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "#c8e0ff";
        ctx.fillText(bld.label, dcx, dcy + 3);
      } else {
        // Drop shadow
        ctx.fillStyle = "rgba(0, 0, 0, 0.48)";
        ctx.beginPath();
        ctx.roundRect(bld.x + 8, bld.y + 10, bld.w, bld.h, 6);
        ctx.fill();

        // Steel / concrete roof body
        ctx.fillStyle = bld.kind === "gen" ? "#2d323b" : bld.kind === "hab" ? "#303645" : "#253142";
        ctx.strokeStyle = bld.kind === "gen" ? "#f7b955" : bld.kind === "hab" ? "#8da3c2" : "#59d5ff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(bld.x, bld.y, bld.w, bld.h, 5);
        ctx.fill();
        ctx.stroke();

        // Corrugated roof ribs
        ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
        ctx.lineWidth = 1.5;
        for (let rx = bld.x + 14; rx < bld.x + bld.w - 8; rx += 14) {
          ctx.beginPath();
          ctx.moveTo(rx, bld.y + 4);
          ctx.lineTo(rx, bld.y + bld.h - 4);
          ctx.stroke();
        }

        if (bld.kind === "lab") {
          // Glowing cyan skylights
          ctx.fillStyle = "rgba(89, 213, 255, 0.35)";
          ctx.strokeStyle = "#59d5ff";
          ctx.lineWidth = 1;
          ctx.fillRect(bld.x + 18, bld.y + 18, 34, 18);
          ctx.strokeRect(bld.x + 18, bld.y + 18, 34, 18);
          ctx.fillRect(bld.x + 70, bld.y + 18, 34, 18);
          ctx.strokeRect(bld.x + 70, bld.y + 18, 34, 18);
        } else if (bld.kind === "gen") {
          // Hazard stripe pad + exhaust vents
          ctx.fillStyle = "#f7b955";
          ctx.fillRect(bld.x + 14, bld.y + bld.h - 14, bld.w - 28, 5);
          ctx.fillStyle = "#191d24";
          ctx.beginPath();
          ctx.arc(bld.x + 30, bld.y + 28, 11, 0, Math.PI * 2);
          ctx.arc(bld.x + 62, bld.y + 28, 11, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Warm doorway glow
          ctx.fillStyle = "rgba(247, 185, 85, 0.35)";
          ctx.fillRect(bld.x + bld.w / 2 - 16, bld.y + bld.h - 4, 32, 6);
        }

        ctx.font = "700 10px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = bld.kind === "gen" ? "#ffd27f" : "#cde6ff";
        ctx.fillText(bld.label, bld.x + bld.w / 2, bld.y + bld.h - 20);
      }
      ctx.restore();
    }

    // Barriers (fallen mossy logs, wooden rail fences & electric fences)
    for (const br of world.barriers) {
      if (Math.abs(br.cx - cam.x) > state.viewW * 0.72 || Math.abs(br.cy - cam.y) > state.viewH * 0.72) continue;
      ctx.save();
      ctx.lineCap = "round";

      // Ground shadow
      ctx.strokeStyle = "rgba(0, 0, 0, 0.36)";
      ctx.lineWidth = br.r * 2 + 4;
      ctx.beginPath();
      ctx.moveTo(br.x1 + 4, br.y1 + 7);
      ctx.lineTo(br.x2 + 4, br.y2 + 7);
      ctx.stroke();

      if (br.kind === "electric") {
        // High-voltage crackling arc wires
        const flicker = Math.sin(now * 18 + (br.phase || 0)) > -0.2;
        ctx.strokeStyle = flicker ? "rgba(89, 213, 255, 0.9)" : "rgba(247, 185, 85, 0.85)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        const segs = Math.max(4, Math.floor(br.len / 28));
        for (let i = 0; i <= segs; i++) {
          const t = i / segs;
          const px = br.x1 + (br.x2 - br.x1) * t;
          const py = br.y1 + (br.y2 - br.y1) * t;
          const jitter = i === 0 || i === segs ? 0 : Math.sin(now * 26 + i * 3.1 + (br.phase || 0)) * 3.5;
          const nx = -Math.sin(br.ang);
          const ny = Math.cos(br.ang);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px + nx * jitter, py + ny * jitter);
        }
        ctx.stroke();

        // Steel secondary wire
        ctx.strokeStyle = "rgba(180, 215, 255, 0.45)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(br.x1, br.y1);
        ctx.lineTo(br.x2, br.y2);
        ctx.stroke();

        // High-voltage pylon posts
        const posts = Math.max(2, Math.floor(br.len / 95) + 1);
        for (let i = 0; i < posts; i++) {
          const t = i / (posts - 1);
          const px = br.x1 + (br.x2 - br.x1) * t;
          const py = br.y1 + (br.y2 - br.y1) * t;
          ctx.fillStyle = "#222b38";
          ctx.strokeStyle = "#f7b955";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(px, py, 6.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = flicker ? "#59d5ff" : "#f7b955";
          ctx.beginPath();
          ctx.arc(px, py, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (br.kind === "log") {
        // Bark body
        ctx.strokeStyle = "#4d3524";
        ctx.lineWidth = br.r * 2;
        ctx.beginPath();
        ctx.moveTo(br.x1, br.y1);
        ctx.lineTo(br.x2, br.y2);
        ctx.stroke();

        // Top highlight ridge
        ctx.strokeStyle = "#6c4c34";
        ctx.lineWidth = br.r * 0.75;
        ctx.beginPath();
        ctx.moveTo(br.x1, br.y1 - 3);
        ctx.lineTo(br.x2, br.y2 - 3);
        ctx.stroke();

        // Moss patches along the fallen log
        ctx.fillStyle = pal.moss || "#346e48";
        ctx.beginPath();
        ctx.arc(br.cx - Math.cos(br.ang) * 14, br.cy - Math.sin(br.ang) * 14 - 3, 6.5, 0, Math.PI * 2);
        ctx.arc(br.cx + Math.cos(br.ang) * 18, br.cy + Math.sin(br.ang) * 18 - 2, 5.5, 0, Math.PI * 2);
        ctx.fill();

        // Cut end-grain caps
        ctx.fillStyle = "#8c6848";
        ctx.beginPath();
        ctx.arc(br.x1, br.y1, br.r * 0.62, 0, Math.PI * 2);
        ctx.arc(br.x2, br.y2, br.r * 0.62, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Weathered wooden rail fence
        ctx.strokeStyle = "#5f4c39";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(br.x1, br.y1);
        ctx.lineTo(br.x2, br.y2);
        ctx.stroke();

        ctx.strokeStyle = "#877059";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(br.x1, br.y1 - 1.5);
        ctx.lineTo(br.x2, br.y2 - 1.5);
        ctx.stroke();

        // Fence posts
        const posts = 3;
        for (let i = 0; i < posts; i++) {
          const t = i / (posts - 1);
          const px = br.x1 + (br.x2 - br.x1) * t;
          const py = br.y1 + (br.y2 - br.y1) * t;
          ctx.fillStyle = "#3c2e22";
          ctx.strokeStyle = "#9e856a";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(px - 6, py - 6, 12, 12, 2);
          ctx.fill();
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Obstacles (rocks & trees drawn above player feet)
    for (const ob of world.obstacles) {
      if (Math.abs(ob.x - cam.x) > state.viewW * 0.65 || Math.abs(ob.y - cam.y) > state.viewH * 0.65) continue;

      ctx.fillStyle = "rgba(0, 0, 0, 0.34)";
      ctx.beginPath();
      ctx.ellipse(ob.x + 6, ob.y + 10, ob.r * 1.15, ob.r * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();

      if (ob.kind === "rock") {
        ctx.fillStyle = pal.rock;
        ctx.beginPath();
        ob.verts.forEach((v, idx) => {
          const x = ob.x + Math.cos(v.a) * ob.r * v.m;
          const y = ob.y + Math.sin(v.a) * ob.r * v.m;
          if (idx === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = pal.rockHi;
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Highlight facet
        ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
        ctx.beginPath();
        ctx.ellipse(ob.x - ob.r * 0.22, ob.y - ob.r * 0.22, ob.r * 0.42, ob.r * 0.26, -0.5, 0, Math.PI * 2);
        ctx.fill();

        // Soft moss patch on forest boulders
        if (ob.mossy && pal.moss) {
          ctx.fillStyle = pal.moss;
          ctx.globalAlpha = 0.78;
          ctx.beginPath();
          ctx.arc(ob.x - ob.r * 0.25, ob.y - ob.r * 0.34, ob.r * 0.34, Math.PI * 0.85, Math.PI * 2.05);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      } else if (ob.pine) {
        // Multi-tiered star-shaped pine tree canopy
        const sw = Math.sin(now * 1.3 + ob.sway) * 2.6;
        const drawPineTier = (cxT, cyT, outerR, innerR, points, rot, color) => {
          ctx.fillStyle = color;
          ctx.beginPath();
          for (let i = 0; i < points * 2; i++) {
            const a = rot + (i / (points * 2)) * Math.PI * 2;
            const r = i % 2 === 0 ? outerR : innerR;
            const px = cxT + Math.cos(a) * r;
            const py = cyT + Math.sin(a) * r;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
        };
        drawPineTier(ob.x + sw * 0.3, ob.y, ob.canopy * 0.86, ob.canopy * 0.48, 8, ob.sway, pal.treeDark);
        drawPineTier(ob.x + sw * 0.7 - 1.5, ob.y - 3, ob.canopy * 0.64, ob.canopy * 0.36, 7, ob.sway + 0.4, pal.treeMid);
        drawPineTier(ob.x + sw - 3, ob.y - 6, ob.canopy * 0.38, ob.canopy * 0.2, 6, ob.sway + 0.9, pal.treeLight);
        ctx.fillStyle = "rgba(180, 255, 220, 0.16)";
        ctx.beginPath();
        ctx.arc(ob.x + sw - 4, ob.y - 7, ob.canopy * 0.14, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const sw = Math.sin(now * 1.4 + ob.sway) * 2.5;
        ctx.fillStyle = pal.treeDark;
        ctx.beginPath();
        ctx.arc(ob.x + sw * 0.4, ob.y, ob.canopy * 0.72, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = pal.treeMid;
        ctx.beginPath();
        ctx.arc(ob.x + sw * 0.8 - 3, ob.y - 4, ob.canopy * 0.56, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = pal.treeLight;
        ctx.beginPath();
        ctx.arc(ob.x + sw - 5, ob.y - 7, ob.canopy * 0.32, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Patrolling EM static anomalies
    for (const an of world.anomalies) {
      const pulse = Math.sin(an.phase) * 5;
      const g = ctx.createRadialGradient(an.x, an.y, 4, an.x, an.y, an.r + 18 + pulse);
      g.addColorStop(0, "rgba(255, 92, 114, 0.55)");
      g.addColorStop(0.55, "rgba(180, 56, 120, 0.25)");
      g.addColorStop(1, "rgba(255, 92, 114, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(an.x, an.y, an.r + 18 + pulse, 0, Math.PI * 2);
      ctx.fill();

      // Crackling electric ring
      ctx.strokeStyle = "rgba(255, 130, 148, 0.8)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        const jitter = (Math.sin(an.phase * 3 + i * 2.1) * 5) + rand(-2, 2);
        const rr = an.r * 0.78 + jitter;
        const x = an.x + Math.cos(a) * rr;
        const y = an.y + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    }

    // Moving Patrol Drones & Sweeping Scanner Cones
    for (const dr of world.drones) {
      if (Math.abs(dr.x - cam.x) > state.viewW * 0.72 || Math.abs(dr.y - cam.y) > state.viewH * 0.72) continue;
      ctx.save();

      // Searchlight cone
      const coneGrad = ctx.createRadialGradient(dr.x, dr.y, 10, dr.x, dr.y, dr.coneR);
      if (dr.alert) {
        coneGrad.addColorStop(0, "rgba(255, 72, 96, 0.42)");
        coneGrad.addColorStop(1, "rgba(255, 72, 96, 0)");
      } else {
        coneGrad.addColorStop(0, "rgba(247, 185, 85, 0.28)");
        coneGrad.addColorStop(1, "rgba(247, 185, 85, 0)");
      }
      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(dr.x, dr.y);
      ctx.arc(dr.x, dr.y, dr.coneR, dr.heading - 0.46, dr.heading + 0.46);
      ctx.closePath();
      ctx.fill();

      // Ground hover shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.34)";
      ctx.beginPath();
      ctx.ellipse(dr.x, dr.y + 18, 16, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Quadcopter chassis & spinning rotors
      const bob = Math.sin(now * 6 + dr.rotor * 0.1) * 2.5;
      ctx.translate(dr.x, dr.y + bob);
      ctx.rotate(dr.heading);

      ctx.strokeStyle = "#5f7087";
      ctx.lineWidth = 3;
      const arms = [[-13, -13], [13, -13], [-13, 13], [13, 13]];
      for (const [ax, ay] of arms) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(ax, ay);
        ctx.stroke();

        // Rotor guard & spinning blur
        ctx.strokeStyle = "rgba(180, 215, 255, 0.45)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(ax, ay, 7.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = dr.alert ? "rgba(255, 92, 114, 0.85)" : "rgba(120, 215, 255, 0.7)";
        ctx.beginPath();
        ctx.arc(ax, ay, 6.2, dr.rotor, dr.rotor + 2.2);
        ctx.stroke();
        ctx.strokeStyle = "#5f7087";
        ctx.lineWidth = 3;
      }

      ctx.fillStyle = "#1c2430";
      ctx.strokeStyle = dr.alert ? "#ff5c72" : "#f7b955";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-8, -7, 16, 14, 4);
      ctx.fill();
      ctx.stroke();

      // Eye LED
      ctx.fillStyle = dr.alert ? "#ff5c72" : "#59d5ff";
      ctx.beginPath();
      ctx.arc(5, 0, 2.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    // Fireflies
    for (const f of world.fireflies) {
      if (Math.abs(f.x - cam.x) > state.viewW * 0.6 || Math.abs(f.y - cam.y) > state.viewH * 0.6) continue;
      const alpha = 0.25 + (Math.sin(f.phase * 1.8) + 1) * 0.35;
      ctx.fillStyle = pal.firefly;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Particles
    for (const pt of world.particles) {
      const a = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r * a + 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.restore(); // end world transform

    // Atmospheric vignette framing around viewport
    const pxScreen = player.x + ox;
    const pyScreen = player.y + oy;
    const vig = ctx.createRadialGradient(
      pxScreen,
      pyScreen,
      Math.min(state.viewW, state.viewH) * 0.22,
      pxScreen,
      pyScreen,
      Math.max(state.viewW, state.viewH) * 0.72
    );
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, pal.ambient);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, state.viewW, state.viewH);

    // Corner Minimap Radar
    drawMinimap();

    ctx.restore();
  }

  function drawMinimap() {
    const size = 128;
    const pad = 16;
    const x = state.viewW - size - pad;
    const y = state.viewH - size - pad;
    const sx = size / world.cfg.worldW;
    const sy = size / world.cfg.worldH;

    ctx.save();
    ctx.fillStyle = "rgba(7, 18, 22, 0.82)";
    ctx.strokeStyle = "rgba(77, 240, 184, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, size, size, 10);
    ctx.fill();
    ctx.stroke();
    ctx.clip();

    // Explored terrain cells
    ctx.fillStyle = "rgba(77, 240, 184, 0.1)";
    for (const key of world.explored) {
      const [gx, gy] = key.split(",").map(Number);
      ctx.fillRect(x + gx * world.gridSize * sx, y + gy * world.gridSize * sy, world.gridSize * sx + 1, world.gridSize * sy + 1);
    }

    // Forest trails on minimap
    ctx.strokeStyle = "rgba(210, 178, 128, 0.36)";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    for (const p of world.paths) {
      if (p.hidden || p.pts.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(x + p.pts[0].x * sx, y + p.pts[0].y * sy);
      for (let i = 1; i < p.pts.length; i++) {
        ctx.lineTo(x + p.pts[i].x * sx, y + p.pts[i].y * sy);
      }
      ctx.stroke();
    }

    // Research station buildings & electric fences on minimap
    if (world.buildings.length > 0) {
      ctx.fillStyle = "rgba(130, 180, 235, 0.55)";
      for (const bld of world.buildings) {
        ctx.fillRect(x + bld.x * sx, y + bld.y * sy, Math.max(3, bld.w * sx), Math.max(3, bld.h * sy));
      }
    }
    ctx.strokeStyle = "rgba(89, 213, 255, 0.65)";
    ctx.lineWidth = 1.5;
    for (const br of world.barriers) {
      if (br.kind !== "electric") continue;
      ctx.beginPath();
      ctx.moveTo(x + br.x1 * sx, y + br.y1 * sy);
      ctx.lineTo(x + br.x2 * sx, y + br.y2 * sy);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(255, 92, 114, 0.45)";
    for (const hz of world.hazards) {
      ctx.beginPath();
      ctx.arc(x + hz.x * sx, y + hz.y * sy, Math.max(2, hz.r * sx), 0, Math.PI * 2);
      ctx.fill();
    }

    // Tower
    ctx.fillStyle = world.tower.active ? "#4df0b8" : "#59d5ff";
    ctx.beginPath();
    ctx.arc(x + world.tower.x * sx, y + world.tower.y * sy, world.tower.active ? 4.5 : 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Discovered / decoded / pinged beacons
    for (const b of world.beacons) {
      if (!b.decoded && !b.discovered && b.revealed <= 0) continue;
      ctx.fillStyle = b.decoded ? "#4df0b8" : "#f7b955";
      ctx.beginPath();
      ctx.arc(x + b.x * sx, y + b.y * sy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Revealed anomalies & patrol drones
    for (const an of world.anomalies) {
      if (an.revealed <= 0 && dist(player.x, player.y, an.x, an.y) > 360) continue;
      ctx.fillStyle = "rgba(255, 92, 114, 0.85)";
      ctx.beginPath();
      ctx.arc(x + an.x * sx, y + an.y * sy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const dr of world.drones) {
      if (!dr.alert && dist(player.x, player.y, dr.x, dr.y) > 480) continue;
      ctx.fillStyle = dr.alert ? "#ff3b5c" : "#f7b955";
      ctx.beginPath();
      ctx.arc(x + dr.x * sx, y + dr.y * sy, dr.alert ? 3.2 : 2.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Nearby collectible battery items on minimap
    for (const c of world.cells) {
      if (c.taken || dist(player.x, player.y, c.x, c.y) > 480) continue;
      ctx.fillStyle = c.isHeavy ? "#f7b955" : "#4df0b8";
      ctx.fillRect(x + c.x * sx - 1.5, y + c.y * sy - 1.5, 3, 3);
    }

    // Player dot
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(x + player.x * sx, y + player.y * sy, 3, 0, Math.PI * 2);
    ctx.fill();

    // Radar sweep line
    const sweep = (performance.now() * 0.002) % (Math.PI * 2);
    ctx.strokeStyle = "rgba(77, 240, 184, 0.25)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + size / 2, y + size / 2);
    ctx.lineTo(x + size / 2 + Math.cos(sweep) * size, y + size / 2 + Math.sin(sweep) * size);
    ctx.stroke();

    ctx.restore();
  }

  // ------------------------------------------------------------
  // Main Loop
  // ------------------------------------------------------------
  function loop(ts) {
    if (!state.lastFrame) state.lastFrame = ts;
    const dt = Math.min(0.05, (ts - state.lastFrame) / 1000);
    state.lastFrame = ts;

    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();
  