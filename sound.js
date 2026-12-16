'use strict';

// One dry, mono Web Audio track per turn. All distances and speeds use the model's clock.

function makeTurnSound(context, ms, mask, emptyStart = false) {
  const rate = 32000, seconds = ms / 1000;
  const track = context.createBuffer(1, Math.ceil(rate * (seconds + .15)), rate);
  const pcm = track.getChannelData(0);
  let seed = 0x137 + mask;
  function noise() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 2147483648 - 1;
  }
  // Filtered friction and short bursts of paper fibres, with a soft attack and tail.
  function rustle(at, length, volume, low, high) {
    let slow = 0, fast = 0;
    const start = Math.round(at * rate);
    for (let i = 0; i < length * rate; i++) {
      const x = noise(), u = i / (length * rate);
      slow += low * (x - slow);
      fast += high * (x - fast);
      pcm[start + i] += volume * (fast - slow) * Math.min(1, i / 20) * (1 - u) ** 2;
    }
  }
  // A strike excites several resonances. The higher modes die away first.
  function hit(at, volume, decay, tones) {
    const start = Math.round(at * rate);
    tones.forEach((hz, j) => {
      const step = 2 * Math.PI * hz / rate, life = rate * decay / (1 + j * .27);
      const tail = Math.exp(-1 / life);
      let level = volume / (1 + j * .52);
      for (let i = 0; i < life * 5; i++) {
        pcm[start + i] += level * Math.sin(i * step) * Math.min(1, i / 5);
        level *= tail;
      }
    });
  }
  function flap(at, strength) {
    rustle(at - .033, .052, .14 * strength, .074, .71);
    hit(at, .16 * strength, .009, [515, 1030, 1715, 3260]);
    rustle(at, .021, .42 * strength, .21, .94);
    hit(at + .017, .071 * strength, .006, [690, 1320, 2730]);
    rustle(at + .017, .018, .22 * strength, .15, .78);
  }
  function punch(at) {
    if (!mask)
      return;
    const load = .84 + .05 * w.filter(bit => mask & bit).length;
    hit(at - .012, .073, .009, [875, 2405]);
    rustle(at, .057, .38 * load, .06, .85);
    hit(at, .257 * load, .019, [132, 284, 455, 1185]);
    hit(at + .009, .092, .013, [226, 386, 682]);
    const recoil = at + seconds * (stroke.release - stroke.cut) + .012;
    hit(recoil, .085, .01, [368, 835, 1770]);
    rustle(recoil, .038, .2, .12, .78);
  }
  if (!seconds) {
    // Reduced motion skips rotation and leaves just a brief result cue.
    punch(.012);
    flap(.084, .86);
    return track;
  }
  // The axle rubs more loudly at speed. A little uneven pressure varies around the turn.
  let wood = 0, air = 0, rim = 0, rub = 0;
  for (let i = 0; i < rate * seconds; i++) {
    const t = i / (rate * seconds), angle = 2 * Math.PI * smooth(t), speed = 4 * t * (1 - t);
    const x = noise();
    wood += .027 * (x - wood);
    air += (.075 + .116 * speed) * (x - air);
    const pressure = .76 + .19 * Math.sin(3 * angle) + .08 * Math.sin(37 * angle);
    const bend = .046 + .011 * Math.sin(2 * angle) + .004 * Math.sin(19 * angle);
    rim += bend * rub;
    rub += bend * (x - rim - .16 * rub);
    pcm[i] = speed * pressure * (.18 * wood + .068 * (air - wood) + .057 * rub);
  }
  for (let i = 0; i < teeth; i++) {
    // Inverse smoothstep places each click at the same angular interval.
    const t = .5 - Math.sin(Math.asin(1 - 2 * (i + .5) / teeth) / 3);
    const at = t * seconds, v = .75 + t * (1 - t), pitch = 1 + .06 * noise();
    hit(at, .034 * v, .011, [940 * pitch, 2480 * pitch, 4160 * pitch]);
    rustle(at, .013, .085 * v, .18, .82);
    hit(at + .009, .018 * v, .005, [1350, 3120]);
  }
  const land = (a, b) => seconds * (a + (b - a) * flapTiming.contact);
  if (!emptyStart)
    flap(land(0, flapTiming.clear), .88);
  flap(land(flapTiming.feed, feedEnd), 1);
  punch(seconds * stroke.cut);
  flap(land(stroke.cut, 1), 1.05);
  return track;
}

function createSound() {
  const button = $('sound'), preference = 'day137-mechanical-cipher-sound';
  const Audio = window.AudioContext || window.webkitAudioContext;
  let enabled = true, unavailable = !Audio, context, playing, turn;
  try {
    enabled = localStorage.getItem(preference) !== 'off';
  }
  catch { }
  function label() {
    button.disabled = unavailable;
    $('soundState').textContent = unavailable ? msg('soundNA') : enabled ? 'ON' : 'OFF';
    button.setAttribute('aria-pressed', String(enabled && !unavailable));
    button.title = msg(unavailable ? 'noSound' : enabled ? 'mute' : 'unmute');
    button.setAttribute('aria-label', msg(unavailable ? 'noSound' : 'sound'));
  }
  function silence() {
    if (!playing)
      return;
    const { source, gain } = playing;
    playing = null;
    const time = context.currentTime;
    gain.gain.setTargetAtTime(0, time, .004);
    source.stop(time + .022);
  }
  function stop() { turn = null; silence(); }
  function fail() { stop(); unavailable = true; label(); }
  function play() {
    if (!turn || !enabled || unavailable || document.hidden || playing || context.state !== 'running')
      return;
    try {
      const { start, ms, mask, emptyStart } = turn;
      if (performance.now() - start >= (ms || 150)) {
        turn = null;
        return;
      }
      const track = makeTurnSound(context, ms, mask, emptyStart);
      const elapsed = (performance.now() - start) / 1000;
      if (elapsed >= track.duration) {
        turn = null;
        return;
      }
      const source = context.createBufferSource(), gain = context.createGain();
      source.buffer = track;
      if (elapsed > .03) {
        gain.gain.value = 0;
        gain.gain.setTargetAtTime(1, context.currentTime, .003);
      }
      source.connect(gain).connect(context.destination);
      source.onended = () => {
        source.disconnect();
        gain.disconnect();
        if (playing?.source === source) {
          playing = null;
          turn = null;
        }
      };
      source.start(0, elapsed);
      playing = { source, gain };
    }
    catch {
      fail();
    }
  }
  // Called on the user gesture, including Replay before its rewind delay.
  function unlock() {
    if (!enabled || unavailable || document.hidden)
      return;
    try {
      if (!context)
        context = new Audio();
      if (context.state === 'running')
        play();
      else
        context.resume().then(play, fail);
    }
    catch {
      fail();
    }
  }
  function start(time, ms, mask) {
    stop();
    turn = { start: time, ms, mask, emptyStart: pos < 0 };
    unlock();
  }
  button.onclick = () => {
    enabled = !enabled;
    try {
      localStorage.setItem(preference, enabled ? 'on' : 'off');
    }
    catch { }
    label();
    if (enabled)
      unlock();
    else
      silence();
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden)
      silence();
    else if (turn && busy)
      unlock();
  });
  window.addEventListener('pagehide', stop);
  label();
  return { start, stop, unlock, label };
}
