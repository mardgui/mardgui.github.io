/* ROB313 Explainable AI — Offline Deck Engine & 6 Purposeful Pedagogical Modules */
(function () {
  "use strict";

  const slides = Array.from(document.querySelectorAll(".slide"));
  const total = slides.length;
  const stage = document.getElementById("deck-stage");
  const progressBar = document.getElementById("progress-bar");
  const notesDrawer = document.getElementById("notes-drawer");
  const notesBody = document.getElementById("notes-body");
  const overviewOverlay = document.getElementById("overview-overlay");
  const overviewGrid = document.getElementById("overview-grid");
  const jumpDialog = document.getElementById("jump-dialog");
  const jumpInput = document.getElementById("jump-input");
  const helpOverlay = document.getElementById("help-overlay");

  let currentIdx = 0;

  function updateScale() {
    if (!stage) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const scale = Math.min(vw / 1280, vh / 720);
    stage.style.setProperty("--scale", String(scale));
  }

  function updateFooters() {
    slides.forEach((slide, idx) => {
      const numEl = slide.querySelector(".slide-num");
      if (numEl) numEl.textContent = `${idx + 1} / ${total}`;
    });
  }

  function syncNotes() {
    if (!notesBody) return;
    const active = slides[currentIdx];
    const aside = active ? active.querySelector("aside.notes") : null;
    notesBody.textContent = aside ? aside.textContent.trim() : "No speaker notes for this slide.";
  }

  function buildOverview() {
    if (!overviewGrid) return;
    overviewGrid.innerHTML = "";
    slides.forEach((slide, idx) => {
      const card = document.createElement("div");
      card.className = "ov-card" + (idx === currentIdx ? " current" : "");
      const act = slide.dataset.act || "";
      const h = slide.querySelector("h2, h1");
      let title = `Slide ${idx + 1}`;
      if (h) {
        const clone = h.cloneNode(true);
        clone.querySelectorAll(".katex-mathml").forEach((el) => el.remove());
        title = clone.textContent.trim();
      }
      card.innerHTML = `<div class="ov-num">${idx + 1}. ${act}</div><div class="ov-title">${title}</div>`;
      card.addEventListener("click", () => {
        overviewOverlay.classList.remove("open");
        goTo(idx);
      });
      overviewGrid.appendChild(card);
    });
  }

  function goTo(idx) {
    const clamped = Math.max(0, Math.min(total - 1, idx));
    slides.forEach((s, i) => s.classList.toggle("active", i === clamped));
    currentIdx = clamped;
    if (progressBar) {
      progressBar.style.width = `${((clamped + 1) / total) * 100}%`;
    }
    if (window.location.hash !== `#${clamped + 1}`) {
      history.replaceState(null, "", `#${clamped + 1}`);
    }
    syncNotes();
    if (overviewOverlay && overviewOverlay.classList.contains("open")) {
      buildOverview();
    }
  }

  function stepNext() {
    const active = slides[currentIdx];
    if (!active) return;
    const hiddenReveal = active.querySelector(".reveal:not(.shown)");
    if (hiddenReveal) {
      hiddenReveal.classList.add("shown");
      return;
    }
    if (currentIdx < total - 1) goTo(currentIdx + 1);
  }

  function stepPrev() {
    if (currentIdx > 0) goTo(currentIdx - 1);
  }

  function openJump() {
    if (!jumpDialog || !jumpInput) return;
    jumpDialog.classList.add("open");
    jumpInput.value = String(currentIdx + 1);
    jumpInput.focus();
    jumpInput.select();
  }

  function closeDialogs() {
    if (overviewOverlay) overviewOverlay.classList.remove("open");
    if (jumpDialog) jumpDialog.classList.remove("open");
    if (helpOverlay) helpOverlay.classList.remove("open");
  }

  document.addEventListener("keydown", (e) => {
    if (jumpDialog && jumpDialog.classList.contains("open")) {
      if (e.key === "Enter") {
        const val = parseInt(jumpInput.value, 10);
        closeDialogs();
        if (!Number.isNaN(val)) goTo(val - 1);
      } else if (e.key === "Escape") {
        closeDialogs();
      }
      return;
    }
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;

    switch (e.key) {
      case "ArrowRight":
      case " ":
      case "PageDown":
        e.preventDefault();
        stepNext();
        break;
      case "ArrowLeft":
      case "PageUp":
        e.preventDefault();
        stepPrev();
        break;
      case "Home":
        e.preventDefault();
        goTo(0);
        break;
      case "End":
        e.preventDefault();
        goTo(total - 1);
        break;
      case "s":
      case "S":
        e.preventDefault();
        if (notesDrawer) notesDrawer.classList.toggle("open");
        syncNotes();
        break;
      case "o":
      case "O":
        e.preventDefault();
        if (overviewOverlay) {
          overviewOverlay.classList.toggle("open");
          if (overviewOverlay.classList.contains("open")) buildOverview();
        }
        break;
      case "g":
      case "G":
        e.preventDefault();
        openJump();
        break;
      case "f":
      case "F":
        e.preventDefault();
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen?.().catch(() => {});
        } else {
          document.exitFullscreen?.().catch(() => {});
        }
        break;
      case "?":
      case "h":
      case "H":
        e.preventDefault();
        if (helpOverlay) helpOverlay.classList.toggle("open");
        break;
      case "Escape":
        closeDialogs();
        break;
      case "1":
      case "2":
      case "3":
      case "4": {
        const active = slides[currentIdx];
        if (!active) break;
        const btns = active.querySelectorAll(".preset-btn");
        const b = btns[parseInt(e.key, 10) - 1];
        if (b) {
          e.preventDefault();
          b.click();
        }
        break;
      }
    }
  });

  if (jumpInput) {
    document.getElementById("jump-go")?.addEventListener("click", () => {
      const val = parseInt(jumpInput.value, 10);
      closeDialogs();
      if (!Number.isNaN(val)) goTo(val - 1);
    });
  }

  // -------------------------------------------------------------------------
  // Interactive Module 0: Hendricks Caption vs. Attention Bias Reveal
  // -------------------------------------------------------------------------
  function initHendricksToggle() {
    const btns = Array.from(document.querySelectorAll("[data-hendricks-mode]"));
    const imgLeft = document.getElementById("hendricks-img-left");
    const imgRight = document.getElementById("hendricks-img-right");
    const capLeft = document.getElementById("hendricks-cap-left");
    const capRight = document.getElementById("hendricks-cap-right");
    const note = document.getElementById("hendricks-readout");
    if (!btns.length) return;

    function select(mode) {
      btns.forEach((b) => b.classList.toggle("active", b.dataset.hendricksMode === mode));
      const reveal = mode === "attention";
      if (imgLeft) {
        imgLeft.src = reveal ? "../assets/fig_hendricks_laptop.png" : "../assets/fig_hendricks_laptop_clean.png";
      }
      if (imgRight) {
        imgRight.src = reveal ? "../assets/fig_hendricks_tennis.png" : "../assets/fig_hendricks_tennis_clean.png";
      }
      if (capLeft) {
        capLeft.innerHTML = reveal
          ? '&ldquo;A <strong style="color:#d55e00;">man</strong> sitting at a desk with a laptop computer&rdquo;'
          : '&ldquo;A man sitting at a desk with a laptop computer&rdquo;';
      }
      if (capRight) {
        capRight.innerHTML = reveal
          ? '&ldquo;A <strong style="color:#d55e00;">man</strong> holding a tennis racquet on a tennis court&rdquo;'
          : '&ldquo;A man holding a tennis racquet on a tennis court&rdquo;';
      }
      if (note) {
        note.textContent = reveal
          ? 'Left: wrong ("man" driven by laptop). Right: right for the wrong reasons ("man" driven by tennis racquet instead of the person) (Hendricks et al., 2018).'
          : 'Left looks wrong; right looks fine at first glance. Toggle Step 2 to bold "man" and reveal why the model produced both.';
      }
    }

    btns.forEach((b) => b.addEventListener("click", () => select(b.dataset.hendricksMode)));
    select("captions");
  }

  // -------------------------------------------------------------------------
  // Interactive Module 1: Grad-CAM 4-Step Stepper
  // -------------------------------------------------------------------------
  function initGradCamStepper() {
    const btns = Array.from(document.querySelectorAll("[data-gradcam-step]"));
    const img = document.getElementById("gradcam-live-img");
    const cap = document.getElementById("gradcam-live-cap");
    const steps = Array.from(document.querySelectorAll("[data-gradcam-info]"));
    if (!btns.length || !img) return;

    const meta = {
      "1": {
        src: "../assets/gradcam_step1_orig.png",
        cap: "Step 1: Feed input image x through the CNN backbone to obtain spatial feature maps A^k.",
      },
      "2": {
        src: "../assets/gradcam_step2_fmaps.png",
        cap: "Step 2: Average class-t gradients spatially inside each map to obtain weights alpha_k^t.",
      },
      "3": {
        src: "../assets/gradcam_step3_signed.png",
        cap: "Step 3: Raw weighted sum sum_k alpha_k^t A^k mixes opposing (blue < 0) and supporting (red > 0) evidence.",
      },
      "4": {
        src: "../assets/gradcam_step4_relu.png",
        cap: "Step 4: Apply ReLU to keep only positive evidence for class t and upsample onto image x.",
      },
    };

    function select(step) {
      btns.forEach((b) => b.classList.toggle("active", b.dataset.gradcamStep === step));
      steps.forEach((s) => s.classList.toggle("active", s.dataset.gradcamInfo === step));
      if (meta[step]) {
        img.src = meta[step].src;
        if (cap) cap.textContent = meta[step].cap;
      }
    }

    btns.forEach((b) => b.addEventListener("click", () => select(b.dataset.gradcamStep)));
    select("4");
  }

  // -------------------------------------------------------------------------
  // Interactive Module 2: LIME Local Surrogate Explorer (WLS in 2D)
  // -------------------------------------------------------------------------
  function initLimeExplorer() {
    const btns = Array.from(document.querySelectorAll("[data-lime-sigma]"));
    const svg = document.getElementById("lime-svg");
    const readout = document.getElementById("lime-readout");
    if (!btns.length || !svg) return;

    const W = 480;
    const H = 310;
    const x0 = { u: 0.24, v: 0.57 };

    function boundaryV(u) {
      return 0.50 + 0.24 * Math.sin(4.6 * u - 0.65);
    }

    // Deterministic sample cloud in [0.05, 0.95]^2
    const samples = [];
    for (let i = 0; i < 80; i++) {
      const a = ((i * 73 + 19) % 97) / 97;
      const b = ((i * 41 + 53) % 89) / 89;
      const u = 0.05 + 0.90 * a;
      const v = 0.05 + 0.90 * b;
      const y = v > boundaryV(u) ? 1 : -1;
      samples.push({ u, v, y });
    }

    function sx(u) { return 30 + u * (W - 60); }
    function sy(v) { return H - 25 - v * (H - 50); }

    function fitWLS(sigma) {
      // Solve weighted ridge regression for y ~ w0 + w1*u + w2*v
      let s00 = 1e-4, s01 = 0, s02 = 0, s11 = 1e-4, s12 = 0, s22 = 1e-4;
      let t0 = 0, t1 = 0, t2 = 0;
      const weightedPts = samples.map((p) => {
        const d2 = (p.u - x0.u) ** 2 + (p.v - x0.v) ** 2;
        const w = Math.exp(-d2 / (sigma * sigma));
        s00 += w; s01 += w * p.u; s02 += w * p.v;
        s11 += w * p.u * p.u; s12 += w * p.u * p.v; s22 += w * p.v * p.v;
        t0 += w * p.y; t1 += w * p.u * p.y; t2 += w * p.v * p.y;
        return { ...p, w };
      });
      // 3x3 Gaussian elimination
      const A = [
        [s00, s01, s02, t0],
        [s01, s11, s12, t1],
        [s02, s12, s22, t2],
      ];
      for (let i = 0; i < 3; i++) {
        for (let r = i + 1; r < 3; r++) {
          const f = A[r][i] / A[i][i];
          for (let c = i; c < 4; c++) A[r][c] -= f * A[i][c];
        }
      }
      const w2 = A[2][3] / A[2][2];
      const w1 = (A[1][3] - A[1][2] * w2) / A[1][1];
      const w0 = (A[0][3] - A[0][1] * w1 - A[0][2] * w2) / A[0][0];
      return { w0, w1, w2, weightedPts };
    }

    function render(sigmaStr) {
      const sigma = parseFloat(sigmaStr);
      btns.forEach((b) => b.classList.toggle("active", b.dataset.limeSigma === sigmaStr));
      const { w0, w1, w2, weightedPts } = fitWLS(sigma);

      // Build background polygon above boundary (class +1)
      let posPts = `${sx(0)},${sy(1)} `;
      for (let k = 0; k <= 40; k++) {
        const u = k / 40;
        posPts += `${sx(u).toFixed(1)},${sy(boundaryV(u)).toFixed(1)} `;
      }
      posPts += `${sx(1)},${sy(1)}`;

      let curvePath = "";
      for (let k = 0; k <= 40; k++) {
        const u = k / 40;
        curvePath += (k === 0 ? "M" : "L") + `${sx(u).toFixed(1)},${sy(boundaryV(u)).toFixed(1)} `;
      }

      // Linear surrogate boundary w0 + w1*u + w2*v = 0 => v = -(w0 + w1*u)/w2
      const vAt0 = -(w0 + w1 * 0.02) / (Math.abs(w2) < 1e-4 ? 1e-4 : w2);
      const vAt1 = -(w0 + w1 * 0.98) / (Math.abs(w2) < 1e-4 ? 1e-4 : w2);

      const dotsHtml = weightedPts
        .map((p) => {
          const r = 3.0 + 5.5 * p.w;
          const op = (0.22 + 0.78 * p.w).toFixed(2);
          const fill = p.y > 0 ? "#0072b2" : "#d55e00";
          return `<circle cx="${sx(p.u).toFixed(1)}" cy="${sy(p.v).toFixed(1)}" r="${r.toFixed(1)}" fill="${fill}" fill-opacity="${op}" stroke="#fff" stroke-width="0.8"/>`;
        })
        .join("");

      const rVis = Math.min(180, sigma * (W - 60) * 0.55);
      const radLblX = Math.min(sx(0.68), sx(x0.u) + 0.72 * rVis + 6);
      const radLblY = Math.max(sy(0.87), sy(x0.v) - 0.72 * rVis - 5);
      const radLblTxt = rVis >= 175 ? `wide radius σ=${sigma}` : `radius σ=${sigma}`;
      svg.innerHTML = `
        <defs>
          <clipPath id="lime-box"><rect x="${sx(0)}" y="${sy(1)}" width="${sx(1) - sx(0)}" height="${sy(0) - sy(1)}" rx="4"/></clipPath>
        </defs>
        <g clip-path="url(#lime-box)">
          <rect x="${sx(0)}" y="${sy(1)}" width="${sx(1) - sx(0)}" height="${sy(0) - sy(1)}" fill="#fff1eb"/>
          <polygon points="${posPts}" fill="#e6f2fa"/>
          <path d="${curvePath}" fill="none" stroke="#64748b" stroke-width="2" stroke-dasharray="5,4"/>
          <circle cx="${sx(x0.u)}" cy="${sy(x0.v)}" r="${rVis.toFixed(1)}" fill="none" stroke="#0b3d91" stroke-width="1.6" stroke-dasharray="4,3" opacity="0.68"/>
          ${dotsHtml}
          <line x1="${sx(0.02)}" y1="${sy(vAt0).toFixed(1)}" x2="${sx(0.98)}" y2="${sy(vAt1).toFixed(1)}" stroke="#0f172a" stroke-width="3.2"/>
        </g>
        <rect x="${sx(0)}" y="${sy(1)}" width="${sx(1) - sx(0)}" height="${sy(0) - sy(1)}" fill="none" stroke="#cbd5e1" stroke-width="1.2" rx="4"/>
        <circle cx="${sx(x0.u)}" cy="${sy(x0.v)}" r="8" fill="#e69f00" stroke="#0f172a" stroke-width="2"/>
        <text x="${radLblX.toFixed(1)}" y="${radLblY.toFixed(1)}" font-size="12.5" font-weight="700" fill="#0b3d91">${radLblTxt}</text>
        <text x="${sx(x0.u) + 12}" y="${sy(x0.v) + 18}" font-size="14" font-weight="700" fill="#0f172a">x (explained)</text>
        <text x="${sx(0.03)}" y="${sy(0.92)}" font-size="13" font-weight="700" fill="#0072b2">f(z) = +1</text>
        <text x="${sx(0.03)}" y="${sy(0.06)}" font-size="13" font-weight="700" fill="#d55e00">f(z) = -1</text>
      `;

      if (readout) {
        const slope = (-w1 / (Math.abs(w2) < 1e-4 ? 1e-4 : w2)).toFixed(2);
        const msg =
          sigma < 0.3
            ? `Narrow kernel (σ = ${sigma}): tightly tracks local upward slope around x (slope ≈ ${slope}).`
            : sigma < 0.8
              ? `Balanced kernel (σ = ${sigma}): smooths local neighborhood slope (≈ ${slope}).`
              : `Wide kernel (σ = ${sigma}): ignores local bend and fits global average (slope ≈ ${slope}).`;
        readout.textContent = msg;
      }
    }

    btns.forEach((b) => b.addEventListener("click", () => render(b.dataset.limeSigma)));
    render("0.16");
  }

  // -------------------------------------------------------------------------
  // Interactive Module 3: Adebayo Cascading Randomization Toggle
  // -------------------------------------------------------------------------
  function initAdebayoToggle() {
    const btns = Array.from(document.querySelectorAll("[data-adebayo-stage]"));
    const img = document.getElementById("adebayo-live-img");
    const camVal = document.getElementById("adebayo-cam-rho");
    const gbVal = document.getElementById("adebayo-gb-rho");
    const noteEl = document.getElementById("adebayo-stage-note");
    if (!btns.length || !img) return;

    const stages = {
      "0": {
        src: "../assets/adebayo_0_trained.png",
        cam: "1.00",
        gb: "1.00",
        note: "Trained weights: Grad-CAM and Guided Backprop both highlight the dog.",
      },
      "1": {
        src: "../assets/adebayo_1_fc.png",
        cam: "0.26",
        gb: "0.96",
        note: "Top linear layer randomized: Grad-CAM already shifts off target (ρ = 0.26); Guided Backprop barely moves (0.96).",
      },
      "2": {
        src: "../assets/adebayo_2_layer4.png",
        cam: "0.29",
        gb: "0.90",
        note: "Top conv block + linear layer randomized: Grad-CAM collapses (ρ = 0.29); Guided Backprop still traces edges (0.90).",
      },
      "3": {
        src: "../assets/adebayo_3_layer3.png",
        cam: "0.16",
        gb: "0.79",
        note: "Two conv blocks + linear layer randomized: Grad-CAM collapses (ρ = 0.16, passes); Guided Backprop preserves edges (0.79, fails).",
      },
    };

    function select(id) {
      btns.forEach((b) => b.classList.toggle("active", b.dataset.adebayoStage === id));
      const st = stages[id];
      if (!st) return;
      img.src = st.src;
      if (camVal) camVal.textContent = st.cam;
      if (gbVal) gbVal.textContent = st.gb;
      if (noteEl) noteEl.textContent = st.note;
    }

    btns.forEach((b) => b.addEventListener("click", () => select(b.dataset.adebayoStage)));
    select("3");
  }

  // -------------------------------------------------------------------------
  // Interactive Module 4: 2D Superposition Vector Packing
  // -------------------------------------------------------------------------
  function initSuperpositionExplorer() {
    const btns = Array.from(document.querySelectorAll("[data-sup-preset]"));
    const svg = document.getElementById("sup-svg");
    const readout = document.getElementById("sup-readout");
    if (!btns.length || !svg) return;

    const colors = ["#0072b2", "#e69f00", "#009e73", "#d55e00", "#cc79a7", "#56b4e9"];
    const presets = {
      m2_dense: {
        label: "M = 2 Dense (D = 2)",
        vecs: [[1.0, 0.0], [0.0, 1.0]],
        maxDot: "max cos = 0.000",
        desc: "Exact orthogonal basis: 0 interference, 0 capacity surplus.",
      },
      m5_dense: {
        label: "M = 5 Dense (S = 0.0)",
        vecs: [[0.92, 0.08], [0.06, 0.90], [0.22, 0.18], [-0.20, -0.14], [0.15, -0.20]],
        maxDot: "2 kept, 3 collapsed",
        desc: "Dense features interfere constantly: model stores 2 orthogonal features and drops 3.",
      },
      m5_sparse: {
        label: "M = 5 Sparse (Pentagon)",
        vecs: Array.from({ length: 5 }, (_, k) => [
          Math.cos((2 * Math.PI * k) / 5 - 0.3),
          Math.sin((2 * Math.PI * k) / 5 - 0.3),
        ]),
        maxDot: "max cos = 0.309 (cos 72°)",
        desc: "5 sparse features pack into a symmetric pentagon; ReLU clips negative interference.",
      },
      m6_sparse: {
        label: "M = 6 Sparse (Hexagon)",
        vecs: Array.from({ length: 6 }, (_, k) => [
          Math.cos((2 * Math.PI * k) / 6),
          Math.sin((2 * Math.PI * k) / 6),
        ]),
        maxDot: "max cos = 0.500 (cos 60°)",
        desc: "6 features fit in 2D at 60° spacing, trading higher pairwise positive overlap for capacity.",
      },
    };

    function render(key) {
      btns.forEach((b) => b.classList.toggle("active", b.dataset.supPreset === key));
      const p = presets[key];
      if (!p) return;
      const cx = 180, cy = 135, R = 92;
      let arrows = "";
      p.vecs.forEach(([vx, vy], i) => {
        const x2 = cx + vx * R;
        const y2 = cy - vy * R;
        const norm = Math.hypot(vx, vy);
        const col = colors[i % colors.length];
        arrows += `<line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col}" stroke-width="3.2" marker-end="url(#sup-arr-${i})"/>`;
        if (norm > 0.45) {
          const lx = cx + vx * (R + 18);
          const ly = cy - vy * (R + 18);
          arrows += `<text x="${lx.toFixed(1)}" y="${(ly + 5).toFixed(1)}" text-anchor="middle" font-size="13.5" font-weight="700" fill="${col}">f${i + 1}</text>`;
        }
      });

      const defs = colors
        .map(
          (c, i) =>
            `<marker id="sup-arr-${i}" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto"><polygon points="0 0, 7 3.5, 0 7" fill="${c}"/></marker>`
        )
        .join("");

      svg.innerHTML = `
        <defs>${defs}</defs>
        <line x1="40" y1="${cy}" x2="320" y2="${cy}" stroke="#e2e8f0" stroke-width="1.2"/>
        <line x1="${cx}" y1="15" x2="${cx}" y2="255" stroke="#e2e8f0" stroke-width="1.2"/>
        <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#94a3b8" stroke-width="1.4" stroke-dasharray="4,4"/>
        ${arrows}
        <text x="180" y="278" text-anchor="middle" font-size="13" font-weight="700" fill="#1e293b">${p.label} · ${p.maxDot}</text>
      `;
      if (readout) readout.textContent = p.desc;
    }

    btns.forEach((b) => b.addEventListener("click", () => render(b.dataset.supPreset)));
    render("m5_sparse");
  }

  // -------------------------------------------------------------------------
  // Interactive Module 5: Activation Patching Causal Flow
  // -------------------------------------------------------------------------
  function initPatchingExplorer() {
    const btns = Array.from(document.querySelectorAll("[data-patch-mode]"));
    const barDog = document.getElementById("patch-bar-dog");
    const barCat = document.getElementById("patch-bar-cat");
    const lblDog = document.getElementById("patch-lbl-dog");
    const lblCat = document.getElementById("patch-lbl-cat");
    const wireShape = document.getElementById("wire-shape");
    const wireMlp = document.getElementById("wire-mlp");
    const readout = document.getElementById("patch-readout");
    if (!btns.length || !barDog) return;

    const states = {
      none: {
        dog: 0.12,
        cat: 0.88,
        shapeActive: false,
        mlpActive: false,
        msg: "Corrupted input (black dog on biased model): predicts Cat (0.88) instead of Dog (0.12).",
      },
      mlp: {
        dog: 0.16,
        cat: 0.84,
        shapeActive: false,
        mlpActive: true,
        msg: "Patch Irrelevant MLP from clean White Dog run: output barely changes -> NOT causally sufficient.",
      },
      shape: {
        dog: 0.89,
        cat: 0.11,
        shapeActive: true,
        mlpActive: false,
        msg: "Patch Color Head from clean White Dog run: P(Dog) jumps 0.12 -> 0.89 (causally sufficient: white-fur signal alone flips the biased decision).",
      },
    };

    function select(mode) {
      btns.forEach((b) => b.classList.toggle("active", b.dataset.patchMode === mode));
      const st = states[mode];
      if (!st) return;
      const maxW = 240;
      barDog.setAttribute("width", String(Math.round(st.dog * maxW)));
      barCat.setAttribute("width", String(Math.round(st.cat * maxW)));
      if (lblDog) lblDog.textContent = `P(Dog) = ${st.dog.toFixed(2)}`;
      if (lblCat) lblCat.textContent = `P(Cat) = ${st.cat.toFixed(2)}`;
      if (wireShape) {
        wireShape.setAttribute("stroke", st.shapeActive ? "#009e73" : "#cbd5e1");
        wireShape.setAttribute("stroke-width", st.shapeActive ? "4" : "2");
      }
      if (wireMlp) {
        wireMlp.setAttribute("stroke", st.mlpActive ? "#e69f00" : "#cbd5e1");
        wireMlp.setAttribute("stroke-width", st.mlpActive ? "4" : "2");
      }
      if (readout) readout.textContent = st.msg;
    }

    btns.forEach((b) => b.addEventListener("click", () => select(b.dataset.patchMode)));
    select("shape");
  }

  function renderMath() {
    if (typeof window.renderMathInElement === "function") {
      window.renderMathInElement(document.body, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "$", right: "$", display: false },
        ],
        throwOnError: false,
      });
    }
  }

  function init() {
    updateScale();
    window.addEventListener("resize", updateScale);
    updateFooters();
    renderMath();
    initHendricksToggle();
    initGradCamStepper();
    initLimeExplorer();
    initAdebayoToggle();
    initSuperpositionExplorer();
    initPatchingExplorer();

    const hashMatch = window.location.hash.match(/^#(\d+)$/);
    const startIdx = hashMatch ? parseInt(hashMatch[1], 10) - 1 : 0;
    goTo(startIdx);
  }

  window.DECK = {
    goTo,
    getSlideCount: () => total,
    getCurrentIndex: () => currentIdx,
    stepNext,
    stepPrev,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
