# WHEN THE ECHO KNOCKS

[![make.fun](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm19-20261217/rank.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm19-20261217/reward.svg)](https://make.fun/c/best-stealth-game-20261216-1200)

**Your echo knocks 3.5 seconds late. Wardens answer it, not you —
be gone when it speaks.**

A top-down stealth game in the flooded bell-foundries: **32 yards
x 4 tides = 128 levels, 8 districts, 9 warden kinds, 384 medals,
664 warden shifts, 756 hides, 6 priced tools, $65,600 of bells**
(summed from the campaign data by `tools/verify.mjs`, never typed
twice). Every step leaves an echo that sounds where you stood:
at Dawn walking echoes knock after **3.5 seconds**, sprinting
after **2.5 seconds** and louder, crouching is silent but slow.
Each tide moves the rules — patrol speed, cone reach and echo
delay all change from Dawn to Midnight (2.0s), so the same yard
plays four different ways. A warden who hears an echo
investigates that empty corner — *she thinks you are here* —
then searches while her interest decays to zero. Slip past while
she hunts your past.

In level 65, Lantern Yard at Dawn, you carry the **$500 bell**
with a $118 purse and detection at a near-miss 86%: **sprint the
sluice in 4s** and your echo knocks 2.5s behind you, **crouch
silent for 11s** and lose the $60 medal, or **pebble the canal
for $18** so Captain Sorrel Vane hunts the wrong bank. Caught in
a cone, the $500 bell is Sorrel's. Five named wardens hold the
yard with live countdowns: Sorrel turns in 0.4s, Bram dozes and
wakes in 4.0s, Tove watches with a fixed cone, Ansel searches at
38% and losing you, Mireille patrols the canal. Nine warden
kinds play differently across the campaign — Patrollers loop,
Listeners hear echoes twice as far, Lanterns sweep wide cones,
Sweepers turn fast, Bellkeepers reach an echo before it fades,
Dozers wake only on loud echoes, Watchers never move their cone,
Searchers decay slowest, and Captain Sorrel Vane hears farthest
and searches longest. Six priced tools each carry a loss: pebble
$18 (search +2s), muffle wraps $26 (8s silent, crouch speed),
wind chime $34 (three echoes, every warden hears ring 3), dust
veil $41 (breaks a cone for 2s, glitter echoes at 1s), borrowed
sandals $52 (5s silent sprint, then one loud squeak), sluice key
$63 (side gate, but the gate bell tolls). Detection peaking at
70–99% is a near miss; finishing under 70% is *never noticed*
and earns the third medal, and every level ends in a debrief:
where she thought you were is where you were 3.5 seconds ago. A
headless bot searching sprint/walk/crouch/pebble/muffle per cover
gap finishes **all 128 levels never noticed**, spends $342 across
the campaign and never peaks above 60% — measured, not claimed.

Play: WASD or arrows move, Shift sprint, C crouch, 1–6 tools,
E bell/exit, G yard grid, T next tide, R retry. Serve the folder
and open `game/index.html` in a desktop browser; no network, no
build. Verify counts, echo rules and the bot campaign with
`node tools/verify.mjs`; re-render the screenshots with
`python3 tools/render-screenshots.py`.
