import type * as ToneNS from "tone";
import {
  type Drum,
  type DrumSound,
  noteFrequency,
  type Pattern,
  STEPS,
} from "./pattern";

type Tone = typeof ToneNS;

export type Mute = { acid: boolean; drums: boolean };

export type Rig = {
  /** Plays step `i` of the pattern at audio time `time`. */
  step(i: number, time: number, p: Pattern, mute: Mute): void;
  /** Applies the knobs; only the values that changed are touched. */
  setSound(p: Pattern): void;
  drum(d: Drum, sound: DrumSound, time?: number): void;
  note(frequency: number, accent?: boolean, time?: number): void;
  /** Cuts a held 303 note, e.g. when the transport stops. */
  silence(time?: number): void;
};

/**
 * Glue compression, a limiter and a soft clipper as the last word: with every
 * knob maxed out the loop gets louder and dirtier, but never clips.
 */
export function createMaster(T: Tone) {
  // Linear up to 0.75, then bends smoothly towards 0.9. The shaper only sees
  // -1..1, so the signal goes in halved and the curve works on twice that.
  const output = new T.WaveShaper((v) => {
    const x = Math.abs(v * 2);
    const y = x < 0.75 ? x : 0.75 + 0.15 * Math.tanh((x - 0.75) / 0.15);
    return Math.sign(v) * y;
  }, 4096);
  output.oversample = "2x";
  const half = new T.Gain(0.5).connect(output);
  const limiter = new T.Limiter(-1).connect(half);
  const input = new T.Compressor({
    threshold: -16,
    ratio: 3,
    attack: 0.004,
    release: 0.15,
  }).connect(limiter);
  return { input, output };
}

/**
 * A 303 bass line and a 909 drum machine, both synthesised (no samples).
 * Takes the Tone namespace so it can render in real time or offline.
 */
