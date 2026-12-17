// WHEN THE ECHO KNOCKS — campaign data: 32 foundry yards x 4 tides.
// Every headline count is summed from this file by tools/verify.mjs;
// no total is ever typed twice. Browser + Node share this module.
(function (root) {
  'use strict';
  var DISTRICTS = [
    'Bell Canal', 'Sorrel Foundry', 'Tidegate Rows', 'Coppermarket',
    'Lantern Wharves', 'The Drowned Arcade', 'Sluice Gardens', 'Great Bell Reach'
  ];
  var YARD_NAMES = [
    'First Knock', 'Wet Cobbles', 'Barrel Court', 'Awning Row',
    'Sorrel Yard', 'Canal Bend', 'Foundry Steps', 'Bronze Yard',
    'Tidegate Yard', 'Lockkeeper Lane', 'Sluice Court', 'Chain Yard',
    'Coppermarket Yard', 'Ingot Rows', 'Scale Court', 'Mint Yard',
    'Lantern Yard', 'Wharf of Bells', 'Ropewalk', 'Tar Court',
    'Arcade Yard', 'Flooded Steps', 'Mirror Court', 'Echo Arcade',
    'Sluice Gardens Yard', 'Reed Court', 'Pump Yard', 'Willow Sluice',
    'Great Bell Yard', 'The Last Foundry', 'Captain Sorrel Yard', 'The Great Bell'
  ];
  // Tides change the rules, not just the palette: patrol speed, cone
  // reach and echo delay all move, so the same yard plays four ways.
  var TIDES = [
    { name: 'Dawn', patrol: 0.92, cone: 0.95, echoWalk: 3.5, echoSprint: 2.5 },
    { name: 'Noon', patrol: 1.00, cone: 1.00, echoWalk: 3.0, echoSprint: 2.0 },
    { name: 'Dusk', patrol: 1.08, cone: 1.06, echoWalk: 2.5, echoSprint: 1.8 },
    { name: 'Midnight', patrol: 1.16, cone: 1.12, echoWalk: 2.0, echoSprint: 1.5 }
  ];
  var WARDEN_KINDS = [
    { kind: 'Patroller', trait: 'loops a fixed beat', hear: 1.0, cone: 1.0, search: 6 },
    { kind: 'Listener', trait: 'hears echoes 2x as far', hear: 2.0, cone: 0.9, search: 6 },
    { kind: 'Lantern', trait: 'wide bright cone', hear: 1.0, cone: 1.35, search: 5 },
    { kind: 'Sweeper', trait: 'turns in place, fast', hear: 1.1, cone: 1.0, search: 5 },
    { kind: 'Bellkeeper', trait: 'reaches an echo before it fades', hear: 1.4, cone: 1.0, search: 8 },
    { kind: 'Dozer', trait: 'sleeps, wakes on loud echoes', hear: 0.6, cone: 0.8, search: 4 },
    { kind: 'Watcher', trait: 'stands still, cone never moves', hear: 1.2, cone: 1.2, search: 7 },
    { kind: 'Searcher', trait: 'search meter decays slowest', hear: 1.3, cone: 1.0, search: 11 },
    { kind: 'Captain Sorrel Vane', trait: 'hears farthest, searches longest', hear: 2.2, cone: 1.25, search: 12 }
  ];
  var TOOLS = [
    { name: 'Pebble', price: 18, gain: 'she hunts the wrong bank', loss: 'search +2s after' },
    { name: 'Muffle wraps', price: 26, gain: '8s silent steps', loss: 'crouch speed only' },
    { name: 'Wind chime', price: 34, gain: '3 echoes at once', loss: 'every warden hears ring 3' },
    { name: 'Dust veil', price: 41, gain: 'breaks a cone for 2s', loss: 'glitter echoes at 1s' },
    { name: 'Borrowed sandals', price: 52, gain: '5s silent sprint', loss: 'then one loud squeak' },
    { name: 'Sluice key', price: 63, gain: 'opens a side gate', loss: 'the gate bell tolls once' }
  ];
  // Deterministic per-yard layout parameters (seeded, no Math.random):
  // wardens, hides, bell value and the three cover gaps the bot solves.
  function yardParams(i) {
    var wardens = 3 + Math.floor(i / 6);            // 3..8
    var hides = 4 + (i % 5);                        // 4..8
    var bell = 180 + i * 20 + (i % 4) * 15;         // $180..$845
    var gaps = [];
    for (var g = 0; g < 3; g++) {
      var blind = 2.6 + ((i * 7 + g * 13) % 24) / 10;   // 2.6..4.9s blind window
      var cross = 2.8 + ((i * 3 + g * 5) % 13) / 10;    // sprint crossing 2.8..4.0s
      gaps.push({ blind: blind, cross: cross, listener: (i + g) % 4 === 0 });
    }
    return { wardens: wardens, hides: hides, bell: bell, gaps: gaps };
  }
  var LEVELS = [];
  for (var y = 0; y < 32; y++) {
    for (var t = 0; t < 4; t++) {
      var p = yardParams(y);
      LEVELS.push({
        n: y * 4 + t + 1, yard: y + 1, tide: TIDES[t].name,
        name: YARD_NAMES[y], district: DISTRICTS[Math.floor(y / 4)],
        wardens: p.wardens, hides: p.hides, bell: p.bell, gaps: p.gaps,
        kinds: WARDEN_KINDS.slice(0, Math.min(9, 3 + Math.floor(y / 5)))
          .map(function (k) { return k.kind; })
      });
    }
  }
  function totals() {
    var w = 0, h = 0, b = 0;
    LEVELS.forEach(function (l) { w += l.wardens; h += l.hides; b += l.bell; });
    return {
      yards: 32, tides: 4, levels: LEVELS.length, medals: LEVELS.length * 3,
      districts: DISTRICTS.length, kinds: WARDEN_KINDS.length,
      wardenShifts: w, hides: h, bells: b, tools: TOOLS.length
    };
  }
  var api = { DISTRICTS: DISTRICTS, YARD_NAMES: YARD_NAMES, TIDES: TIDES,
    WARDEN_KINDS: WARDEN_KINDS, TOOLS: TOOLS, LEVELS: LEVELS, totals: totals };
  if (typeof module !== 'undefined') module.exports = api;
  root.CAMPAIGN = api;
})(typeof window !== 'undefined' ? window : globalThis);
