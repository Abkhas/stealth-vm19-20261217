// Verify WHEN THE ECHO KNOCKS: campaign sums, echo rules, bot proof
// over all 128 levels, warden roster and tool pricing. Exit 1 on
// any failure; every headline number in README/screenshots is
// checked against the summed data here.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const C = require('../game/campaign.js');
const E = require('../game/echo.js');
const B = require('../game/bot.js');
const W = require('../game/wardens.js');
let checks = 0, failed = 0;
function ok(cond, label) {
  checks++;
  if (!cond) { failed++; console.log('FAIL', label); }
  else console.log('ok  ', label);
}
const t = C.totals();
ok(t.yards === 32 && t.tides === 4 && t.levels === 128, '32 yards x 4 tides = 128 levels');
ok(t.medals === 384, '384 medals (3 per level)');
ok(t.districts === 8 && t.kinds === 9, '8 districts, 9 warden kinds');
ok(t.wardenShifts === 664, '664 warden shifts summed');
ok(t.hides === 756, '756 hides summed');
ok(t.bells === 65600, '$65,600 of bells summed');
ok(t.tools === 6, '6 priced tools');
ok(C.TOOLS.every((x) => x.price > 0 && x.gain && x.loss), 'every tool priced with a loss');
ok(C.LEVELS[64].n === 65 && C.LEVELS[64].name === 'Lantern Yard' &&
   C.LEVELS[64].bell === 500 && C.LEVELS[64].tide === 'Dawn',
   'cover level 65 Lantern Yard Dawn $500 bell');
ok(E.echoDelay('walk', C.TIDES[0]) === 3.5, 'Dawn walk echo 3.5s');
ok(E.echoDelay('sprint', C.TIDES[0]) === 2.5, 'Dawn sprint echo 2.5s');
ok(E.echoDelay('crouch', C.TIDES[0]) === null, 'crouch is silent');
ok(E.echoDelay('walk', C.TIDES[3]) === 2.0, 'Midnight walk echo 2.0s');
ok(E.grade(86) === 'NEAR MISS' && E.grade(60) === 'NEVER NOTICED' &&
   E.grade(100) === 'CAUGHT', 'grade bands 70/100');
const bot = B.solveCampaign(C);
ok(bot.solved === 128 && bot.total === 128, 'bot finishes 128/128 never noticed');
ok(bot.spent === 342, 'bot spent $342 across the campaign');
ok(bot.worstPeak === 60, 'bot worst detection peak 60%');
ok(bot.failed.length === 0, 'no level fails the bot proof');
ok(W.ROSTER.length === 5 && W.ROSTER[0].name === 'Sorrel Vane', '5 named cover wardens');
ok(W.BLOCKERS.length === 9, '9 cover blockers for cone LOS');
const cover = B.solveLevel(C.LEVELS[64], C.TIDES[0]);
ok(cover && cover.peak < 70, 'cover level bot peak under 70: ' + (cover && cover.peak));
console.log(`\n${checks - failed}/${checks} checks passed; bot ${bot.solved}/${bot.total}` +
  ` unseen, spent $${bot.spent}, worst peak ${bot.worstPeak}%`);
process.exit(failed ? 1 : 0);
