import { SCOUTING_PROFILES } from "../data/rounds.js";
import {
  OPENING_CLOCK_MAX,
  filterProfiles,
  buildCueCard,
  computeGapWindows,
  compareProfiles,
  computeUtilityBreakdown,
  formatClock,
  formatCueForClipboard,
  validateCustomProfile
} from "../engine/analyzer.js";

const UTILITY_COLORS = {
  recon: "#38bdf8",
  smoke: "#94a3b8",
  flash: "#f59e0b",
  entry: "#2f7cf6",
  denial: "#fb7185",
  lurk: "#818cf8",
  other: "#34d399"
};

const state = {
  profiles: structuredClone(SCOUTING_PROFILES),
  map: "ALL",
  side: "ALL",
  economy: "ALL",
  second: 8,
  showVectors: true,
  showGrid: true,
  playing: false,
  speed: 1.0,
  compareProfileId: null,
  rafId: null,
  lastTs: 0
};

const el = (id) => document.getElementById(id);

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function showToast(msg) {
  const node = el("toast");
  node.textContent = msg;
  node.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => node.classList.remove("show"), 2200);
}

function populateMapOptions() {
  const sel = el("f-map");
  const prev = sel.value || state.map;
  const maps = [...new Set(state.profiles.map((p) => p.map))];
  sel.innerHTML = `<option value="ALL">All Maps (${maps.length})</option>` +
    maps.map((m) => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`).join("");
  sel.value = maps.includes(prev) ? prev : "ALL";
  state.map = sel.value;
}

function getActiveProfile() {
  const matches = filterProfiles(state.profiles, {
    map: state.map,
    side: state.side,
    economy: state.economy
  });
  return matches[0] || null;
}

function renderProfileComparison(activeProfile) {
  const select = el("f-compare");
  const candidates = state.profiles.filter((profile) => profile !== activeProfile);
  const comparedProfile = candidates.find((profile) => profile.id === state.compareProfileId) || candidates[0] || null;
  state.compareProfileId = comparedProfile?.id || null;

  select.innerHTML = `<option value="">${candidates.length ? "Select a profile" : "No other profiles loaded"}</option>` +
    candidates.map((profile) => {
      const label = `${profile.map} · ${profile.side} · ${profile.economy}`;
      return `<option value="${escapeHtml(profile.id)}">${escapeHtml(label)}</option>`;
    }).join("");
  select.value = comparedProfile?.id || "";
  select.disabled = candidates.length === 0;

  const strip = el("profile-comparison");
  if (!activeProfile) {
    strip.innerHTML = `<p class="mono muted">Adjust the workbench filters to select an active profile.</p>`;
    return;
  }
  if (!comparedProfile) {
    strip.innerHTML = `<p class="mono muted">Load another profile to compare its opening timings.</p>`;
    return;
  }

  const comparison = compareProfiles(activeProfile, comparedProfile);
  if (!comparison) {
    strip.innerHTML = `<p class="mono muted">Both profiles need timed events to compare.</p>`;
    return;
  }

  const labelFor = (profile) => `${profile.map} · ${profile.side} · ${profile.economy}`;
  const formatDelta = (value) => `${value > 0 ? "+" : ""}${Number(value).toFixed(1)}s`;
  const rows = [
    { label: "First tell", a: formatClock(comparison.profileA.firstTellSec), delta: comparison.deltas.firstTellSec },
    { label: "Active coverage", a: `${comparison.profileA.totalCoveredSec.toFixed(1)}s`, delta: comparison.deltas.totalCoveredSec },
    { label: "Largest gap", a: `${comparison.profileA.largestGapSec.toFixed(1)}s`, delta: comparison.deltas.largestGapSec }
  ].map((row, index) => {
    const valuesB = [
      formatClock(comparison.profileB.firstTellSec),
      `${comparison.profileB.totalCoveredSec.toFixed(1)}s`,
      `${comparison.profileB.largestGapSec.toFixed(1)}s`
    ];
    return `<div class="compare-row">
      <span class="micro compare-metric-label">${row.label}</span>
      <span class="mono compare-metric-value">${row.a}</span>
      <span class="mono compare-delta">${formatDelta(row.delta)}</span>
      <span class="mono compare-metric-value">${valuesB[index]}</span>
    </div>`;
  }).join("");

  strip.innerHTML = `
    <div class="compare-row compare-head">
      <span class="micro">METRIC</span>
      <span class="compare-profile-label">${escapeHtml(labelFor(activeProfile))}</span>
      <span class="mono compare-delta">Δ B − A</span>
      <span class="compare-profile-label">${escapeHtml(labelFor(comparedProfile))}</span>
    </div>
    ${rows}`;
}

function renderBlueprintSvg(profile, card) {
  const svg = el("blueprint-svg");
  if (!profile || !profile.blueprint) {
    svg.innerHTML = `
      <rect width="600" height="380" fill="#0a0c10" />
      <text x="300" y="190" fill="#64748b" text-anchor="middle" font-family="monospace" font-size="13">
        No matching profile — widen Map, Side, or Economy filter.
      </text>`;
    return;
  }

  const bp = profile.blueprint;
  const parts = [];

  parts.push(`<defs>
    <pattern id="cad-grid" width="24" height="24" patternUnits="userSpaceOnUse">
      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(255,255,255,0.045)" stroke-width="0.7" />
    </pattern>
  </defs>`);

  parts.push(`<rect width="600" height="380" fill="#0a0c10" />`);
  if (state.showGrid) {
    parts.push(`<rect width="600" height="380" fill="url(#cad-grid)" />`);
    parts.push(`<g font-family="JetBrains Mono, monospace" font-size="9" fill="#4b5563">
      <text x="16" y="20">00m</text><text x="160" y="20">15m</text>
      <text x="300" y="20">30m</text><text x="440" y="20">45m</text>
      <text x="556" y="20">60m</text>
      <text x="16" y="366">SECTOR // ${escapeHtml(profile.map.toUpperCase())}</text>
      <text x="584" y="366" text-anchor="end">t = ${formatClock(state.second)}</text>
    </g>`);
  }

  // Connector lanes
  for (const d of bp.lanes || []) {
    parts.push(`<path d="${d}" fill="none" stroke="rgba(148,163,184,0.22)" stroke-width="2" stroke-dasharray="4 4" />`);
  }

  // Architectural zone polygons
  for (const z of bp.zones || []) {
    const fill =
      z.type === "site"
        ? "rgba(47,124,246,0.075)"
        : z.type === "choke"
        ? "rgba(245,158,11,0.045)"
        : z.type === "high"
        ? "rgba(255,255,255,0.04)"
        : "rgba(255,255,255,0.02)";
    const stroke =
      z.type === "site"
        ? "rgba(47,124,246,0.42)"
        : z.type === "choke"
        ? "rgba(245,158,11,0.3)"
        : "rgba(255,255,255,0.16)";
    parts.push(`
      <g>
        <rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="1.2" />
        <text x="${z.x + 8}" y="${z.y + 15}" font-family="JetBrains Mono, monospace" font-size="9.5" letter-spacing="0.06em" fill="rgba(226,232,240,0.62)">${escapeHtml(z.label)}</text>
      </g>
    `);
  }

  // Utility throw vectors and live blooms synced to state.second
  const sorted = [...profile.events].sort((a, b) => a.second - b.second);
  for (const ev of sorted) {
    const color = UTILITY_COLORS[ev.utilityType] || UTILITY_COLORS.other;
    const isActive = card.activeEvent && card.activeEvent.second === ev.second;
    const isLive = state.second >= ev.second && state.second <= ev.second + (ev.windowSec || 4);
    const hasStarted = state.second >= ev.second;
    const tx = ev.targetPos?.x ?? ev.pos?.x ?? 300;
    const ty = ev.targetPos?.y ?? ev.pos?.y ?? 190;
    const sx = ev.pos?.x ?? tx;
    const sy = ev.pos?.y ?? ty;
    const rad = ev.radius || 28;

    if (state.showVectors) {
      parts.push(`<line x1="${sx}" y1="${sy}" x2="${tx}" y2="${ty}" stroke="${color}" stroke-opacity="${hasStarted ? 0.72 : 0.25}" stroke-width="${isActive ? 2 : 1.2}" stroke-dasharray="${isLive ? "none" : "4 4"}" />`);
      parts.push(`<circle cx="${sx}" cy="${sy}" r="3.5" fill="#0a0c10" stroke="${color}" stroke-width="1.4" opacity="${hasStarted ? 0.9 : 0.4}" />`);
    }

    const bloomOpacity = isLive ? 0.22 : hasStarted ? 0.08 : 0.03;
    const strokeOpacity = isActive ? 0.95 : isLive ? 0.75 : 0.35;

    parts.push(`
      <g class="pin-group" data-sec="${ev.second}" style="cursor:pointer;">
        <circle cx="${tx}" cy="${ty}" r="${isLive ? rad : rad * 0.72}" fill="${color}" fill-opacity="${bloomOpacity}" stroke="${color}" stroke-opacity="${strokeOpacity}" stroke-width="${isActive ? 1.8 : 1}" />
        ${isActive ? `<circle cx="${tx}" cy="${ty}" r="${rad + 8}" fill="none" stroke="${color}" stroke-opacity="0.38" stroke-dasharray="3 4" stroke-width="1" />` : ""}
        <circle cx="${tx}" cy="${ty}" r="11" fill="#0d1016" stroke="${color}" stroke-width="1.6" />
        <text x="${tx}" y="${ty + 3.5}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="600" fill="#f8fafc">${Math.floor(ev.second)}s</text>
      </g>
    `);
  }

  svg.innerHTML = parts.join("");

  svg.querySelectorAll(".pin-group").forEach((node) => {
    node.addEventListener("click", () => {
      state.second = Number(node.getAttribute("data-sec"));
      el("f-sec").value = String(state.second);
      render();
    });
  });
}

function renderBento(profile, card) {
  // 1. Utility Coverage & Gaps
  const overlapEl = el("bento-overlap");
  if (!profile) {
    overlapEl.innerHTML = `<span class="mono muted">Select a valid profile to view coverage.</span>`;
  } else {
    const { gaps, totalCoveredSec } = computeGapWindows(profile);
    const evBars = profile.events.map((ev) => {
      const left = (ev.second / OPENING_CLOCK_MAX) * 100;
      const width = Math.min(100 - left, ((ev.windowSec || 4) / OPENING_CLOCK_MAX) * 100);
      const color = UTILITY_COLORS[ev.utilityType] || UTILITY_COLORS.other;
      return `
        <div class="bar-row">
          <div class="bar-meta"><span>${escapeHtml(ev.agentRole)}</span><span>${formatClock(ev.second)}–${formatClock(ev.second + (ev.windowSec || 0))}</span></div>
          <div class="bar-track"><div class="bar-seg" style="left:${left}%;width:${width}%;background:${color};opacity:0.85;"></div></div>
        </div>`;
    }).join("");
    const gapBadges = gaps.map((g) => `<span class="pill">${escapeHtml(g.label)}: ${formatClock(g.start)}–${formatClock(g.end)} (${g.duration}s)</span>`).join("");
    overlapEl.innerHTML = `${evBars}<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">${gapBadges}<span class="pill" style="border-color:rgba(47,124,246,0.45);color:#93c5fd;">Active ${totalCoveredSec}s / 25s</span></div>`;
  }

  // 2. Economy comparison
  const econEl = el("bento-economy");
  const buckets = ["Pistol", "Anti-Eco", "Full Buy"];
  econEl.innerHTML = buckets.map((b) => {
    const subset = state.profiles.filter((p) => p.economy.toLowerCase().includes(b.toLowerCase()));
    const avgFirst = subset.length
      ? subset.reduce((s, p) => s + Math.min(...p.events.map((e) => e.second)), 0) / subset.length
      : 0;
    const pct = Math.round((avgFirst / OPENING_CLOCK_MAX) * 100);
    const barColor = b === "Pistol" ? "#fb7185" : b === "Anti-Eco" ? "#f59e0b" : "#2f7cf6";
    return `
      <div class="bar-row">
        <div class="bar-meta"><span>${b} (${subset.length} profile${subset.length === 1 ? "" : "s"})</span><span>avg 1st tell: ${formatClock(avgFirst)}</span></div>
        <div class="bar-track"><div class="bar-seg" style="left:0;width:${pct}%;background:${barColor};"></div></div>
      </div>`;
  }).join("");

  // 3. Sequence spec
  const cadEl = el("bento-cadence");
  if (!profile) {
    cadEl.innerHTML = `<span class="mono muted">No active profile.</span>`;
  } else {
    cadEl.innerHTML = [...profile.events]
      .sort((a, b) => a.second - b.second)
      .map((ev) => {
        const color = UTILITY_COLORS[ev.utilityType] || UTILITY_COLORS.other;
        return `<div class="seq-row">
          <span class="mono" style="color:${color};font-weight:600;">${formatClock(ev.second)}</span>
          <span>${escapeHtml(ev.utility)} · <span class="muted">${escapeHtml(ev.zone)}</span></span>
          <span class="mono muted">${ev.windowSec || 0}s</span>
        </div>`;
      }).join("");
  }

  // 4. Mini Cue Preview
  el("bento-mini-cue").innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <span class="mono" style="font-size:11px;color:#93c5fd;">${escapeHtml(card.title)}</span>
      <span class="mono" style="font-size:11px;color:#34d399;">${card.confidencePct}% · n=${card.sampleSize}</span>
    </div>
    <div><span class="micro">TELL</span>${escapeHtml(card.tell)}</div>
    <div><span class="micro">CALL</span>${escapeHtml(card.counterCall)}</div>
  `;
}

function renderRadar(profile, card) {
  const svg = el("radar-svg");
  const cx = 240;
  const cy = 240;
  const outerR = 178;
  const trackR = 148;

  const angleFor = (sec) => ((sec / OPENING_CLOCK_MAX) * 360 - 90) * (Math.PI / 180);
  const polar = (r, sec) => {
    const a = angleFor(sec);
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  };
  const arcPath = (r, startSec, endSec) => {
    const s = polar(r, startSec);
    const e = polar(r, endSec);
    const large = endSec - startSec > OPENING_CLOCK_MAX / 2 ? 1 : 0;
    return `M ${s.x.toFixed(1)} ${s.y.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${e.x.toFixed(1)} ${e.y.toFixed(1)}`;
  };

  const parts = [];
  for (const r of [64, 108, trackR, outerR]) {
    parts.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="1" />`);
  }

  for (let s = 0; s < OPENING_CLOCK_MAX; s += 5) {
    const p1 = polar(outerR - 6, s);
    const p2 = polar(outerR + 6, s);
    const lbl = polar(outerR + 22, s);
    parts.push(`<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="rgba(255,255,255,0.2)" stroke-width="1" />`);
    parts.push(`<text x="${lbl.x}" y="${lbl.y + 4}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" fill="#6b7280">0:${String(s).padStart(2, "0")}</text>`);
  }

  if (profile) {
    for (const ev of profile.events) {
      const end = Math.min(OPENING_CLOCK_MAX, ev.second + (ev.windowSec || 4));
      const color = UTILITY_COLORS[ev.utilityType] || UTILITY_COLORS.other;
      const isAct = card.activeEvent && card.activeEvent.second === ev.second;
      parts.push(`<path d="${arcPath(trackR, ev.second, end)}" fill="none" stroke="${color}" stroke-opacity="${isAct ? 0.92 : 0.36}" stroke-width="${isAct ? 12 : 7}" stroke-linecap="round" />`);
      const pin = polar(outerR, ev.second);
      parts.push(`<circle cx="${pin.x}" cy="${pin.y}" r="5" fill="${color}" stroke="#0c0e12" stroke-width="1.5" />`);
    }
  }

  const hand = polar(trackR + 18, state.second);
  parts.push(`<line x1="${cx}" y1="${cy}" x2="${hand.x}" y2="${hand.y}" stroke="#2f7cf6" stroke-width="2" />`);
  parts.push(`<circle cx="${hand.x}" cy="${hand.y}" r="4.5" fill="#93c5fd" />`);
  parts.push(`<circle cx="${cx}" cy="${cy}" r="36" fill="#0b0d11" stroke="rgba(47,124,246,0.4)" stroke-width="1" />`);
  parts.push(`<text x="${cx}" y="${cy + 5}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="15" font-weight="600" fill="#f3f4f6">${formatClock(state.second)}</text>`);

  svg.innerHTML = parts.join("");

  el("rad-clock").textContent = formatClock(state.second);
  el("rad-role").textContent = card.activeEvent ? card.activeEvent.agentRole : "—";
  el("rad-end").textContent = card.activeEvent ? formatClock(card.activeWindowEnd) : "—";
  el("rad-next").textContent = card.nextEvent
    ? `${formatClock(card.nextEvent.second)} (${card.nextEvent.agentRole.split(" ")[0]})`
    : "End of window";
}

