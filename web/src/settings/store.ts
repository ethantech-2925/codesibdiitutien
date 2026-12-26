// Settings store (T07) — persistence through localStorage only (the existing
// supported mechanism). Pure logic: storage is injected, so it is
// unit-testable without a DOM. Volume/graphics defaults are PLACEHOLDER
// values until real targets are supplied (Agent 3).
export interface SettingsState {
  masterVolume: number; // 0–100
  musicVolume: number; // 0–100
  sfxVolume: number; // 0–100
  graphicsQuality: 'low' | 'medium' | 'high';
  fullscreen: boolean; // last known state, kept in sync by the browser
  reducedMotion: boolean;
}

export const SETTINGS_KEY = 'cm-settings-v1';
// Legacy T05 key — read once for migration, never written again.
export const LEGACY_MOTION_KEY = 'cm-settings-reduced-motion';

export const DEFAULTS: SettingsState = {
  masterVolume: 80,
  musicVolume: 70,
  sfxVolume: 80,
  graphicsQuality: 'medium',
  fullscreen: false,
  reducedMotion: false,
};

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function num(value: unknown, fallback: number): number {
  if (value === null || value === '') return fallback;
  if (typeof value !== 'number' && typeof value !== 'string') return fallback;
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(100, Math.max(0, Math.round(n)));
}

function quality(value: unknown): SettingsState['graphicsQuality'] {
  return value === 'low' || value === 'medium' || value === 'high'
    ? value
    : DEFAULTS.graphicsQuality;
}

function bool(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

export function loadSettings(storage: StorageLike): SettingsState {
  let parsed: Record<string, unknown> = {};
  const raw = storage.getItem(SETTINGS_KEY);
  if (raw !== null) {
    try {
      const value: unknown = JSON.parse(raw);
      if (typeof value === 'object' && value !== null) {
        parsed = value as Record<string, unknown>;
      }
    } catch {
      parsed = {}; // corrupt data — fall back to defaults
    }
  }
  const legacyMotion = storage.getItem(LEGACY_MOTION_KEY);
  return {
    masterVolume: num(parsed.masterVolume, DEFAULTS.masterVolume),
    musicVolume: num(parsed.musicVolume, DEFAULTS.musicVolume),
    sfxVolume: num(parsed.sfxVolume, DEFAULTS.sfxVolume),
    graphicsQuality: quality(parsed.graphicsQuality),
    fullscreen: bool(parsed.fullscreen, DEFAULTS.fullscreen),
    reducedMotion:
      parsed.reducedMotion !== undefined
        ? bool(parsed.reducedMotion, DEFAULTS.reducedMotion)
        : legacyMotion === 'on', // one-time legacy migration (T05 key)
  };
}

export function saveSettings(storage: StorageLike, settings: SettingsState): void {
  storage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
