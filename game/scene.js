// Canvas scene: flooded bell-foundry yard, big wardens, saturated
// cones, canal, awnings, crates, hedges, bronze bells — the same
// layout and palette as tools/render-screenshots.py cover state.
(function (root) {
  'use strict';
  var INK = '#2b1e10', CREAM = '#fff8e6', GOLD = '#e9b224', RED = '#c62c18';
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  }
  function pill(ctx, x, y, text, sz, bg, fg) {
    ctx.font = 'bold ' + sz + 'px sans-serif';
    var w = ctx.measureText(text).width + 20;
    rr(ctx, x - w / 2, y, w, sz + 13, 9);
    ctx.fillStyle = bg || CREAM; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = fg || INK; ctx.fillText(text, x - w / 2 + 10, y + sz + 4);
  }
  function awning(ctx, x, y, w, h, c1) {
    for (var i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? c1 : CREAM;
      ctx.fillRect(x + w * i / 6, y, w / 6, h);
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h);
  }
  function crate(ctx, x, y, s) {
    ctx.fillStyle = '#ac763e'; ctx.fillRect(x, y, s, s);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(x, y, s, s);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + s, y + s);
    ctx.moveTo(x + s, y); ctx.lineTo(x, y + s); ctx.stroke();
  }
  function bell(ctx, x, y, s) {
    ctx.fillStyle = GOLD; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, s, Math.PI, 0); ctx.fill(); ctx.stroke();
    ctx.fillRect(x - s, y - 2, 2 * s, s * 0.42); ctx.strokeRect(x - s, y - 2, 2 * s, s * 0.42);
    ctx.beginPath(); ctx.arc(x, y + s * 0.55, 6, 0, 7); ctx.fillStyle = INK; ctx.fill();
  }
  function hedge(ctx, x, y, w, h) {
    rr(ctx, x, y, w, h, 18); ctx.fillStyle = '#3e803a'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#569e44';
    for (var i = 0; i < w * h / 900; i++) {
      ctx.beginPath();
      ctx.ellipse(x + 14 + (i * 37) % (w - 24), y + 10 + (i * 23) % (h - 18), 10, 6, 0, 0, 7);
      ctx.fill();
    }
  }
  function cone(ctx, w) {
    ctx.beginPath(); ctx.moveTo(w.x, w.y);
    ctx.arc(w.x, w.y, w.coneLen, w.ang - w.coneHalf, w.ang + w.coneHalf);
    ctx.closePath();
    ctx.fillStyle = w.state === 'doze' ? 'rgba(150,110,220,0.42)' : 'rgba(246,128,20,0.5)';
    ctx.fill(); ctx.strokeStyle = RED; ctx.lineWidth = 3; ctx.stroke();
  }
  function warden(ctx, w) {
    ctx.save(); ctx.translate(w.x, w.y); ctx.rotate(w.ang);
    ctx.fillStyle = w.robe; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(0, 0, 34, 29, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, 0, 26, 22, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = '#f4ca96'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(15, 0, 16, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.beginPath(); ctx.moveTo(15, -20); ctx.lineTo(15, 20); ctx.lineTo(38, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd65c'; rr(ctx, 34, 16, 20, 24, 4); ctx.fill(); ctx.stroke();
    ctx.restore();
    if (w.state === 'doze') { ctx.fillStyle = '#264a76'; ctx.font = 'bold 20px sans-serif';
      ctx.fillText('z z', w.x + 28, w.y - 38); }
  }
  function draw(ctx, s) {
    var night = s.tide.name === 'Midnight';
    ctx.fillStyle = '#faeecd'; ctx.fillRect(0, 0, 1024, 640);
    // cobbles
    for (var ty = 46; ty < 596; ty += 38) for (var tx = 8; tx < 744; tx += 38) {
      ctx.fillStyle = night ? ((tx / 38 + ty / 38) % 2 ? '#3a3e60' : '#323656')
        : ((tx / 38 + ty / 38) % 2 ? '#f2d69e' : '#e8c486');
      ctx.fillRect(tx, ty, 38, 38);
    }
    // canal
    ctx.beginPath(); ctx.moveTo(8, 470); ctx.lineTo(430, 470);
    ctx.lineTo(560, 596); ctx.lineTo(8, 596); ctx.closePath();
    ctx.fillStyle = night ? '#1e466e' : '#3482a8'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    awning(ctx, 60, 118, 150, 44, RED); awning(ctx, 470, 96, 160, 44, '#0a6964');
    awning(ctx, 96, 330, 130, 40, GOLD);
    crate(ctx, 250, 190, 54); crate(ctx, 306, 202, 46); crate(ctx, 560, 330, 54);
    crate(ctx, 150, 392, 48); crate(ctx, 646, 196, 44);
    hedge(ctx, 296, 282, 132, 54); hedge(ctx, 590, 420, 120, 56); hedge(ctx, 52, 196, 104, 48);
    bell(ctx, 668, 272, 32); bell(ctx, 196, 262, 24); bell(ctx, 88, 292, 20);
    ctx.fillStyle = '#78bedc'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(526, 182, 40, 32, 0, 0, 7); ctx.fill(); ctx.stroke();
    bell(ctx, 526, 178, 13);
    // sluice exit
    ctx.fillStyle = '#46965a'; ctx.fillRect(648, 520, 88, 76);
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(648, 520, 88, 76);
    pill(ctx, 692, 492, 'SLUICE · EXIT', 14, '#d6f2d6');
    s.wardens.forEach(function (w) { cone(ctx, w); });
    s.wardens.forEach(function (w) { warden(ctx, w); });
    // pending echoes: ghost footprints counting down
    s.echoes.forEach(function (e) {
      ctx.strokeStyle = RED; ctx.lineWidth = 3;
      [26, 44].forEach(function (r) {
        ctx.beginPath(); ctx.ellipse(e.x, e.y, r, r * 0.7, 0, 0, 7); ctx.stroke();
      });
      pill(ctx, e.x, e.y - 62, 'echo knocks in ' + Math.max(0, e.at - s.clock).toFixed(1) + 's', 13, '#ffe0d6');
    });
    s.rings.forEach(function (r) {
      ctx.strokeStyle = RED; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(r.x, r.y, 52, 36, 0, 0, 7); ctx.stroke();
    });
    // player with the bell
    var p = s.player;
    ctx.fillStyle = '#0a6964'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 27, 23, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f4ca96';
    ctx.beginPath(); ctx.arc(p.x + 12 * Math.cos(p.ang), p.y + 12 * Math.sin(p.ang), 14, 0, 7);
    ctx.fill(); ctx.stroke();
    bell(ctx, p.x - 16, p.y + 16, 17);
    pill(ctx, p.x, p.y + 34, 'you · bell on your back', 13, '#d6f2d6');
    // guard state labels with live countdowns
    var labels = {
      'Sorrel Vane': 'Sorrel · turns in ' + s.wardens[0].timer.toFixed(1) + 's',
      'Bram': s.wardens[1].state === 'doze' ? 'Bram · dozing, wakes in ' + s.wardens[1].timer.toFixed(1) + 's' : 'Bram · awake!',
      'Tove': 'Tove · watching',
      'Ansel': 'Ansel · ' + s.wardens[3].state + ' ' + Math.round(s.wardens[3].interest || 0) + '%',
      'Mireille': 'Mireille · ' + s.wardens[4].state
    };
    pill(ctx, 560, 236, labels['Sorrel Vane'], 15);
    pill(ctx, 252, 86, labels.Bram, 14);
    pill(ctx, 676, 172, labels.Tove, 14);
    pill(ctx, 210, 238, labels.Ansel, 14);
    pill(ctx, 470, 486, labels.Mireille, 13);
    pill(ctx, 376, 52, s.msg.length > 72 ? s.msg.slice(0, 72) : s.msg, 15, INK, GOLD);
    if (s.peak >= 70 && s.state === 'play') {
      pill(ctx, 330, 352, 'NEAR MISS ' + s.peak + '% — her cone brushed you', 15, RED, CREAM);
    }
    if (s.state !== 'play') pill(ctx, 376, 300, s.state === 'won' ? 'UNSEEN — GRADE ' + (s.peak < 70 ? 'S' : 'A') : 'CAUGHT', 30, s.state === 'won' ? '#2c8048' : RED, CREAM);
    // top bar
    ctx.fillStyle = INK; ctx.fillRect(0, 0, 1024, 46);
    ctx.fillStyle = GOLD; ctx.font = 'bold 19px sans-serif';
    ctx.fillText('WHEN THE ECHO KNOCKS', 10, 22);
    ctx.fillStyle = CREAM; ctx.font = 'bold 13px sans-serif';
    ctx.fillText('LEVEL ' + s.level.n + ' OF 128', 10, 40);
    ctx.font = 'bold 14px sans-serif'; ctx.fillText(s.level.name, 278, 18);
    ctx.font = '12px sans-serif'; ctx.fillStyle = '#d2be96';
    ctx.fillText(s.level.district + ' · ' + s.tide.name + ' · echo ' + s.tide.echoWalk + 's', 278, 37);
    pill(ctx, 618, 8, '1 Steal $' + s.level.bell + ' bell  2 Out unseen', 13);
    ctx.fillStyle = GOLD; ctx.font = 'bold 17px sans-serif';
    ctx.fillText('$' + s.purse, 782, 20);
    ctx.fillStyle = CREAM; ctx.font = '12px sans-serif';
    ctx.fillText('0:' + String(Math.floor(s.clock)).padStart(2, '0') + ' · peak ' + s.peak + '%', 782, 38);
    pill(ctx, 962, 8, s.detection > 40 ? 'HUNTED' : 'WARY', 14, RED, CREAM);
    // right rail
    ctx.fillStyle = '#faeecd'; ctx.fillRect(744, 46, 280, 550);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(744, 46, 280, 550);
    ctx.fillStyle = INK; ctx.font = 'bold 19px sans-serif';
    ctx.fillText('NEXT MOVE', 758, 74);
    var opts = [['SPRINT NOW · 4s to sluice', 'echo ' + s.tide.echoSprint + 's behind you · seen +0%', '#d6f2d6'],
      ['CROUCH · 11s silent', 'no echo · lose the $60 medal', '#fff4c8'],
      ['PEBBLE the canal · $18', 'she hunts wrong bank · search +2s', '#ffe0d6']];
    opts.forEach(function (o, i) {
      var y = 82 + i * 54;
      rr(ctx, 756, y, 256, 48, 8); ctx.fillStyle = o[2]; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = INK; ctx.font = 'bold 15px sans-serif'; ctx.fillText(o[0], 766, y + 20);
      ctx.font = '13px sans-serif'; ctx.fillStyle = '#5a3c1e'; ctx.fillText(o[1], 766, y + 39);
    });
    ctx.fillStyle = INK; ctx.font = 'bold 17px sans-serif';
    ctx.fillText('THE FOUNDRY WATCH', 758, 262);
    s.wardens.forEach(function (w, i) {
      var y = 274 + i * 37;
      ctx.fillStyle = w.robe; ctx.beginPath(); ctx.arc(766, y + 8, 8, 0, 7); ctx.fill();
      ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = INK; ctx.font = 'bold 15px sans-serif'; ctx.fillText(w.name, 784, y + 8);
      ctx.font = '12px sans-serif'; ctx.fillStyle = '#5a3c1e';
      ctx.fillText(w.kind + ' · ' + w.state + (w.timer ? ' ' + w.timer.toFixed(1) + 's' : ''), 784, y + 25);
      ctx.strokeStyle = INK; ctx.strokeRect(940, y, 56, 10);
      ctx.fillStyle = w.robe;
      ctx.fillRect(940, y, 56 * Math.min(1, (w.interest || 0) / 100), 10);
    });
    ctx.fillStyle = INK; ctx.font = 'bold 14px sans-serif';
    ctx.fillText('TOOLS · priced, each with a loss', 758, 478);
    s.C.TOOLS.forEach(function (t, i) {
      var x = 756 + (i % 2) * 132, y = 488 + Math.floor(i / 2) * 30;
      rr(ctx, x, y, 126, 25, 6); ctx.fillStyle = CREAM; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = INK; ctx.font = 'bold 12px sans-serif';
      ctx.fillText((i + 1) + ' ' + t.name.split(' ')[0] + ' $' + t.price, x + 8, y + 17);
    });
    // footer
    ctx.fillStyle = INK; ctx.fillRect(0, 596, 1024, 44);
    ctx.fillStyle = CREAM; ctx.font = 'bold 14px sans-serif';
    ctx.fillText('WASD move · Shift sprint (echo ' + s.tide.echoSprint + 's, loud) · C crouch (silent) · 1-6 tools · E bell/exit · G yard grid · R retry', 14, 614);
    ctx.fillStyle = GOLD; ctx.font = 'bold 15px sans-serif';
    ctx.fillText('32 YARDS x 4 TIDES = 128 LEVELS · 8 DISTRICTS · 9 WARDEN KINDS · 384 MEDALS · BOT 128/128 UNSEEN', 14, 633);
    if (s.grid) {
      ctx.fillStyle = 'rgba(250,238,205,0.97)'; ctx.fillRect(60, 70, 640, 500);
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(60, 70, 640, 500);
      ctx.fillStyle = INK; ctx.font = 'bold 24px sans-serif';
      ctx.fillText('THE FOUNDRY ALMANAC — 128 levels', 84, 106);
      s.C.LEVELS.forEach(function (l, i) {
        var x = 84 + (i % 16) * 38, y = 126 + Math.floor(i / 16) * 44;
        rr(ctx, x, y, 34, 38, 6);
        ctx.fillStyle = i === s.levelIdx ? GOLD : (i < s.levelIdx ? '#96d296' : '#eee2c4');
        ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = INK; ctx.font = 'bold 12px sans-serif';
        ctx.fillText(String(l.n), x + 6, y + 23);
      });
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText('664 warden shifts · 756 hides · $65,600 bells · bot 128/128 unseen', 84, 530);
    }
  }
  root.SCENE = { draw: draw };
})(typeof window !== 'undefined' ? window : globalThis);