function renderSummaryStrips() {
  const stats = computeUtilityBreakdown(state.profiles);
  el("ruler-strip").innerHTML = `
    <div class="ruler-cell"><span class="micro">PROFILES LOADED</span><strong>${stats.profileCount}</strong></div>
    <div class="ruler-cell"><span class="micro">MAPS MAPPED</span><strong>${stats.uniqueMaps}</strong></div>
    <div class="ruler-cell"><span class="micro">TIMED EVENTS</span><strong>${stats.totalEvents}</strong></div>
    <div class="ruler-cell"><span class="micro">AVG CONFIDENCE</span><strong>${stats.avgConfidencePct}%</strong></div>
    <div class="ruler-cell"><span class="micro">ROUNDS SAMPLED</span><strong>${stats.totalSamples}</strong></div>
  `;

  el("kit-big-num").textContent = String(stats.totalEvents);
  el("kit-big-caption").textContent = `Timed opening utility events indexed across ${stats.uniqueMaps} maps and ${stats.profileCount} scouting profiles.`;

  const entries = Object.entries(stats.typeCounts).sort((a, b) => b[1] - a[1]);
  el("kit-tiles").innerHTML = entries.map(([type, count]) => {
    const color = UTILITY_COLORS[type] || UTILITY_COLORS.other;
    return `<div class="kit-tile">
      <div class="kit-dot" style="background:${color};"></div>
      <strong>${count}</strong>
      <span>${escapeHtml(type)}</span>
    </div>`;
  }).join("");
}

