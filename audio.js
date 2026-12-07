(() => {
  "use strict";

  const winter = { source: "./assets/music/wintery-loop.wav", loop: true, volume: 0.36 };
  const church = { source: "./assets/music/first-snow.mp3", loop: false, volume: 0.45 };
  // Reuse the same player so browsers can carry the initial play permission into the finale.
  const music = new Audio();
  music.preload = "auto";
  const cues = {
    match: { notes: [76, 81], gap: 0.075, length: 0.32, volume: 0.19 },
    hit: { notes: [50, 45], gap: 0.080, length: 0.22, volume: 0.14 },
    checkpoint: { notes: [69, 73, 76], gap: 0.095, length: 0.38, volume: 0.15 },
    level: { notes: [66, 71, 74, 78], gap: 0.105, length: 0.45, volume: 0.17 },
    out: { notes: [64, 59, 54], gap: 0.14, length: 0.45, volume: 0.13 },
    win: { notes: [66, 69, 74, 78, 81], gap: 0.16, length: 0.76, volume: 0.18 },
  };

  let context;
  let effects;
  let currentTrack;
  let muted = false;
  let active = false;

  function selectTrack(track) {
    if (currentTrack === track) return;
    music.pause();
    music.loop = track.loop;
    music.volume = track.volume;
    music.src = track.source;
    currentTrack = track;
  }

  selectTrack(winter);

  function tone(bus, note, at, length, volume, waveform = "sine", attack = 0.025) {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = waveform;
    oscillator.frequency.value = 440 * 2 ** ((note - 69) / 12);
    envelope.gain.setValueAtTime(0.0001, at);
    envelope.gain.exponentialRampToValueAtTime(volume, at + attack);
    envelope.gain.exponentialRampToValueAtTime(0.0001, at + length);
    oscillator.connect(envelope);
    envelope.connect(bus);
    oscillator.start(at);
    oscillator.stop(at + length + 0.01);
    oscillator.onended = () => {
      oscillator.disconnect();
      envelope.disconnect();
    };
  }

  function chime(bus, note, at, length, volume) {
    tone(bus, note, at, length, volume);
    tone(bus, note + 12, at, length * 0.42, volume * 0.14);
    tone(bus, note + 19, at, length * 0.26, volume * 0.07, "sine", 0.015);
  }

  function playMusic() {
    if (music.paused && !music.ended) {
      music.play().catch(() => {
        // A later click can retry if the browser requires a fresh gesture.
      });
    }
  }

  function resume() {
    active = true;
    playMusic();
    if (context && context.state !== "running") context.resume().catch(() => {});
  }

  function startEffects() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (context || !AudioContext) return;
    try {
      context = new AudioContext();
    } catch {
      return;
    }
    effects = context.createGain();
    effects.gain.value = muted ? 0 : 0.55;
    effects.connect(context.destination);
  }

  function start() {
    selectTrack(winter);
    startEffects();
    resume();
  }

  function enterChurch() {
    selectTrack(church);
    if (active) playMusic();
  }

  function pause() {
    active = false;
    music.pause();
    if (context?.state === "running") context.suspend().catch(() => {});
  }

  function stop() {
    pause();
    selectTrack(winter);
    music.currentTime = 0;
  }

  function setMuted(value) {
    muted = Boolean(value);
    music.muted = muted;
    if (!muted && active) playMusic();
    if (!effects) return;
    const now = context.currentTime;
    effects.gain.cancelScheduledValues(now);
    effects.gain.setTargetAtTime(muted ? 0 : 0.55, now, 0.022);
  }

  function play(name) {
    if (!active || muted || context?.state !== "running") return;
    const cue = cues[name];
    if (!cue?.notes) return;
    const at = context.currentTime + 0.012;
    cue.notes.forEach((note, index) => {
      const when = at + cue.gap * index;
      if (name === "hit") tone(effects, note, when, cue.length, cue.volume, "triangle");
      else chime(effects, note, when, cue.length, cue.volume);
    });
  }

  window.RoratyAudio = { start, resume, pause, stop, enterChurch, setMuted, play };
})();
