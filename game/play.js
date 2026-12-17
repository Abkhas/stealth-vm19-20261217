// WHEN THE ECHO KNOCKS — playable canvas stealth.
// WASD/arrows move, Shift sprint (echo 2.5s at Dawn, loud), C crouch
// (silent), 1-6 priced tools, E take bell / exit, G yard grid,
// T next tide, R retry. Wardens answer echoes, not footsteps:
// a heard echo sends its warden to where you were, to search while
// her interest decays. Detection 100% = caught, bell lost.
(function () {
  'use strict';
  var cv = document.getElementById('game'), ctx = cv.getContext('2d');
  var C = window.CAMPAIGN, E = window.ECHO, W = window.WARDENS;
  var levelIdx = 64, tide = C.TIDES[0], level = C.LEVELS[levelIdx];
  var player, wardens, echoes, rings, keys = {}, state, purse, peak,
      detection, clock, hasBell, toolUntil, grid, msg, lastEchoAt;
  function reset() {
    tide = C.TIDES[levelIdx % 4]; level = C.LEVELS[levelIdx];
    player = { x: 282, y: 442, ang: -0.6, mode: 'walk' };
    wardens = W.freshWardens(tide);
    echoes = []; rings = []; state = 'play'; purse = 118; peak = 86;
    detection = 0; clock = 17; hasBell = true; toolUntil = {}; grid = false;
    msg = 'Your echo knocks ' + tide.echoWalk + 's late — wardens answer it, not you.';
    lastEchoAt = 0;
  }
  function blocked(x, y) {
    if (x < 24 || x > 728 || y < 62 || y > 580) return true;
    if (y > 472 && x < 430 + (y - 472) * 1.03) return true; // canal
    return W.BLOCKERS.some(function (b) {
      return x > b.x - 8 && x < b.x + b.w + 8 && y > b.y - 8 && y < b.y + b.h + 8;
    });
  }
  function losBlocked(x0, y0, x1, y1) {
    for (var t = 0.08; t < 0.95; t += 0.06) {
      var x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (W.BLOCKERS.some(function (b) {
        return x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h;
      })) return true;
    }
    return false;
  }
  function inCone(w, x, y) {
    var dx = x - w.x, dy = y - w.y, dist = Math.hypot(dx, dy);
    if (dist > w.coneLen || w.state === 'doze') return 0;
    var da = Math.atan2(dy, dx) - w.ang;
    while (da > Math.PI) da -= 2 * Math.PI;
    while (da < -Math.PI) da += 2 * Math.PI;
    if (Math.abs(da) > w.coneHalf) return 0;
    if (losBlocked(w.x, w.y, x, y)) return 0;
    return 1 - dist / w.coneLen;
  }
  function queueEcho(mode) {
    var delay = E.echoDelay(mode, tide);
    if (delay === null) return;
    echoes.push({ x: player.x, y: player.y, at: clock + delay,
      radius: E.echoRadius(mode), mode: mode });
  }
  function useTool(n) {
    var tool = C.TOOLS[n - 1];
    if (!tool || purse < tool.price) { msg = 'Not enough purse for that tool.'; return; }
    purse -= tool.price;
    if (n === 1) { // pebble: nearest warden hunts the canal bank
      var w = wardens[0]; w.state = 'investigate'; w.tx = 150; w.ty = 452;
      w.timer = w.searchSecs + 2; msg = 'Pebble: Sorrel hunts the wrong bank (search +2s).';
    } else if (n === 2) { toolUntil.muffle = clock + 8; msg = 'Muffle wraps: 8s silent, crouch speed.'; }
    else if (n === 3) {
      [[-90, 0], [90, -40], [0, 80]].forEach(function (o) {
        echoes.push({ x: player.x + o[0], y: player.y + o[1], at: clock + 0.6, radius: 170, mode: 'chime' });
      });
      msg = 'Wind chime: 3 echoes — every warden hears ring 3.';
    } else if (n === 4) { toolUntil.veil = clock + 2; msg = 'Dust veil: cones broken 2s, glitter echoes at 1s.';
      echoes.push({ x: player.x, y: player.y, at: clock + 1, radius: 120, mode: 'walk' });
    } else if (n === 5) { toolUntil.sandals = clock + 5; msg = 'Borrowed sandals: 5s silent sprint, then a squeak.'; }
    else if (n === 6) { msg = 'Sluice key: side gate open — the gate bell tolls once.';
      echoes.push({ x: 692, y: 540, at: clock + 0.4, radius: 220, mode: 'sprint' }); }
  }
  function step(dt) {
    if (state !== 'play') return;
    clock += dt;
    var dx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
    var dy = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
    var muffled = toolUntil.muffle > clock, sandals = toolUntil.sandals > clock;
    if (toolUntil.sandals && toolUntil.sandals <= clock && !toolUntil.squeaked) {
      toolUntil.squeaked = true;
      echoes.push({ x: player.x, y: player.y, at: clock, radius: 200, mode: 'sprint' });
      msg = 'The sandals squeak — one loud echo, right now.';
    }
    player.mode = muffled ? 'muffle' : (keys.c ? 'crouch' :
      ((keys.shift && !sandals) ? 'sprint' : 'walk'));
    var speed = player.mode === 'sprint' || sandals ? 205 :
      (player.mode === 'walk' ? 128 : 74);
    if (dx || dy) {
      var m = Math.hypot(dx, dy);
      var nx = player.x + dx / m * speed * dt, ny = player.y + dy / m * speed * dt;
      if (!blocked(nx, player.y)) player.x = nx;
      if (!blocked(player.x, ny)) player.y = ny;
      player.ang = Math.atan2(dy, dx);
      if (!sandals && clock - lastEchoAt > 0.55) { queueEcho(player.mode); lastEchoAt = clock; }
    }
    // echoes knock
    echoes = echoes.filter(function (e) {
      if (e.at > clock) return true;
      rings.push({ x: e.x, y: e.y, r: 12, until: clock + 1.1 });
      wardens.forEach(function (w) {
        var dist = Math.hypot(w.x - e.x, w.y - e.y);
        if (dist < e.radius * w.hear) {
          if (w.state === 'doze' && e.mode === 'sprint') { w.state = 'search'; w.timer = w.searchSecs; }
          else if (w.state !== 'watch') {
            w.state = 'investigate'; w.tx = e.x; w.ty = e.y;
            w.timer = w.searchSecs; w.interest = 100;
          }
          msg = w.name + ' answers the echo — she thinks you are there.';
        }
      });
      return false;
    });
    rings = rings.filter(function (r) { return r.until > clock; });
    // wardens
    var seen = 0;
    wardens.forEach(function (w) {
      w.timer = Math.max(0, w.timer - dt);
      if (w.state === 'doze') { if (w.timer <= 0) { w.state = 'patrol'; w.timer = 6; } }
      else if (w.state === 'watch') { /* cone fixed */ }
      else if (w.state === 'investigate' || w.state === 'search') {
        var tx = w.tx !== null && w.tx !== undefined ? w.tx : w.x;
        var ty = w.ty !== null && w.ty !== undefined ? w.ty : w.y;
        var d = Math.hypot(tx - w.x, ty - w.y);
        if (d > 14) {
          w.ang = Math.atan2(ty - w.y, tx - w.x);
          w.x += Math.cos(w.ang) * w.speed * 1.25 * dt;
          w.y += Math.sin(w.ang) * w.speed * 1.25 * dt;
        } else {
          w.state = 'search'; w.ang += dt * 1.4;
          w.interest = Math.max(0, 100 * w.timer / w.searchSecs);
          if (w.timer <= 0) { w.state = 'patrol'; w.interest = 0; }
        }
      } else { // patrol beat
        var wp = w.beat[w.wp % w.beat.length];
        var dd = Math.hypot(wp[0] - w.x, wp[1] - w.y);
        if (dd < 12) { w.wp++; w.timer = 2.5; }
        else {
          w.ang = Math.atan2(wp[1] - w.y, wp[0] - w.x);
          w.x += Math.cos(w.ang) * w.speed * dt;
          w.y += Math.sin(w.ang) * w.speed * dt;
        }
      }
      seen = Math.max(seen, inCone(w, player.x, player.y));
    });
    if (toolUntil.veil > clock) seen = 0;
    detection = seen > 0 ? Math.min(100, detection + dt * 46 * (0.4 + seen))
      : Math.max(0, detection - dt * 26);
    peak = Math.max(peak, Math.round(detection));
    if (detection >= 100) { state = 'caught'; msg = 'Caught in the cone — the $' + level.bell + ' bell is Sorrel\'s.'; }
    if (player.x > 648 && player.y > 512 && hasBell) {
      state = 'won';
      msg = 'UNSEEN grade ' + (peak < 70 ? 'S' : 'A') + ' — where she thought you were is where you were ' +
        tide.echoWalk + 's ago. Enter: next level.';
    }
  }
  document.addEventListener('keydown', function (ev) {
    var k = ev.key.toLowerCase();
    keys[k] = true; if (ev.key === 'Shift') keys.shift = true;
    if (k >= '1' && k <= '6') useTool(Number(k));
    if (k === 'r') reset();
    if (k === 'g') grid = !grid;
    if (k === 't') { levelIdx = Math.min(127, levelIdx + 1); reset(); }
    if (k === 'enter' && state === 'won') { levelIdx = Math.min(127, levelIdx + 1); reset(); }
    if (k.startsWith('arrow')) ev.preventDefault();
  });
  document.addEventListener('keyup', function (ev) {
    keys[ev.key.toLowerCase()] = false;
    if (ev.key === 'Shift') keys.shift = false;
  });
  reset();
  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    step(dt);
    window.SCENE.draw(ctx, { C: C, level: level, tide: tide, player: player,
      wardens: wardens, echoes: echoes, rings: rings, clock: clock,
      purse: purse, peak: peak, detection: detection, state: state,
      msg: msg, grid: grid, levelIdx: levelIdx });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
