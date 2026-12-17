export const OPENING_CLOCK_MAX = 25;

export function filterProfiles(profiles, { map = "ALL", side = "ALL", economy = "ALL" } = {}) {
  return profiles.filter((p) => {
    const mapOk = map === "ALL" || p.map.toLowerCase() === map.toLowerCase();
    const sideOk = side === "ALL" || p.side.toLowerCase() === side.toLowerCase();
    const econOk =
      economy === "ALL" || p.economy.toLowerCase().includes(economy.toLowerCase());
    return mapOk && sideOk && econOk;
  });
}

export function getActiveEventAtSecond(profile, second) {
  if (!profile || !Array.isArray(profile.events) || profile.events.length === 0) {
    return null;
  }
  const sorted = [...profile.events].sort((a, b) => a.second - b.second);
  let active = sorted[0];
  for (const ev of sorted) {
    if (second >= ev.second) active = ev;
  }
  return active;
}

export function computeGapWindows(profile, maxSec = OPENING_CLOCK_MAX) {
  if (!profile || !Array.isArray(profile.events) || profile.events.length === 0) {
    return { gaps: [], primaryGap: null, totalCoveredSec: 0 };
  }

  const intervals = profile.events
    .map((ev) => ({
      start: Math.max(0, Number(ev.second)),
      end: Math.min(maxSec, Number(ev.second) + Number(ev.windowSec || 0))
    }))
    .sort((a, b) => a.start - b.start);

  const merged = [];
  for (const cur of intervals) {
    const last = merged[merged.length - 1];
    if (!last || cur.start > last.end) {
      merged.push({ ...cur });
    } else {
      last.end = Math.max(last.end, cur.end);
    }
  }

  const gaps = [];
  let cursor = 0;
  for (const seg of merged) {
    if (seg.start > cursor) {
      const duration = Number((seg.start - cursor).toFixed(1));
      gaps.push({
        start: cursor,
        end: seg.start,
        duration,
        label: cursor === 0 ? "Pre-Utility Entry" : "Transition Gap"
      });
    }
    cursor = Math.max(cursor, seg.end);
  }
  if (cursor < maxSec) {
    gaps.push({
      start: cursor,
      end: maxSec,
      duration: Number((maxSec - cursor).toFixed(1)),
      label: "Post-Utility Window"
    });
  }

  const totalCoveredSec = Number(
    merged.reduce((sum, s) => sum + (s.end - s.start), 0).toFixed(1)
  );
  const primaryGap = gaps.reduce(
    (best, g) => (!best || g.duration > best.duration ? g : best),
    null
  );

  return { gaps, primaryGap, totalCoveredSec };
}

export function compareProfiles(profileA, profileB) {
  if (!profileA?.events?.length || !profileB?.events?.length) return null;

  const metricsFor = (profile) => {
    const firstTellSec = Math.min(...profile.events.map((ev) => Number(ev.second)));
    const { totalCoveredSec, primaryGap } = computeGapWindows(profile);
    return {
      firstTellSec,
      totalCoveredSec,
      largestGapSec: primaryGap?.duration || 0
    };
  };

  const metricsA = metricsFor(profileA);
  const metricsB = metricsFor(profileB);

  return {
    profileA: metricsA,
    profileB: metricsB,
    deltas: {
      firstTellSec: Number((metricsB.firstTellSec - metricsA.firstTellSec).toFixed(1)),
      totalCoveredSec: Number((metricsB.totalCoveredSec - metricsA.totalCoveredSec).toFixed(1)),
      largestGapSec: Number((metricsB.largestGapSec - metricsA.largestGapSec).toFixed(1))
    }
  };
}

