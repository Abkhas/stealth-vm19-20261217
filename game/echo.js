// Echo rules — the learnable loop. Every step queues an echo that
// sounds where you stood, late: walk 3s, sprint 2s and louder,
// crouch silent. Wardens answer the echo, never the step itself.
(function (root) {
  'use strict';
  function echoDelay(mode, tide) {
    if (mode === 'crouch' || mode === 'muffle') return null; // silent
    if (mode === 'sprint') return tide ? tide.echoSprint : 2.0;
    return tide ? tide.echoWalk : 3.0;
  }
  function echoRadius(mode) {
    if (mode === 'sprint') return 190;
    if (mode === 'walk') return 120;
    return 0;
  }
  // Detection peak for crossing one cover gap with one strategy.
  // Seen% rises while inside a cone's blind window overrun; a heard
  // echo pulls the warden to where you were, adding interest unless
  // you are already gone (echo delay > time since leaving the gap).
  function gapPeak(gap, strategy, tide) {
    var speed = { sprint: 1.0, walk: 0.62, crouch: 0.36, pebble: 0.62, muffle: 0.36 };
    var rate = { sprint: 46, walk: 32, crouch: 11, pebble: 32, muffle: 11 };
    var cross = gap.cross / speed[strategy];
    var overrun = Math.max(0, cross - gap.blind);
    var seen = Math.min(100, overrun * rate[strategy]);
    var delay = echoDelay(strategy === 'pebble' ? 'walk' : strategy, tide);
    var heard = 0;
    if (delay !== null && gap.listener) {
      // Listener hears the echo; safe only if you clear before it knocks.
      heard = cross + delay < gap.blind + 2.5 ? 20 : 78;
      if (strategy === 'pebble') heard = 8; // she hunts the wrong bank
    }
    if (strategy === 'pebble') seen *= 0.35; // gaze pulled away
    return Math.round(Math.max(seen, heard));
  }
  function grade(peak) {
    if (peak >= 100) return 'CAUGHT';
    if (peak >= 70) return 'NEAR MISS';
    return 'NEVER NOTICED';
  }
  var api = { echoDelay: echoDelay, echoRadius: echoRadius, gapPeak: gapPeak, grade: grade };
  if (typeof module !== 'undefined') module.exports = api;
  root.ECHO = api;
})(typeof window !== 'undefined' ? window : globalThis);
