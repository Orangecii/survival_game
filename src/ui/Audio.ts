import type { Game } from "../core/Game";
import type { Preferences } from "./menu/SaveLibrary";

function synth(ctx: AudioContext) {
  const music = ctx.createGain(),
    fx = ctx.createGain(),
    rain = ctx.createGain();
  music.connect(ctx.destination);
  fx.connect(ctx.destination);
  rain.connect(fx);
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const shower = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter();
  shower.buffer = noise;
  shower.loop = true;
  filter.frequency.value = 1700;
  rain.gain.value = 0;
  shower.connect(filter).connect(rain);
  shower.start();
  function tone(
    bus: GainNode,
    hz: number,
    end: number,
    life: number,
    volume: number,
    type: OscillatorType = "sine",
    attack = 0.01,
  ) {
    const now = ctx.currentTime,
      osc = ctx.createOscillator(),
      env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(hz, now);
    osc.frequency.exponentialRampToValueAtTime(end, now + life * 0.68);
    env.gain.setValueAtTime(0, now);
    env.gain.linearRampToValueAtTime(volume, now + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, now + life);
    osc.connect(env).connect(bus);
    osc.start();
    osc.stop(now + life + 0.01);
  }
  function rustle(freq: number, duration: number, volume: number) {
    const source = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      env = ctx.createGain();
    filter.frequency.value = freq;
    source.buffer = noise;
    const now = ctx.currentTime;
    env.gain.setValueAtTime(volume, now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    source.connect(filter).connect(env).connect(fx);
    source.start(now, Math.random());
    source.stop(now + duration);
  }
  function sound(id: string) {
    switch (id) {
      case "chop":
        rustle(2400, 0.14, 0.28);
        tone(fx, 340, 98, 0.16, 0.13, "triangle");
        break;
      case "howl":
        tone(fx, 255, 510, 2.8, 0.065, "sine", 0.48);
        tone(fx, 290, 502, 2.3, 0.025, "sine", 0.6);
        break;
      case "build":
        tone(fx, 120, 54, 0.22, 0.18);
        rustle(950, 0.25, 0.33);
        break;
      case "swing":
        rustle(1900, 0.25, 0.15);
        break;
      case "catch":
        tone(fx, 510, 986, 0.36, 0.065);
        break;
    }
  }
  // Giai điệu rải hợp âm theo thời gian chơi, dừng khi mở bảng.
  const motif = [0, 7, 14, 16, 12, 7, 19, 14, 4, 12, 7, 16, 21, 19, 7, 12];
  let note = 0,
    step = 0,
    beat = 0;
  let lastRain = 0,
    active = true;
  function tick(game: Game, options: Preferences, dt: number) {
    const playing = !game.paused && !game.dead && !document.hidden;
    music.gain.value = playing && options.music ? 1 : 0;
    fx.gain.value = playing && options.sfx ? 1 : 0;
    const volume = game.weather === "rain" ? (game.events.kind === "storm" ? 0.095 : 0.045) : 0;
    if (volume !== lastRain) {
      rain.gain.setTargetAtTime(volume, ctx.currentTime, 0.18);
      lastRain = volume;
    }
    if (!playing) {
      active = false;
      return;
    }
    if (!active) {
      step = 0;
      beat = 0;
      active = true;
    }
    step -= dt;
    if (game.player.moving && step <= 0 && options.sfx) {
      const sea = game.world.onWater(game.player);
      step = sea ? 0.42 : 0.29;
      rustle(sea ? 1600 : 670, sea ? 0.4 : 0.12, 0.1);
      tone(fx, sea ? 290 : 135, sea ? 190 : 67, 0.1, 0.036);
    }
    beat -= dt;
    if (beat <= 0 && options.music) {
      const dark = game.isNight || game.world.cave;
      beat = dark ? 0.82 : 0.61;
      const root = (dark ? 110 : 146.83) * 2 ** ([0, -5, 2, -3][Math.floor(note / 8) % 4] / 12);
      const pitch = motif[note % motif.length];
      const hz = root * 2 ** ((pitch - (dark && pitch % 12 === 4 ? 1 : 0)) / 12);
      tone(music, hz, hz, 2.4, 0.042, "sine", 0.08);
      tone(music, hz * 2, hz * 2, 0.9, 0.008, "triangle", 0.025);
      if (note % 4 === 0) tone(music, root / 2, root / 2, 3.8, 0.052, "sine", 0.4);
      note++;
    }
  }
  return { tick, sound };
}
export function createAudio(getGame: () => Game, options: Preferences) {
  let engine: ReturnType<typeof synth> | undefined, context: AudioContext | undefined;
  let current: Game | undefined, unsubscribe: (() => void) | undefined;
  function unlock() {
    try {
      if (!window.AudioContext) return;
      if (!context) {
        context = new AudioContext();
        engine = synth(context);
      }
      if (context.state === "suspended") void context.resume().catch(() => {});
    } catch {
      /* Vẫn chơi được khi trình duyệt chặn âm thanh. */
    }
  }
  window.addEventListener("pointerdown", unlock);
  window.addEventListener("keydown", unlock);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && context) void context.suspend().catch(() => {});
  });
  return (dt: number) => {
    const game = getGame();
    if (current !== game) {
      current = game;
      unsubscribe?.();
      unsubscribe = game.sound.subscribe((id) => {
        if (options.sfx && !game.paused) engine?.sound(id);
      });
    }
    engine?.tick(game, options, dt);
  };
}
