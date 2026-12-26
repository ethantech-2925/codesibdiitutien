// Main Menu component (T07) — navigation + settings ownership.
// Settings state lives here: one source of truth, persisted through
// localStorage (settings/store.ts), applied globally (reduced motion) and
// synced with the browser (fullscreenchange). No backend invented.
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import Button from './Button';
import LoadGamePanel from './LoadGamePanel';
import NewGamePanel from './NewGamePanel';
import SettingsPanel from './SettingsPanel';
import { LockIcon } from './icons';
import { loadSettings, saveSettings, type SettingsState } from '../settings/store';

type Screen = 'menu' | 'settings' | 'new-game' | 'load-game';

interface MenuEntry {
  id: 'continue' | 'new-game' | 'load-game' | 'character' | 'cultivation' | 'settings' | 'exit';
  label: string;
  reason?: string; // honest reason rendered when the feature is unavailable
}

const ENTRIES: MenuEntry[] = [
  { id: 'continue', label: 'Tiếp tục', reason: 'Chưa có ván lưu' },
  { id: 'new-game', label: 'Ván mới' },
  { id: 'load-game', label: 'Tải game' },
  { id: 'character', label: 'Nhân vật', reason: 'Chưa có hệ thống nhân vật' },
  { id: 'cultivation', label: 'Tu luyện', reason: 'Chưa có hệ thống tu luyện' },
  { id: 'settings', label: 'Cài đặt' },
  { id: 'exit', label: 'Thoát game' },
];

export default function MainMenu() {
  const [screen, setScreen] = useState<Screen>('menu');
  const [settings, setSettings] = useState<SettingsState>(() => loadSettings(localStorage));
  const [fullscreenActive, setFullscreenActive] = useState(false);
  const [fullscreenError, setFullscreenError] = useState<string | null>(null);
  const [exitBlocked, setExitBlocked] = useState(false);
  const exitTimer = useRef<number | undefined>(undefined);

  // Apply the accessibility preference globally, including on load.
  useEffect(() => {
    document.documentElement.dataset.reducedMotion = settings.reducedMotion ? 'on' : 'off';
  }, [settings.reducedMotion]);

  // Keep fullscreen state in sync with the browser (F11/Esc included).
  useEffect(() => {
    function onFullscreenChange() {
      const active = document.fullscreenElement !== null;
      setFullscreenActive(active);
      setSettings((prev) => {
        if (prev.fullscreen === active) return prev;
        const next = { ...prev, fullscreen: active };
        saveSettings(localStorage, next);
        return next;
      });
    }
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  // window.close() only works for script-opened windows — be honest when blocked.
  function handleExit() {
    window.close();
    setExitBlocked(true);
    window.clearTimeout(exitTimer.current);
    exitTimer.current = window.setTimeout(() => setExitBlocked(false), 6000);
  }

  useEffect(() => () => window.clearTimeout(exitTimer.current), []);

  // Arrow keys move (skipping disabled rows), Home/End jump, Enter activates.
  function handleNavKeyDown(event: KeyboardEvent<HTMLElement>) {
    const rows = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not([disabled])')
    );
    if (rows.length === 0) return;
    const index = rows.indexOf(document.activeElement as HTMLButtonElement);
    let next = -1;
    if (event.key === 'ArrowDown') {
      next = index === -1 ? 0 : (index + 1) % rows.length;
    } else if (event.key === 'ArrowUp') {
      next = index === -1 ? rows.length - 1 : (index - 1 + rows.length) % rows.length;
    } else if (event.key === 'Home') {
      next = 0;
    } else if (event.key === 'End') {
      next = rows.length - 1;
    }
    if (next >= 0) {
      event.preventDefault();
      rows[next].focus();
    }
  }

  function handleRowClick(id: MenuEntry['id']) {
    if (id === 'settings') setScreen('settings');
    else if (id === 'new-game') setScreen('new-game');
    else if (id === 'load-game') setScreen('load-game');
    else if (id === 'exit') handleExit();
  }

  function handleBack() {
    setScreen('menu');
  }

  function updateSettings(patch: Partial<SettingsState>) {
    setFullscreenError(null);
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(localStorage, next);
      return next;
    });
  }

  function handleToggleFullscreen() {
    setFullscreenError(null);
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {
        setFullscreenError('Trình duyệt không thể thoát chế độ toàn màn hình.');
      });
    } else {
      document.documentElement
        .requestFullscreen()
        .catch(() => {
          setFullscreenError('Trình duyệt đã từ chối chế độ toàn màn hình.');
        });
    }
  }

  return (
    <main className="menu-screen">
      <div className="menu-bg" aria-hidden="true">
        <div className="menu-bg__base" />
        {/* Vignette — PLACEHOLDER, OFF by default (DESIGN.md §9/§13). */}
        <div className="menu-bg__vignette" />
      </div>

      <div className="menu-column">
        {screen === 'settings' && (
          <SettingsPanel
            settings={settings}
            fullscreenActive={fullscreenActive}
            fullscreenError={fullscreenError}
            onToggleFullscreen={handleToggleFullscreen}
            onChange={updateSettings}
            onBack={handleBack}
          />
        )}
        {screen === 'new-game' && <NewGamePanel onBack={handleBack} />}
        {screen === 'load-game' && <LoadGamePanel onBack={handleBack} />}
        {screen === 'menu' && (
          <>
            <header className="title-block">
              <p className="eyebrow">Menu chính</p>
              {/* PLACEHOLDER: game title / logotype pending brand (DESIGN.md §13) */}
              <h1 className="game-title">Tu Tiên</h1>
              <div className="ornament" aria-hidden="true">
                <span>◆</span>
              </div>
            </header>

            <nav className="menu-list" aria-label="Điều hướng chính" onKeyDown={handleNavKeyDown}>
              {ENTRIES.map((entry) => {
                const unavailable = entry.reason !== undefined;
                return (
                  <Button
                    key={entry.id}
                    className="menu-row"
                    disabled={unavailable}
                    onClick={unavailable ? undefined : () => handleRowClick(entry.id)}
                  >
                    <span>{entry.label}</span>
                    {unavailable && (
                      <span className="menu-row__meta">
                        <LockIcon />
                        {entry.reason}
                      </span>
                    )}
                  </Button>
                );
              })}
            </nav>

            {exitBlocked && (
              <p className="exit-message" role="status">
                Trình duyệt không cho phép đóng tab này — hãy đóng thủ công.
              </p>
            )}

            <footer className="menu-footer">
              <span>v1.0.0</span>
            </footer>
          </>
        )}
      </div>
    </main>
  );
}