function render() {
  const profile = getActiveProfile();
  const card = buildCueCard(profile, state.second);
  renderProfileComparison(profile);

  el("clock-label").textContent = formatClock(state.second);
  el("hud-window-badge").textContent = formatClock(state.second);
  el("shell-title").textContent = profile
    ? `tell://${profile.map.toLowerCase()}/${profile.side.toLowerCase()}/${profile.id}`
    : "tell://no-match";
  el("hud-opponent").textContent = profile ? profile.opponentTag : "No Profile Selected";

  el("cue-title").textContent = card.title;
  el("cue-confidence").textContent = `${card.confidencePct}%`;
  el("cue-sample").textContent = `n=${card.sampleSize}`;
  el("cue-risk").textContent = card.riskLevel;
  el("cue-gap").textContent = card.primaryGap ? `${card.primaryGap.duration}s` : "—";
  el("cue-tell").textContent = card.tell;
  el("cue-window").textContent = card.window;
  el("cue-call").textContent = card.counterCall;

  const evDetail = el("active-event-detail");
  if (card.activeEvent) {
    evDetail.innerHTML = `<strong>${formatClock(card.activeEvent.second)} · ${escapeHtml(card.activeEvent.utility)}</strong><br />${escapeHtml(card.activeEvent.note)}`;
  } else {
    evDetail.textContent = "Adjust filters to inspect opening utility timings.";
  }

  // Left event list & scrubber ticks
  const events = profile ? [...profile.events].sort((a, b) => a.second - b.second) : [];
  el("event-count").textContent = String(events.length);
  el("event-list").innerHTML = events.map((ev) => {
    const color = UTILITY_COLORS[ev.utilityType] || UTILITY_COLORS.other;
    const isAct = card.activeEvent && card.activeEvent.second === ev.second;
    return `<button type="button" class="event-item ${isAct ? "active" : ""}" data-sec="${ev.second}">
      <div class="ev-top">
        <span style="color:${color};font-weight:600;">${formatClock(ev.second)}</span>
        <span class="muted">${escapeHtml(ev.agentRole)}</span>
      </div>
      <div class="ev-name">${escapeHtml(ev.utility)}</div>
      <div class="ev-zone">${escapeHtml(ev.zone)}</div>
    </button>`;
  }).join("");

  el("event-list").querySelectorAll(".event-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.second = Number(btn.getAttribute("data-sec"));
      el("f-sec").value = String(state.second);
      render();
    });
  });

  el("tick-markers").innerHTML = events.map((ev) => {
    const pct = (ev.second / OPENING_CLOCK_MAX) * 100;
    const color = UTILITY_COLORS[ev.utilityType] || UTILITY_COLORS.other;
    return `<span class="tick-dot" data-sec="${ev.second}" title="${formatClock(ev.second)} ${escapeHtml(ev.utility)}" style="left:${pct}%;background:${color};"></span>`;
  }).join("");

  el("tick-markers").querySelectorAll(".tick-dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      state.second = Number(dot.getAttribute("data-sec"));
      el("f-sec").value = String(state.second);
      render();
    });
  });

  el("active-json-view").textContent = profile
    ? JSON.stringify(
        {
          id: profile.id,
          map: profile.map,
          side: profile.side,
          economy: profile.economy,
          confidence: profile.confidence,
          sampleSize: profile.sampleSize,
          events: profile.events.map(({ second, agentRole, utility, zone, windowSec }) => ({
            second,
            agentRole,
            utility,
            zone,
            windowSec
          })),
          cue: profile.cue
        },
        null,
        2
      )
    : "{}";

  renderBlueprintSvg(profile, card);
  renderBento(profile, card);
  renderRadar(profile, card);
  renderSummaryStrips();
}

