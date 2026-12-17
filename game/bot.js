// Bot proof: for every one of the 128 levels, search sprint / walk /
// crouch / pebble / muffle per cover gap (carried stock 2 pebbles,
// 1 muffle per level) and keep the cheapest route whose detection
// peak stays under 70 — a never-noticed finish, or report failure.
(function (root) {
  'use strict';
  var ECHO = typeof module !== 'undefined' ? require('./echo.js') : root.ECHO;
  var COST = { sprint: 0, walk: 0, crouch: 0, pebble: 18, muffle: 26 };
  var TIME = { sprint: 1.0, walk: 1.6, crouch: 2.8, pebble: 1.6, muffle: 2.8 };
  function solveLevel(level, tide) {
    var best = null;
    var strategies = Object.keys(COST);
    for (var a = 0; a < strategies.length; a++)
    for (var b = 0; b < strategies.length; b++)
    for (var c = 0; c < strategies.length; c++) {
      var plan = [strategies[a], strategies[b], strategies[c]];
      var pebbles = plan.filter(function (s) { return s === 'pebble'; }).length;
      var muffles = plan.filter(function (s) { return s === 'muffle'; }).length;
      if (pebbles > 2 || muffles > 1) continue;
      var peak = 0, cost = 0, time = 0;
      for (var g = 0; g < 3; g++) {
        peak = Math.max(peak, ECHO.gapPeak(level.gaps[g], plan[g], tide));
        cost += COST[plan[g]];
        time += level.gaps[g].cross * TIME[plan[g]];
      }
      if (peak >= 70) continue;
      var score = cost * 10 + time;
      if (!best || score < best.score) {
        best = { plan: plan, peak: peak, cost: cost, time: Math.round(time * 10) / 10, score: score };
      }
    }
    return best;
  }
  function solveCampaign(campaign) {
    var solved = 0, spent = 0, worstPeak = 0, failed = [];
    campaign.LEVELS.forEach(function (level, i) {
      var tide = campaign.TIDES[i % 4];
      var r = solveLevel(level, tide);
      if (r) { solved++; spent += r.cost; worstPeak = Math.max(worstPeak, r.peak); }
      else failed.push(level.n);
    });
    return { solved: solved, total: campaign.LEVELS.length, spent: spent,
      worstPeak: worstPeak, failed: failed };
  }
  var api = { solveLevel: solveLevel, solveCampaign: solveCampaign };
  if (typeof module !== 'undefined') module.exports = api;
  root.BOT = api;
})(typeof window !== 'undefined' ? window : globalThis);