export function buildCueCard(profile, second = 0) {
  if (!profile) {
    return {
      title: "No Matching Scouting Profile",
      opponentTag: "",
      confidencePct: 0,
      sampleSize: 0,
      riskLevel: "N/A",
      tell: "Widen your map, side, or economy filter to inspect opening utility timings.",
      window: "N/A",
      counterCall: "Reset filters to load a verified scouting profile.",
      activeEvent: null,
      nextEvent: null,
      activeIndex: -1,
      activeWindowEnd: 0,
      elapsedPct: 0,
      primaryGap: null
    };
  }

  const sorted = [...profile.events].sort((a, b) => a.second - b.second);
  const activeEvent = getActiveEventAtSecond(profile, second);
  const activeIndex = sorted.findIndex((ev) => ev.second === activeEvent?.second);
  const nextEvent = activeIndex >= 0 && activeIndex < sorted.length - 1 ? sorted[activeIndex + 1] : null;
  const activeWindowEnd = activeEvent
    ? Number(Math.min(OPENING_CLOCK_MAX, activeEvent.second + (activeEvent.windowSec || 0)).toFixed(1))
    : 0;
  const { primaryGap } = computeGapWindows(profile);

  return {
    title: `${profile.map} · ${profile.side} · ${profile.economy}`,
    opponentTag: profile.opponentTag,
    confidencePct: Math.round((profile.confidence || 0) * 100),
    sampleSize: profile.sampleSize || 0,
    riskLevel: profile.riskLevel || "Standard",
    tell: profile.cue.tell,
    window: profile.cue.window,
    counterCall: profile.cue.counterCall,
    activeEvent,
    nextEvent,
    activeIndex,
    activeWindowEnd,
    elapsedPct: Math.round((Math.min(OPENING_CLOCK_MAX, Math.max(0, second)) / OPENING_CLOCK_MAX) * 100),
    primaryGap
  };
}

export function computeUtilityBreakdown(profiles) {
  const mapSet = new Set();
  const typeCounts = {};
  let totalEvents = 0;
  let confSum = 0;
  let sampleSum = 0;

  for (const p of profiles) {
    mapSet.add(p.map);
    confSum += Number(p.confidence || 0);
    sampleSum += Number(p.sampleSize || 0);
    for (const ev of p.events || []) {
      totalEvents += 1;
      const key = ev.utilityType || "other";
      typeCounts[key] = (typeCounts[key] || 0) + 1;
    }
  }

  return {
    profileCount: profiles.length,
    uniqueMaps: mapSet.size,
    totalEvents,
    avgConfidencePct: profiles.length ? Math.round((confSum / profiles.length) * 100) : 0,
    totalSamples: sampleSum,
    typeCounts
  };
}

export function formatClock(sec) {
  const clamped = Math.max(0, Number(sec) || 0);
  const whole = Math.floor(clamped);
  const half = Math.round((clamped - whole) * 10) >= 5 ? ".5" : "";
  return `0:${String(whole).padStart(2, "0")}${half}`;
}

export function formatCueForClipboard(card) {
  if (!card || !card.title) return "";
  return [
    `[TELL] ${card.title}${card.opponentTag ? ` — ${card.opponentTag}` : ""} (${card.confidencePct}% · n=${card.sampleSize})`,
    `TELL: ${card.tell}`,
    `WINDOW: ${card.window}`,
    `CALL: ${card.counterCall}`
  ].join("\n");
}

export function validateCustomProfile(raw) {
  const errors = [];
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { valid: false, errors: ["Profile must be a JSON object."] };
  }
  for (const field of ["id", "map", "side", "economy"]) {
    if (typeof raw[field] !== "string" || raw[field].trim() === "") {
      errors.push(`Missing non-empty string field "${field}".`);
    }
  }
  if (!Array.isArray(raw.events) || raw.events.length === 0) {
    errors.push(`"events" must be a non-empty array.`);
  } else {
    raw.events.forEach((ev, idx) => {
      if (typeof ev.second !== "number" || ev.second < 0 || ev.second > OPENING_CLOCK_MAX) {
        errors.push(`events[${idx}].second must be a number between 0 and ${OPENING_CLOCK_MAX}.`);
      }
      if (!ev.utility || !ev.zone || !ev.agentRole) {
        errors.push(`events[${idx}] requires agentRole, utility, and zone.`);
      }
    });
  }
  if (!raw.cue || !raw.cue.tell || !raw.cue.window || !raw.cue.counterCall) {
    errors.push(`"cue" requires tell, window, and counterCall strings.`);
  }
  return { valid: errors.length === 0, errors };
}