function tick(ts) {
  if (!state.playing) return;
  if (!state.lastTs) state.lastTs = ts;
  const dt = (ts - state.lastTs) / 1000;
  state.lastTs = ts;

  state.second = Math.min(OPENING_CLOCK_MAX, state.second + dt * state.speed);
  el("f-sec").value = state.second.toFixed(1);
  render();

  if (state.second >= OPENING_CLOCK_MAX) {
    stopPlayback();
    return;
  }
  state.rafId = requestAnimationFrame(tick);
}

function stopPlayback() {
  state.playing = false;
  state.lastTs = 0;
  if (state.rafId) cancelAnimationFrame(state.rafId);
  el("btn-play").textContent = "▶";
}

function togglePlayback() {
  if (state.playing) {
    stopPlayback();
    return;
  }
  if (state.second >= OPENING_CLOCK_MAX) {
    state.second = 0;
    el("f-sec").value = "0";
  }
  state.playing = true;
  state.lastTs = 0;
  el("btn-play").textContent = "❚❚";
  state.rafId = requestAnimationFrame(tick);
}

async function copyCue() {
  const card = buildCueCard(getActiveProfile(), state.second);
  const text = formatCueForClipboard(card);
  try {
    await navigator.clipboard.writeText(text);
    showToast("Copied 3-line cue card to clipboard");
  } catch {
    showToast("Copy blocked — use active profile view");
  }
}

