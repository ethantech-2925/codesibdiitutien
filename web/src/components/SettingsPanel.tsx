// Settings interface (T07) — volumes, graphics quality, fullscreen, reduced
// motion. Values persist through localStorage (the existing supported
// mechanism; see settings/store.ts). Audio and graphics systems do not exist
// yet: those controls are honest pre-configured controls with visible notes —
// they never fake feedback. Resolution and language are omitted: unsupported
// in the current web shell (no engine / no i18n system).
import Button from './Button';
import { AlertIcon, ChevronLeftIcon } from './icons';
import { useSubScreen } from '../hooks/useSubScreen';
import type { SettingsState } from '../settings/store';

const QUALITY_OPTIONS = [
  { value: 'low', label: 'Thấp' },
  { value: 'medium', label: 'Trung' },
  { value: 'high', label: 'Cao' },
] as const;

interface SettingsPanelProps {
  settings: SettingsState;
  fullscreenActive: boolean;
  fullscreenError: string | null;
  onToggleFullscreen: () => void;
  onChange: (patch: Partial<SettingsState>) => void;
  onBack: () => void;
}

export default function SettingsPanel({
  settings,
  fullscreenActive,
  fullscreenError,
  onToggleFullscreen,
  onChange,
  onBack,
}: SettingsPanelProps) {
  const panelRef = useSubScreen<HTMLElement>(onBack);

  return (
    <section className="panel" aria-labelledby="settings-title" ref={panelRef}>
      <header className="panel__header">
        <Button variant="ghost" className="btn--back" onClick={onBack}>
          <ChevronLeftIcon />
          Quay lại
        </Button>
      </header>

      <h1 className="panel__title" id="settings-title">
        Cài đặt
      </h1>

      {/* ---------- Âm thanh (pre-config: no audio system yet) ---------- */}
      <div className="settings-group">
        <p className="settings-group__title">Âm thanh</p>
        <label className="settings__row">
          <span className="settings__label">
            Âm lượng chính
            <span className="settings__hint">
              Chưa có hệ thống âm thanh — giá trị được lưu sẵn.
            </span>
          </span>
          <span className="settings__control">
            <input
              className="settings__range"
              type="range"
              min={0}
              max={100}
              step={1}
              value={settings.masterVolume}
              onChange={(event) => onChange({ masterVolume: Number(event.target.value) })}
            />
            <output className="settings__value">{settings.masterVolume}%</output>
          </span>
        </label>
        <label className="settings__row">
          <span className="settings__label">
            Nhạc nền
            <span className="settings__hint">Chưa có hệ thống âm thanh — giá trị được lưu sẵn.</span>
          </span>
          <span className="settings__control">
            <input
              className="settings__range"
              type="range"
              min={0}
              max={100}
              step={1}
              value={settings.musicVolume}
              onChange={(event) => onChange({ musicVolume: Number(event.target.value) })}
            />
            <output className="settings__value">{settings.musicVolume}%</output>
          </span>
        </label>
        <label className="settings__row">
          <span className="settings__label">
            Hiệu ứng âm thanh
            <span className="settings__hint">Chưa có hệ thống âm thanh — giá trị được lưu sẵn.</span>
          </span>
          <span className="settings__control">
            <input
              className="settings__range"
              type="range"
              min={0}
              max={100}
              step={1}
              value={settings.sfxVolume}
              onChange={(event) => onChange({ sfxVolume: Number(event.target.value) })}
            />
            <output className="settings__value">{settings.sfxVolume}%</output>
          </span>
        </label>
      </div>

      {/* ---------- Hình ảnh ---------- */}
      <div className="settings-group">
        <p className="settings-group__title">Hình ảnh</p>
        <label className="settings__row">
          <span className="settings__label">
            Chất lượng đồ họa
            <span className="settings__hint">
              Chưa có hệ thống đồ họa — giá trị được lưu sẵn.
            </span>
          </span>
          <select
            className="settings__select"
            value={settings.graphicsQuality}
            onChange={(event) =>
              onChange({
                graphicsQuality: event.target.value as SettingsState['graphicsQuality'],
              })
            }
          >
            {QUALITY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <div className="settings__row">
          <span className="settings__label">
            Toàn màn hình
            <span className="settings__hint">
              {fullscreenActive ? 'Đang bật.' : 'Đang tắt.'} Trình duyệt chỉ cho phép
              toàn màn hình sau thao tác click.
            </span>
          </span>
          <Button variant="secondary" className="btn--nowrap" onClick={onToggleFullscreen}>
            {fullscreenActive ? 'Tắt toàn màn hình' : 'Bật toàn màn hình'}
          </Button>
        </div>
        {fullscreenError && (
          <p className="field__error" role="alert">
            <AlertIcon />
            {fullscreenError}
          </p>
        )}
      </div>

      {/* ---------- Khác ---------- */}
      <div className="settings-group">
        <p className="settings-group__title">Khác</p>
        <label className="settings__row">
          <span className="settings__label">
            Giảm chuyển động
            <span className="settings__hint">
              Tắt hiệu ứng di chuyển ngoài cài đặt hệ điều hành.
            </span>
          </span>
          <input
            className="settings__switch"
            type="checkbox"
            checked={settings.reducedMotion}
            onChange={(event) => onChange({ reducedMotion: event.target.checked })}
          />
        </label>
      </div>

      <footer className="panel__footer">
        <span>Phiên bản 1.0.0</span>
      </footer>
    </section>
  );
}
