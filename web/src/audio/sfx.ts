// Synthesized 2D pixel / sword-chi UI SFX & pentatonic ambient BGM via Web Audio API.
// Zero external audio files; respects masterVolume, musicVolume, sfxVolume, and mute.
import type { SettingsState } from '../settings/store';

let audioCtx: AudioContext | null = null;
let bgmTimer: number | null = null;
let bgmGain: GainNode | null = null;
let isMuted = false;

// D minor / pentatonic cổ phong frequencies (D4, F4, G4, A4, C5, D5)
const PENTATONIC_NOTES = [293.66, 349.23, 392.0, 440.0, 523.25, 587.33];
const MELODY_PATTERN = [0, 2, 3, 5, 3, 2, 1, 0, 2, 4, 3, 2];
let melodyStep = 0;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function setAudioMuted(muted: boolean): void {
  isMuted = muted;
  if (bgmGain && audioCtx) {
    bgmGain.gain.setTargetAtTime(muted ? 0 : bgmGain.gain.value, audioCtx.currentTime, 0.05);
  }
}

export function getAudioMuted(): boolean {
  return isMuted;
}

function getSfxVol(settings: Pick<SettingsState, 'masterVolume' | 'sfxVolume'>): number {
  if (isMuted) return 0;
  return (settings.masterVolume / 100) * (settings.sfxVolume / 100);
}

function getMusicVol(settings: Pick<SettingsState, 'masterVolume' | 'musicVolume'>): number {
  if (isMuted) return 0;
  return (settings.masterVolume / 100) * (settings.musicVolume / 100);
}

export function playClickSfx(settings: Pick<SettingsState, 'masterVolume' | 'sfxVolume'>): void {
  const volume = getSfxVol(settings);
  if (volume <= 0.001) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(640, now);
  osc.frequency.exponentialRampToValueAtTime(260, now + 0.08);
  gain.gain.setValueAtTime(0.14 * volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.095);
}

export function playHoverSfx(settings: Pick<SettingsState, 'masterVolume' | 'sfxVolume'>): void {
  const volume = getSfxVol(settings);
  if (volume <= 0.001) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(480, now);
  osc.frequency.exponentialRampToValueAtTime(540, now + 0.035);
  gain.gain.setValueAtTime(0.04 * volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.045);
}

export function playBackSfx(settings: Pick<SettingsState, 'masterVolume' | 'sfxVolume'>): void {
  const volume = getSfxVol(settings);
  if (volume <= 0.001) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(340, now);
  osc.frequency.exponentialRampToValueAtTime(220, now + 0.07);
  gain.gain.setValueAtTime(0.1 * volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.085);
}

export function playErrorSfx(settings: Pick<SettingsState, 'masterVolume' | 'sfxVolume'>): void {
  const volume = getSfxVol(settings);
  if (volume <= 0.001) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(190, now);
  osc.frequency.setValueAtTime(150, now + 0.06);
  gain.gain.setValueAtTime(0.08 * volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.15);
}

export function updateBgmVolume(settings: Pick<SettingsState, 'masterVolume' | 'musicVolume'>): void {
  if (!bgmGain || !audioCtx) return;
  const vol = getMusicVol(settings);
  bgmGain.gain.setTargetAtTime(0.06 * vol, audioCtx.currentTime, 0.15);
}

export function startBgm(settings: Pick<SettingsState, 'masterVolume' | 'musicVolume'>): void {
  if (bgmTimer !== null) {
    updateBgmVolume(settings);
    return;
  }
  const ctx = getAudioContext();
  if (!ctx) return;

  bgmGain = ctx.createGain();
  bgmGain.gain.setValueAtTime(0.06 * getMusicVol(settings), ctx.currentTime);
  bgmGain.connect(ctx.destination);

  const playNextNote = () => {
    if (!audioCtx || !bgmGain) return;
    const freq = PENTATONIC_NOTES[MELODY_PATTERN[melodyStep % MELODY_PATTERN.length]];
    melodyStep += 1;

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const noteGain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    noteGain.gain.setValueAtTime(0.001, now);
    noteGain.gain.linearRampToValueAtTime(0.8, now + 0.25);
    noteGain.gain.exponentialRampToValueAtTime(0.001, now + 2.2);

    osc.connect(noteGain);
    noteGain.connect(bgmGain);
    osc.start(now);
    osc.stop(now + 2.3);
  };

  playNextNote();
  bgmTimer = window.setInterval(playNextNote, 2400);
}