export function createRig(T: Tone, output: ToneNS.InputNode): Rig {
  /* ---------- 303 ---------- */

  const acidOut = new T.Gain(0.5).connect(output);
  // Ducks the bass on every kick, the classic acid techno pump.
  const duck = new T.Gain(1).connect(acidOut);
  const delay = new T.FeedbackDelay({
    delayTime: 0.32,
    feedback: 0.35,
    wet: 0.1,
    maxDelay: 1,
  }).connect(duck);
  const drive = new T.Distortion({ distortion: 0.3, oversample: "2x" }).connect(
    delay,
  );
  const synth = new T.MonoSynth({
    oscillator: { type: "sawtooth" },
    filter: { type: "lowpass", rolloff: -24, Q: 3 },
    envelope: { attack: 0.003, decay: 0.3, sustain: 0.45, release: 0.04 },
    filterEnvelope: {
      attack: 0.003,
      decay: 0.3,
      sustain: 0,
      release: 0.08,
      baseFrequency: 180,
      octaves: 4,
      exponent: 2,
    },
  }).connect(drive);
  synth.volume.value = -2;

  let envOctaves = 3;
  let decayTime = 0.3;
  let accentAmount = 0.6;
  let tune = 0;
  /** True while a slid note keeps sounding into the next step. */
  let held = false;

  /** Accented notes: louder, brighter and snappier, like the real thing. */
  function shape(accent: boolean): number {
    synth.filterEnvelope.octaves =
      envOctaves + (accent ? accentAmount * 1.6 : 0);
    synth.filterEnvelope.decay = accent
      ? Math.max(0.06, decayTime * 0.55)
      : decayTime;
    return accent ? 0.62 + accentAmount * 0.38 : 0.6;
  }

  function acidStep(i: number, time: number, p: Pattern) {
    const s = p.acid[i];
    const prev = p.acid[(i + STEPS - 1) % STEPS];
    const stepTime = 15 / p.bpm;

    if (s.note === null) {
      if (held) synth.triggerRelease(time);
      held = false;
      return;
    }

    const frequency = noteFrequency(s.note, tune);
    if (held && prev.slide && prev.note !== null) {
      // Slide: glide to the new pitch without retriggering the envelopes.
      synth.portamento = stepTime * 0.5;
      synth.setNote(frequency, time);
    } else {
      const velocity = shape(s.accent);
      synth.portamento = 0;
      synth.triggerAttack(frequency, time, velocity);
    }

    held = s.slide;
    if (!held) synth.triggerRelease(time + stepTime * 0.55);
  }

  /* ---------- 909 ---------- */

  const drumOut = new T.Gain(0.7).connect(output);

  const kickShaper = new T.Distortion({ distortion: 0.25, wet: 0.3 }).connect(
    drumOut,
  );
  const kick = new T.MembraneSynth({
    pitchDecay: 0.045,
    octaves: 6,
    oscillator: { type: "sine" },
    envelope: { attack: 0.001, decay: 0.5, sustain: 0, release: 0.05 },
  }).connect(kickShaper);
  const clickFilter = new T.Filter(2500, "highpass").connect(drumOut);
  const click = new T.NoiseSynth({
    noise: { type: "white" },
    envelope: { attack: 0.0005, decay: 0.008, sustain: 0, release: 0.005 },
  }).connect(clickFilter);
  click.volume.value = -16;

  const snareTone = new T.MembraneSynth({
    pitchDecay: 0.012,
    octaves: 1.6,
    envelope: { attack: 0.001, decay: 0.11, sustain: 0, release: 0.02 },
  }).connect(drumOut);
  snareTone.volume.value = -12;
  const snareFilter = new T.Filter(1600, "highpass").connect(drumOut);
  const snare = new T.NoiseSynth({
    noise: { type: "white" },
    envelope: { attack: 0.001, decay: 0.17, sustain: 0, release: 0.02 },
  }).connect(snareFilter);
  snare.volume.value = -11;

  const clapFilter = new T.Filter({
    frequency: 1150,
    type: "bandpass",
    Q: 1.1,
  }).connect(drumOut);
  const clap = new T.NoiseSynth({
    noise: { type: "pink" },
    envelope: { attack: 0.001, decay: 0.01, sustain: 0, release: 0.005 },
  }).connect(clapFilter);
  clap.volume.value = 2;

  // One voice for both hats, so a closed hat chokes the open one.
  const hatFilter = new T.Filter(7500, "highpass").connect(drumOut);
  const hat = new T.NoiseSynth({
    noise: { type: "white" },
    envelope: { attack: 0.001, decay: 0.04, sustain: 0, release: 0.01 },
  }).connect(hatFilter);
  hat.volume.value = -13;

  const ride = new T.MetalSynth({
    envelope: { attack: 0.001, decay: 1.2, release: 0.3 },
    harmonicity: 5.1,
    modulationIndex: 24,
    resonance: 5200,
    octaves: 1.3,
  }).connect(drumOut);
  ride.volume.value = -30;

  function drum(d: Drum, ds: DrumSound, time: number) {
    switch (d) {
      case "kick":
        kick.envelope.decay = 0.15 + ds.kickDecay * 0.9;
        kick.triggerAttack(38 + ds.kickTune * 28, time);
        click.triggerAttack(time);
        duck.gain.setValueAtTime(0.45, time);
        duck.gain.linearRampToValueAtTime(1, time + 0.14);
        break;
      case "snare":
        snareTone.triggerAttack(185, time);
        snare.triggerAttack(time);
        break;
      case "clap":
        // Three quick bursts and a tail: hands that don't clap at once.
        clap.envelope.decay = 0.009;
        for (let k = 0; k < 3; k++) clap.triggerAttack(time + k * 0.011, 0.8);
        clap.envelope.decay = 0.2;
        clap.triggerAttack(time + 0.033);
        break;
      case "hat":
        hat.envelope.decay = 0.035;
        hat.triggerAttack(time, 0.75);
        break;
      case "open":
        hat.envelope.decay = 0.12 + ds.openDecay * 0.55;
        hat.triggerAttack(time, 0.95);
        break;
      case "ride":
        ride.triggerAttack(330, time, 0.7);
        break;
    }
  }

  /* ---------- knobs ---------- */

  const last: Record<string, number | string> = {};
  const changed = (key: string, value: number | string) => {
    if (last[key] === value) return false;
    last[key] = value;
    return true;
  };

  function setSound(p: Pattern) {
    const a = p.acidSound;
    if (changed("wave", a.wave))
      synth.oscillator.type = a.wave === "square" ? "square" : "sawtooth";
    if (changed("cutoff", a.cutoff))
      synth.filterEnvelope.baseFrequency = 45 * 2 ** (a.cutoff * 5.6);
    if (changed("reso", a.reso))
      synth.filter.Q.rampTo(0.7 + a.reso * 5.3, 0.03);
    if (changed("drive", a.drive)) {
      drive.distortion = 0.05 + a.drive * 0.9;
      drive.wet.value = 0.35 + a.drive * 0.65;
    }
    if (changed("delay", a.delay)) {
      delay.wet.rampTo(a.delay * 0.45, 0.05);
      delay.feedback.rampTo(0.2 + a.delay * 0.35, 0.05);
    }
    if (changed("acidVolume", a.volume))
      acidOut.gain.rampTo(a.volume ** 2 * 1.4, 0.05);
    if (changed("drumVolume", p.drumSound.volume))
      drumOut.gain.rampTo(p.drumSound.volume ** 2 * 1.1, 0.05);
    // Dotted eighth echo, always in time with the tempo.
    if (changed("bpm", p.bpm)) delay.delayTime.rampTo((0.75 * 60) / p.bpm, 0.1);
    envOctaves = 0.6 + a.env * 4.6;
    decayTime = 0.06 + a.decay * 0.9;
    accentAmount = a.accent;
    tune = Math.round(a.tune);
  }

  return {
    step(i, time, p, mute) {
      if (!mute.drums) {
        const d = p.drums;
        const ds = p.drumSound;
        if (d.kick[i]) drum("kick", ds, time);
        if (d.snare[i]) drum("snare", ds, time);
        if (d.clap[i]) drum("clap", ds, time);
        if (d.open[i]) drum("open", ds, time);
        else if (d.hat[i]) drum("hat", ds, time);
        if (d.ride[i]) drum("ride", ds, time);
      }
      if (mute.acid) {
        if (held) synth.triggerRelease(time);
        held = false;
        return;
      }
      acidStep(i, time, p);
    },
    setSound,
    drum(d, ds, time = T.now()) {
      drum(d, ds, time);
    },
    note(frequency, accent = false, time = T.now()) {
      synth.portamento = 0;
      synth.triggerAttackRelease(frequency, 0.12, time, shape(accent));
    },
    silence(time = T.now()) {
      synth.triggerRelease(time);
      held = false;
    },
  };
}
