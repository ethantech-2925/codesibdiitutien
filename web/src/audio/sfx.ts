// Synthesized pixel/sword-chi UI sound effects using Web Audio API.
// Zero external audio files; respects masterVolume and sfxVolume (0-100).
import type { SettingsState } from '../settings/store';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playClickSfx(settings: Pick<SettingsState, 'masterVolume' | 'sfxVolume'>): void {
  const volume = (settings.masterVolume / 100) * (settings.sfxVolume / 100);
  if (volume <= 0.001) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  // Crisp 2D pixel + sword-chi chime
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(620, now);
  osc.frequency.exponentialRampToValueAtTime(280, now + 0.075);

  gain.gain.setValueAtTime(0.14 * volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.09);
}
