export const SCOUTING_PROFILES = [
  {
    id: "ascent-atk-eco",
    map: "Ascent",
    side: "Attack",
    economy: "Anti-Eco (Round 2)",
    opponentTag: "Rival Five · A-Main Pattern",
    confidence: 0.86,
    sampleSize: 14,
    riskLevel: "High Pace",
    blueprint: {
      viewBox: "0 0 600 380",
      zones: [
        { label: "SPAWN", x: 55, y: 50, w: 140, h: 110, type: "lane" },
        { label: "A MAIN", x: 220, y: 110, w: 160, h: 75, type: "choke" },
        { label: "A SITE", x: 380, y: 50, w: 165, h: 115, type: "site" },
        { label: "HEAVEN", x: 455, y: 50, w: 90, h: 40, type: "high" },
        { label: "CATWALK", x: 195, y: 185, w: 175, h: 85, type: "lane" },
        { label: "MARKET", x: 370, y: 195, w: 115, h: 70, type: "lane" },
        { label: "B SITE", x: 55, y: 215, w: 140, h: 115, type: "site" }
      ],
      lanes: [
        "M 195 145 L 220 145",
        "M 380 145 L 405 145",
        "M 195 245 L 195 225",
        "M 370 225 L 380 225"
      ]
    },
    events: [
      {
        second: 4,
        agentRole: "Initiator",
        utility: "Recon / Flash Probe",
        utilityType: "recon",
        zone: "A Main Entrance",
        windowSec: 3,
        note: "Early info check before committing entry utility.",
        pos: { x: 255, y: 155 },
        targetPos: { x: 340, y: 132 },
        radius: 26
      },
      {
        second: 8,
        agentRole: "Controller",
        utility: "Smoke Screen",
        utilityType: "smoke",
        zone: "A Heaven & Generator",
        windowSec: 12,
        note: "Predictable smoke gap leaves A Main close corner exposed for 2.5s.",
        pos: { x: 405, y: 112 },
        targetPos: { x: 480, y: 78 },
        radius: 38
      },
      {
        second: 15,
        agentRole: "Sentinel / Flank",
        utility: "Lurk / Mid Anchor Shift",
        utilityType: "lurk",
        zone: "Catwalk / Market",
        windowSec: 6,
        note: "Rotates late once smokes bloom; vulnerable to early B pressure.",
        pos: { x: 265, y: 225 },
        targetPos: { x: 410, y: 225 },
        radius: 28
      }
    ],
    cue: {
      tell: "A-Main probe at 0:04 followed by fixed Heaven/Gen smoke at 0:08.",
      window: "0:06–0:08.5 pre-smoke contest or split B before 0:15 lurk shift.",
      counterCall: "Contest A-Main early with anti-eco utility at 0:05 or fast-rotate B at 0:10."
    }
  },
  {
    id: "haven-def-pistol",
    map: "Haven",
    side: "Defense",
    economy: "Pistol (Round 1)",
    opponentTag: "Rival Five · C-Long Rush",
    confidence: 0.81,
    sampleSize: 11,
    riskLevel: "Immediate Hit",
    blueprint: {
      viewBox: "0 0 600 380",
      zones: [
        { label: "C LONG", x: 55, y: 75, w: 95, h: 140, type: "choke" },
        { label: "C SITE", x: 55, y: 215, w: 130, h: 115, type: "site" },
        { label: "GARAGE", x: 150, y: 195, w: 95, h: 65, type: "lane" },
        { label: "C LINK", x: 185, y: 270, w: 115, h: 55, type: "lane" },
        { label: "MID WINDOW", x: 240, y: 55, w: 120, h: 85, type: "lane" },
        { label: "B SITE", x: 245, y: 140, w: 110, h: 90, type: "site" },
        { label: "A SITE", x: 435, y: 50, w: 115, h: 105, type: "site" }
      ],
      lanes: [
        "M 102 215 L 102 230",
        "M 185 228 L 195 228",
        "M 355 180 L 435 120"
      ]
    },
    events: [
      {
        second: 3,
        agentRole: "Duelist / Entry",
        utility: "Dash / Updraft Entry",
        utilityType: "entry",
        zone: "C Long Entry",
        windowSec: 4,
        note: "Fast initial pace without waiting for full utility stack.",
        pos: { x: 96, y: 115 },
        targetPos: { x: 108, y: 215 },
        radius: 24
      },
      {
        second: 7,
        agentRole: "Initiator",
        utility: "Stun / Blind",
        utilityType: "flash",
        zone: "C Site & Garage",
        windowSec: 5,
        note: "Lands right as entry clears C Long.",
        pos: { x: 155, y: 185 },
        targetPos: { x: 135, y: 258 },
        radius: 30
      },
      {
        second: 13,
        agentRole: "Controller",
        utility: "Site Smokes",
        utilityType: "smoke",
        zone: "C Cubby & Link",
        windowSec: 10,
        note: "Late smoke bloom gives defenders an early retake/delay window.",
        pos: { x: 195, y: 295 },
        targetPos: { x: 115, y: 285 },
        radius: 36
      }
    ],
    cue: {
      tell: "Fast C-Long entry at 0:03 with delayed site smokes at 0:13.",
      window: "0:00–0:05 early crossfire before blind/smoke stack completes.",
      counterCall: "Play off-angle anti-rush at 0:03 and delay site entry until garage support arrives."
    }
  },
  {
    id: "lotus-atk-full",
    map: "Lotus",
    side: "Attack",
    economy: "Full Buy",
    opponentTag: "Rival Five · A/C Split",
    confidence: 0.78,
    sampleSize: 18,
    riskLevel: "Mid-Round Pivot",
    blueprint: {
      viewBox: "0 0 600 380",
      zones: [
        { label: "C SITE", x: 60, y: 60, w: 145, h: 120, type: "site" },
        { label: "C MOUND", x: 60, y: 210, w: 135, h: 110, type: "choke" },
        { label: "B SITE", x: 225, y: 175, w: 130, h: 95, type: "site" },
        { label: "A TREE", x: 310, y: 85, w: 85, h: 90, type: "high" },
        { label: "A SITE", x: 395, y: 60, w: 155, h: 125, type: "site" },
        { label: "A RUBBLE", x: 395, y: 195, w: 155, h: 120, type: "choke" }
      ],
      lanes: [
        "M 195 250 L 225 235",
        "M 355 210 L 395 210",
        "M 472 195 L 472 185",
        "M 395 125 L 405 125"
      ]
    },
    events: [
      {
        second: 5,
        agentRole: "Controller",
        utility: "A-Site & Door Smokes",
        utilityType: "smoke",
        zone: "A Main / A Tree",
        windowSec: 14,
        note: "Heavy A commitment signal to pull defender rotations.",
        pos: { x: 470, y: 240 },
        targetPos: { x: 362, y: 128 },
        radius: 38
      },
      {
        second: 11,
        agentRole: "Initiator",
        utility: "Lineup / Area Denial",
        utilityType: "denial",
        zone: "A Rear / Rubble",
        windowSec: 7,
        note: "Clears post-plant or anchor spots right before fake/pivot.",
        pos: { x: 455, y: 210 },
        targetPos: { x: 475, y: 108 },
        radius: 30
      },
      {
        second: 18,
        agentRole: "Duelist / Lurker",
        utility: "C Mound / Rotating Push",
        utilityType: "lurk",
        zone: "C Mound",
        windowSec: 8,
        note: "Exploits late defender over-rotation toward A.",
        pos: { x: 240, y: 235 },
        targetPos: { x: 125, y: 255 },
        radius: 32
      }
    ],
    cue: {
      tell: "Heavy A utility by 0:05–0:11 often precedes a C-Mound pivot around 0:18.",
      window: "0:12–0:18 mid-round rotation window.",
      counterCall: "Keep one anchor disciplined on C and punish late rotation at 0:16."
    }
  },
  {
    id: "split-def-eco",
    map: "Split",
    side: "Defense",
    economy: "Anti-Eco (Round 2)",
    opponentTag: "Vanguard GC · Mid Trap",
    confidence: 0.84,
    sampleSize: 12,
    riskLevel: "Stall Heavy",
    blueprint: {
      viewBox: "0 0 600 380",
      zones: [
        { label: "B HEAVEN", x: 55, y: 55, w: 145, h: 75, type: "high" },
        { label: "B SITE", x: 55, y: 130, w: 145, h: 175, type: "site" },
        { label: "MID MAIL", x: 235, y: 120, w: 120, h: 85, type: "lane" },
        { label: "MID VENT", x: 245, y: 205, w: 110, h: 75, type: "choke" },
        { label: "A SITE", x: 405, y: 55, w: 140, h: 115, type: "site" },
        { label: "A RAMPS", x: 385, y: 175, w: 160, h: 105, type: "choke" }
      ],
      lanes: [
        "M 200 165 L 235 165",
        "M 355 155 L 405 130",
        "M 355 240 L 385 240"
      ]
    },
    events: [
      {
        second: 2.5,
        agentRole: "Sentinel",
        utility: "Slow Orb / Tripwire",
        utilityType: "denial",
        zone: "B Main Choke",
        windowSec: 6,
        note: "Stalls fast anti-eco rushes before entry clears corner.",
        pos: { x: 120, y: 235 },
        targetPos: { x: 120, y: 195 },
        radius: 30
      },
      {
        second: 6.5,
        agentRole: "Controller",
        utility: "One-Way Smoke",
        utilityType: "smoke",
        zone: "Mid Mail",
        windowSec: 11,
        note: "Cuts off Mid control while forcing attackers through narrow Vent.",
        pos: { x: 295, y: 160 },
        targetPos: { x: 295, y: 220 },
        radius: 34
      },
      {
        second: 14,
        agentRole: "Initiator",
        utility: "Info Scan",
        utilityType: "recon",
        zone: "A Ramps",
        windowSec: 5,
        note: "Confirms ramp pressure once Mid smoke fades low.",
        pos: { x: 465, y: 125 },
        targetPos: { x: 455, y: 215 },
        radius: 32
      }
    ],
    cue: {
      tell: "Immediate B-Main stall at 0:02.5 paired with Mid Mail one-way at 0:06.5.",
      window: "0:08–0:13 before A-Ramps recon refreshes defender info.",
      counterCall: "Bait B utility silently, then group-burst A Main before 0:14 recon."
    }
  },
  {
    id: "bind-atk-pistol",
    map: "Bind",
    side: "Attack",
    economy: "Pistol (Round 1)",
    opponentTag: "Vanguard GC · Hookah Pop",
    confidence: 0.79,
    sampleSize: 10,
    riskLevel: "Fast Split",
    blueprint: {
      viewBox: "0 0 600 380",
      zones: [
        { label: "B SITE", x: 55, y: 65, w: 150, h: 120, type: "site" },
        { label: "B LONG", x: 55, y: 205, w: 95, h: 115, type: "choke" },
        { label: "HOOKAH", x: 165, y: 185, w: 95, h: 110, type: "high" },
        { label: "A SHORT", x: 270, y: 170, w: 135, h: 95, type: "lane" },
        { label: "A SITE", x: 395, y: 65, w: 150, h: 135, type: "site" },
        { label: "SHOWERS", x: 410, y: 210, w: 135, h: 95, type: "choke" }
      ],
      lanes: [
        "M 102 205 L 102 185",
        "M 212 185 L 185 170",
        "M 472 210 L 472 200"
      ]
    },
    events: [
      {
        second: 3.5,
        agentRole: "Initiator",
        utility: "Clear Drone / Recon",
        utilityType: "recon",
        zone: "Hookah Drop",
        windowSec: 4,
        note: "Checks close shotgun/pistol corners before committing duo.",
        pos: { x: 212, y: 260 },
        targetPos: { x: 155, y: 145 },
        radius: 26
      },
      {
        second: 7.5,
        agentRole: "Controller",
        utility: "B-Site Smoke Wall",
        utilityType: "smoke",
        zone: "B Elbow & CT",
        windowSec: 12,
        note: "Locks site sightlines on pistol commit.",
        pos: { x: 105, y: 230 },
        targetPos: { x: 132, y: 112 },
        radius: 36
      },
      {
        second: 12.5,
        agentRole: "Duelist",
        utility: "Showers Noise / Fake",
        utilityType: "entry",
        zone: "A Showers",
        windowSec: 5,
        note: "Single lurk taps A side to delay CT rotation back to B.",
        pos: { x: 472, y: 270 },
        targetPos: { x: 468, y: 155 },
        radius: 28
      }
    ],
    cue: {
      tell: "Hookah info at 0:03.5 sets up CT/Elbow smokes at 0:07.5.",
      window: "0:04–0:07.5 while Hookah entry drops blind.",
      counterCall: "Keep one anchor wide of Hookah drop and ignore single Showers contact."
    }
  },
  {
    id: "sunset-def-full",
    map: "Sunset",
    side: "Defense",
    economy: "Full Buy",
    opponentTag: "Helios Academy · Mid Anchor",
    confidence: 0.88,
    sampleSize: 16,
    riskLevel: "Control Trap",
    blueprint: {
      viewBox: "0 0 600 380",
      zones: [
        { label: "B SITE", x: 55, y: 60, w: 140, h: 125, type: "site" },
        { label: "B MAIN", x: 55, y: 200, w: 140, h: 115, type: "choke" },
        { label: "MARKET", x: 165, y: 85, w: 65, h: 85, type: "high" },
        { label: "MID COURT", x: 225, y: 130, w: 150, h: 115, type: "lane" },
        { label: "A SITE", x: 405, y: 60, w: 140, h: 120, type: "site" },
        { label: "A MAIN", x: 405, y: 195, w: 140, h: 115, type: "choke" }
      ],
      lanes: [
        "M 125 200 L 125 185",
        "M 225 160 L 230 140",
        "M 375 170 L 405 140",
        "M 472 195 L 472 180"
      ]
    },
    events: [
      {
        second: 4,
        agentRole: "Initiator",
        utility: "Flash Peek",
        utilityType: "flash",
        zone: "Mid Top",
        windowSec: 4,
        note: "Fights early Courtyard control right as barrier drops.",
        pos: { x: 300, y: 175 },
        targetPos: { x: 300, y: 225 },
        radius: 28
      },
      {
        second: 9,
        agentRole: "Controller",
        utility: "Cross Smoke",
        utilityType: "smoke",
        zone: "B Market / Main",
        windowSec: 12,
        note: "Seals off fast split entry without pulling A sentinel.",
        pos: { x: 195, y: 120 },
        targetPos: { x: 125, y: 155 },
        radius: 34
      },
      {
        second: 16,
        agentRole: "Sentinel",
        utility: "Anchor Delay",
        utilityType: "denial",
        zone: "A Main Choke",
        windowSec: 7,
        note: "Commits cage/molotov on late A crunch.",
        pos: { x: 470, y: 115 },
        targetPos: { x: 470, y: 230 },
        radius: 32
      }
    ],
    cue: {
      tell: "Aggressive Mid flash at 0:04 followed by B-Market smoke at 0:09.",
      window: "0:05–0:08.5 punish anti-flash angle before Market seals.",
      counterCall: "Hold deep Mid against the 0:04 pop-flash, then default A before 0:16."
    }
  }
];