function exportActiveProfile() {
  const profile = getActiveProfile();
  if (!profile) return;
  const blob = new Blob([JSON.stringify(profile, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${profile.id}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
  showToast(`Exported ${profile.id}.json`);
}

function getSampleCustomProfile() {
  return {
    id: "icebox-atk-pistol",
    map: "Icebox",
    side: "Attack",
    economy: "Pistol (Round 1)",
    opponentTag: "Cloud9 Scrim · A-Belt Fast",
    confidence: 0.89,
    sampleSize: 12,
    riskLevel: "Vertical Fast",
    blueprint: {
      viewBox: "0 0 600 380",
      zones: [
        { label: "B SITE", x: 55, y: 65, w: 145, h: 140, type: "site" },
        { label: "MID TUBE", x: 225, y: 120, w: 140, h: 95, type: "lane" },
        { label: "A BELT", x: 395, y: 195, w: 150, h: 110, type: "choke" },
        { label: "A SITE", x: 395, y: 60, w: 150, h: 120, type: "site" }
      ],
      lanes: ["M 200 135 L 225 135", "M 365 155 L 395 155", "M 470 195 L 470 180"]
    },
    events: [
      {
        second: 2.5,
        agentRole: "Initiator",
        utility: "Recon Dart",
        utilityType: "recon",
        zone: "A Belt High",
        windowSec: 4,
        note: "Scans Nest and Pipes immediately off barrier drop.",
        pos: { x: 430, y: 265 },
        targetPos: { x: 455, y: 135 },
        radius: 26
      },
      {
        second: 6,
        agentRole: "Controller",
        utility: "A-Site Screen",
        utilityType: "smoke",
        zone: "Rafters / Pipes",
        windowSec: 12,
        note: "Splits site cleanly for fast pistol plant on Generator.",
        pos: { x: 495, y: 255 },
        targetPos: { x: 495, y: 105 },
        radius: 36
      },
      {
        second: 14,
        agentRole: "Duelist",
        utility: "Late Tube Pressure",
        utilityType: "lurk",
        zone: "Mid Tube",
        windowSec: 6,
        note: "Catches rotating B anchor in the back around 0:14.",
        pos: { x: 260, y: 175 },
        targetPos: { x: 340, y: 155 },
        radius: 28
      }
    ],
    cue: {
      tell: "Immediate A-Belt dart at 0:02.5 into Pipes screen at 0:06.",
      window: "0:03–0:06 anti-dart break window before plant wall drops.",
      counterCall: "Break the 0:02.5 dart silently and keep one mid watcher for 0:14 Tube."
    }
  };
}

function wireEvents() {
  el("f-map").addEventListener("change", (e) => {
    state.map = e.target.value;
    render();
  });
  el("f-side").addEventListener("change", (e) => {
    state.side = e.target.value;
    render();
  });
  el("f-econ").addEventListener("change", (e) => {
    state.economy = e.target.value;
    render();
  });
  el("f-compare").addEventListener("change", (e) => {
    state.compareProfileId = e.target.value || null;
    render();
  });
  el("f-sec").addEventListener("input", (e) => {
    state.second = Number(e.target.value);
    render();
  });

  el("btn-play").addEventListener("click", togglePlayback);
  el("btn-reset").addEventListener("click", () => {
    stopPlayback();
    state.second = 0;
    el("f-sec").value = "0";
    render();
  });
  el("btn-speed").addEventListener("click", (e) => {
    state.speed = state.speed === 1.0 ? 0.5 : 1.0;
    e.target.textContent = `${state.speed.toFixed(1)}×`;
  });

  el("toggle-vectors").addEventListener("click", (e) => {
    state.showVectors = !state.showVectors;
    e.target.classList.toggle("active", state.showVectors);
    render();
  });
  el("toggle-grid").addEventListener("click", (e) => {
    state.showGrid = !state.showGrid;
    e.target.classList.toggle("active", state.showGrid);
    render();
  });

  const enterFocus = () => {
    document.body.classList.add("focus-mode");
    el("toggle-exit-focus").classList.remove("hidden");
  };
  const exitFocus = () => {
    document.body.classList.remove("focus-mode");
    el("toggle-exit-focus").classList.add("hidden");
  };
  el("btn-focus-mode").addEventListener("click", enterFocus);
  el("toggle-exit-focus").addEventListener("click", exitFocus);

  el("btn-copy-cue").addEventListener("click", copyCue);
  el("btn-copy-top").addEventListener("click", copyCue);
  el("btn-export-profile").addEventListener("click", exportActiveProfile);

  el("btn-load-sample").addEventListener("click", () => {
    el("json-input").value = JSON.stringify(getSampleCustomProfile(), null, 2);
    const st = el("json-status");
    st.textContent = "Loaded Icebox sample — click Mount Profile to test live import.";
    st.className = "mono status-msg";
  });

  el("btn-import-json").addEventListener("click", () => {
    const st = el("json-status");
    let parsed;
    try {
      parsed = JSON.parse(el("json-input").value);
    } catch (err) {
      st.textContent = `JSON parse error: ${err.message}`;
      st.className = "mono status-msg err";
      return;
    }

    const check = validateCustomProfile(parsed);
    if (!check.valid) {
      st.textContent = `Validation failed: ${check.errors[0]}`;
      st.className = "mono status-msg err";
      return;
    }

    if (!parsed.blueprint) {
      parsed.blueprint = {
        viewBox: "0 0 600 380",
        zones: [
          { label: "MAIN CHOKE", x: 110, y: 120, w: 170, h: 140, type: "choke" },
          { label: "TARGET SITE", x: 330, y: 80, w: 180, h: 210, type: "site" }
        ],
        lanes: ["M 280 190 L 330 190"]
      };
    }

    const existingIdx = state.profiles.findIndex((p) => p.id === parsed.id);
    if (existingIdx >= 0) state.profiles[existingIdx] = parsed;
    else state.profiles.push(parsed);

    populateMapOptions();
    state.map = parsed.map;
    state.side = parsed.side;
    state.economy = "ALL";
    el("f-map").value = parsed.map;
    el("f-side").value = parsed.side;
    el("f-econ").value = "ALL";
    state.second = parsed.events[0]?.second || 0;
    el("f-sec").value = String(state.second);

    st.textContent = `Mounted "${parsed.id}" (${parsed.map} · ${parsed.side}) live.`;
    st.className = "mono status-msg ok";
    showToast(`Mounted ${parsed.map} profile`);
    render();
  });

  window.addEventListener("keydown", (e) => {
    const tag = (e.target?.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") return;
    if (e.code === "Space") {
      e.preventDefault();
      togglePlayback();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      state.second = Math.min(OPENING_CLOCK_MAX, Number((state.second + 0.5).toFixed(1)));
      el("f-sec").value = String(state.second);
      render();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      state.second = Math.max(0, Number((state.second - 0.5).toFixed(1)));
      el("f-sec").value = String(state.second);
      render();
    } else if (e.key.toLowerCase() === "c") {
      copyCue();
    }
  });
}

populateMapOptions();
wireEvents();
render();