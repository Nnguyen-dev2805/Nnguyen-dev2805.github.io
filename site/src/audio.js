// Short, gesture-driven Foley. All sources share one volume control and a
// limiter. No context is allocated until the visitor explicitly opts in.
let active;
export function cue(name, strength = 1, pan = 0) {
  active?.play(
    name,
    Math.max(0, Math.min(1, strength)),
    Math.max(-1, Math.min(1, pan)),
  );
}

export function createAudio(volume, pulse) {
  const ctx = new AudioContext();
  const output = ctx.createGain();
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -10;
  limiter.knee.value = 7;
  limiter.ratio.value = 8;
  limiter.attack.value = 0.002;
  limiter.release.value = 0.09;
  output.connect(limiter).connect(ctx.destination);
  output.gain.value = volume;
  const noise = ctx.createBuffer(
    1,
    Math.ceil(ctx.sampleRate * 0.42),
    ctx.sampleRate,
  );
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  let lastTick = -1,
    lastRub = -1;
  function play(kind, intensity, pan) {
    if (document.hidden || !intensity) return;
    const time = ctx.currentTime;
    if (kind === "rub") {
      if (time - lastRub < 0.054) return;
      lastRub = time;
    } else {
      if (kind === "tick" && time - lastTick < 0.085) return;
      lastTick = time;
      pulse();
    }
    // One envelope per partial. Filtering the noise separately keeps the
    // fabric sound soft while the clasp has a brief, bright attack.
    function voice(
      noisy,
      f0,
      f1,
      gain,
      attack,
      duration,
      delay = 0,
      position = pan,
    ) {
      const start = time + delay,
        end = start + duration;
      const source = noisy ? ctx.createBufferSource() : ctx.createOscillator();
      const filter = noisy ? ctx.createBiquadFilter() : source;
      if (noisy) {
        source.buffer = noise;
        filter.type = "bandpass";
        filter.Q.value = 0.9;
        source.connect(filter);
      }
      filter.frequency.setValueAtTime(f0, start);
      filter.frequency.exponentialRampToValueAtTime(f1, end);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0, start);
      env.gain.linearRampToValueAtTime(gain * intensity, start + attack);
      env.gain.exponentialRampToValueAtTime(0.00001, end);
      const stereo = ctx.createStereoPanner();
      stereo.pan.value = position * 0.6;
      filter.connect(env).connect(stereo).connect(output);
      source.start(start);
      source.stop(end + 0.004);
      source.onended = () => {
        source.disconnect();
        filter.disconnect();
        env.disconnect();
        stereo.disconnect();
      };
    }
    function clasp(delay, scale = 1) {
      voice(false, 380, 145, 0.19 * scale, 0.002, 0.074, delay);
      voice(true, 3500, 1100, 0.24 * scale, 0.001, 0.037, delay);
      voice(false, 1825, 1815, 0.022 * scale, 0.002, 0.117, delay);
      voice(false, 2770, 2760, 0.011 * scale, 0.001, 0.078, delay);
    }
    switch (kind) {
      case "flip":
        voice(true, 600, 3700, 0.19, 0.085, 0.31, 0, pan - 0.25);
        voice(true, 1950, 420, 0.14, 0.035, 0.2, 0.095, pan + 0.2);
        clasp(0.24, 0.85);
        break;
      case "grab":
        voice(true, 2300, 580, 0.12, 0.009, 0.13);
        voice(false, 240, 104, 0.18, 0.003, 0.08);
        break;
      case "rub":
        voice(true, 550 + intensity * 1500, 540, 0.095, 0.029, 0.155);
        break;
      case "release":
        voice(true, 1150, 320, 0.16, 0.025, 0.25);
        voice(false, 150, 74, 0.15, 0.01, 0.19);
        clasp(0.083, 0.84);
        break;
      case "open":
        voice(false, 145, 82, 0.19, 0.005, 0.16);
        voice(true, 410, 1520, 0.13, 0.027, 0.2);
        break;
      case "close":
        voice(true, 1800, 310, 0.12, 0.013, 0.14);
        voice(false, 238, 123, 0.14, 0.003, 0.07, 0.055);
        break;
      case "enable":
        clasp(0, 0.9);
        voice(false, 585, 590, 0.059, 0.009, 0.28, 0.05);
        break;
      default:
        voice(false, 570, 295, 0.085, 0.002, 0.049);
        voice(true, 3000, 1320, 0.095, 0.001, 0.032);
    }
  }
  const api = {
    play,
    volume(value) {
      output.gain.setTargetAtTime(value, ctx.currentTime, 0.012);
    },
    resume() {
      return ctx.resume();
    },
    close() {
      if (active === api) active = null;
      output.gain.setTargetAtTime(0, ctx.currentTime, 0.006);
      setTimeout(() => ctx.close(), 45);
    },
  };
  active = api;
  return api;
}
