// Warden roster for the playable yard: five named wardens with
// patrol beats, states and countdowns — the same five the cover
// shows (Sorrel turns in 0.4s, Bram dozing wakes in 4.0s, Tove
// watching, Ansel searching 38%, Mireille patrolling the canal).
(function (root) {
  'use strict';
  var ROSTER = [
    { name: 'Sorrel Vane', kind: 'Captain Sorrel Vane', x: 560, y: 300, ang: 2.55,
      robe: '#c62c18', state: 'patrol', beat: [[560, 300], [620, 380], [500, 420], [470, 320]],
      speed: 42, coneLen: 215, coneHalf: 0.52, hear: 2.2, searchSecs: 12, timer: 0.4 },
    { name: 'Bram', kind: 'Dozer', x: 300, y: 140, ang: 0.9,
      robe: '#74368c', state: 'doze', beat: [[300, 140]], speed: 0,
      coneLen: 165, coneHalf: 0.46, hear: 0.6, searchSecs: 4, timer: 4.0 },
    { name: 'Tove', kind: 'Watcher', x: 676, y: 130, ang: 2.2,
      robe: '#264a76', state: 'watch', beat: [[676, 130]], speed: 0,
      coneLen: 185, coneHalf: 0.42, hear: 1.2, searchSecs: 7, timer: 0 },
    { name: 'Ansel', kind: 'Searcher', x: 210, y: 300, ang: -0.4,
      robe: '#f68014', state: 'search', beat: [[210, 300], [260, 250], [180, 240]],
      speed: 36, coneLen: 175, coneHalf: 0.5, hear: 1.3, searchSecs: 11, timer: 6.8, interest: 38 },
    { name: 'Mireille', kind: 'Patroller', x: 470, y: 440, ang: 3.6,
      robe: '#2c8048', state: 'patrol', beat: [[470, 440], [380, 452], [560, 452]],
      speed: 48, coneLen: 180, coneHalf: 0.48, hear: 1.0, searchSecs: 6, timer: 2.2 }
  ];
  var BLOCKERS = [ // cover rects: cones and movement respect these
    { x: 60, y: 118, w: 150, h: 44 }, { x: 470, y: 96, w: 160, h: 44 },
    { x: 96, y: 330, w: 130, h: 40 }, { x: 250, y: 190, w: 100, h: 66 },
    { x: 296, y: 282, w: 132, h: 54 }, { x: 52, y: 196, w: 104, h: 48 },
    { x: 590, y: 420, w: 120, h: 56 }, { x: 560, y: 330, w: 54, h: 54 },
    { x: 486, y: 150, w: 80, h: 64 }
  ];
  function freshWardens(tide) {
    return ROSTER.map(function (w) {
      var c = JSON.parse(JSON.stringify(w));
      c.speed *= tide ? tide.patrol : 1;
      c.coneLen *= tide ? tide.cone : 1;
      c.wp = 1; c.interest = c.interest || 0; c.tx = null; c.ty = null;
      return c;
    });
  }
  var api = { ROSTER: ROSTER, BLOCKERS: BLOCKERS, freshWardens: freshWardens };
  if (typeof module !== 'undefined') module.exports = api;
  root.WARDENS = api;
})(typeof window !== 'undefined' ? window : globalThis);
