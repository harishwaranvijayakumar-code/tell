import test from "node:test";
import assert from "node:assert/strict";
import { SCOUTING_PROFILES } from "../src/data/rounds.js";
import {
  OPENING_CLOCK_MAX,
  filterProfiles,
  getActiveEventAtSecond,
  buildCueCard,
  computeGapWindows,
  compareProfiles,
  computeUtilityBreakdown,
  formatCueForClipboard,
  validateCustomProfile
} from "../src/engine/analyzer.js";

test("filters profiles by map and side cleanly", () => {
  const res = filterProfiles(SCOUTING_PROFILES, { map: "Haven", side: "Defense" });
  assert.equal(res.length, 1);
  assert.equal(res[0].id, "haven-def-pistol");
});

test("returns an empty result when profile filters have no matches", () => {
  assert.deepEqual(filterProfiles(SCOUTING_PROFILES, { map: "No Such Map" }), []);
});

test("selects active utility event at given second", () => {
  const haven = SCOUTING_PROFILES[1];
  assert.equal(getActiveEventAtSecond(haven, 2).second, 3);
  assert.equal(getActiveEventAtSecond(haven, 9).second, 7);
  assert.equal(getActiveEventAtSecond(haven, 15).second, 13);
});

test("builds 3-line counter-call cue card", () => {
  const card = buildCueCard(SCOUTING_PROFILES[0], 8);
  assert.ok(card.tell.length > 0);
  assert.ok(card.window.length > 0);
  assert.ok(card.counterCall.length > 0);
});

test("computes deterministic gap windows on opening clock", () => {
  const result = computeGapWindows(SCOUTING_PROFILES[0], 25);
  assert.ok(result.gaps.length >= 2);
  assert.equal(result.gaps[0].start, 0);
  assert.equal(result.gaps[0].end, 4);
  assert.equal(result.gaps[0].duration, 4);
  assert.ok(result.totalCoveredSec > 0);
});

test("compares unsorted profiles using merged coverage and largest gaps", () => {
  const profileA = {
    events: [
      { second: 10, windowSec: 3 },
      { second: 0, windowSec: 2 },
      { second: 6, windowSec: 4 }
    ]
  };
  const profileB = {
    events: [
      { second: 14, windowSec: 2 },
      { second: 2, windowSec: 6 }
    ]
  };

  assert.deepEqual(compareProfiles(profileA, profileB), {
    profileA: { firstTellSec: 0, totalCoveredSec: 9, largestGapSec: 12 },
    profileB: { firstTellSec: 2, totalCoveredSec: 8, largestGapSec: 9 },
    deltas: { firstTellSec: 2, totalCoveredSec: -1, largestGapSec: -3 }
  });
});

test("clips comparison coverage at the opening clock and returns zero equal deltas", () => {
  const profileA = { events: [{ second: 24, windowSec: 6 }] };
  const profileB = { events: [{ second: OPENING_CLOCK_MAX, windowSec: 6 }] };
  const clipped = compareProfiles(profileA, profileB);

  assert.deepEqual(clipped.profileA, { firstTellSec: 24, totalCoveredSec: 1, largestGapSec: 24 });
  assert.deepEqual(clipped.profileB, { firstTellSec: 25, totalCoveredSec: 0, largestGapSec: 25 });
  assert.deepEqual(clipped.deltas, { firstTellSec: 1, totalCoveredSec: -1, largestGapSec: 1 });
  assert.deepEqual(compareProfiles(profileA, profileA).deltas, {
    firstTellSec: 0,
    totalCoveredSec: 0,
    largestGapSec: 0
  });
});

test("does not compare profiles without events", () => {
  assert.equal(compareProfiles({ events: [] }, { events: [{ second: 1, windowSec: 1 }] }), null);
  assert.equal(compareProfiles({ events: [{ second: 1, windowSec: 1 }] }, null), null);
});

test("summarizes dataset metrics dynamically", () => {
  const stats = computeUtilityBreakdown(SCOUTING_PROFILES);
  assert.equal(stats.profileCount, SCOUTING_PROFILES.length);
  assert.equal(stats.uniqueMaps, 6);
  assert.equal(stats.totalEvents, 18);
});

test("formats clipboard cue text cleanly", () => {
  const card = buildCueCard(SCOUTING_PROFILES[0], 8);
  const text = formatCueForClipboard(card);
  assert.ok(text.includes("TELL:"));
  assert.ok(text.includes("WINDOW:"));
  assert.ok(text.includes("CALL:"));
});

test("validates custom JSON profiles strictly", () => {
  assert.equal(validateCustomProfile(SCOUTING_PROFILES[0]).valid, true);
  assert.equal(validateCustomProfile({ map: "Icebox" }).valid, false);
});

test("rejects custom profile events outside the opening clock", () => {
  for (const second of [-0.5, OPENING_CLOCK_MAX + 1]) {
    const profile = structuredClone(SCOUTING_PROFILES[0]);
    profile.events[0].second = second;
    const result = validateCustomProfile(profile);

    assert.equal(result.valid, false);
    assert.ok(result.errors.includes(`events[0].second must be a number between 0 and ${OPENING_CLOCK_MAX}.`));
  }
});