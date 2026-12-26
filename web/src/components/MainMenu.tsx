// Main Menu component (T08) — navigation + settings ownership + motion.
// Motion is transform/opacity-only and reduced-motion aware: pointer parallax
// (rAF-throttled), mounting panels, and CSS-only qi motes. No backend invented.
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

const MOTES = 7; // subtle atmospheric particles — CSS-only, aria-hidden

export default function MainMenu() {
  const [screen, setScreen] = useState<Screen>('menu');
  const [settings, setSettings] = useState<SettingsState>(() => loadSettings(localStorage));
  const [fullscreenActive, setFullscreenActive] = useState(false);
  const [fullscreenError, setFullscreenError] = useState<string | null>(null);
  const [exitBlocked, setExitBlocked] = useState(false);
  const exitTimer = useRef<number | undefined>(undefined);
  const screenRef = useRef<HTMLElement | null>(null);
  const parallaxFrame = useRef<number>(0);
  const lastTriggerIndex = useRef<number | null>(null);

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

  // Background parallax: pointer position → --par-x/--par-y on the screen
  // root (consumed by CSS transforms on the motes layer and ornament).
  // rAF-throttled; inert under either reduced-motion mechanism.
  useEffect(() => {
    const el = screenRef.current;
    if (!el) return;
    const target: HTMLElement = el; // const with explicit type: narrowing survives closures
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    function onPointerMove(event: PointerEvent) {
      if (motionQuery.matches || document.documentElement.dataset.reducedMotion === 'on') return;
      const rect = target.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      cancelAnimationFrame(parallaxFrame.current);
      parallaxFrame.current = requestAnimationFrame(() => {
        target.style.setProperty('--par-x', x.toFixed(3));
        target.style.setProperty('--par-y', y.toFixed(3));
      });
    }
    el.addEventListener('pointermove', onPointerMove);
    return () => {
      el.removeEventListener('pointermove', onPointerMove);
      cancelAnimationFrame(parallaxFrame.current);
    };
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

  function openScreen(id: MenuEntry['id'], target: Screen, rowIndex: number) {
    lastTriggerIndex.current = rowIndex;
    setScreen(target);
  }

  function handleRowClick(id: MenuEntry['id'], rowIndex: number) {
    if (id === 'settings') openScreen(id, 'settings', rowIndex);
    else if (id === 'new-game') openScreen(id, 'new-game', rowIndex);
    else if (id === 'load-game') openScreen(id, 'load-game', rowIndex);
    else if (id === 'exit') handleExit();
  }

  // Back to menu: return focus to the row that opened the panel (keyboard
  // continuity, DESIGN.md §7 "predictable back").
  function handleBack() {
    const rowIndex = lastTriggerIndex.current;
    lastTriggerIndex.current = null;
    setScreen('menu');
    if (rowIndex !== null) {
      requestAnimationFrame(() => {
        const rows = document.querySelectorAll<HTMLButtonElement>(
          '.menu-list button:not([disabled])'
        );
        rows[Math.min(rowIndex, rows.length - 1)]?.focus();
      });
    }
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
    <main className="menu-screen" ref={screenRef}>
      <div className="menu-bg" aria-hidden="true">
        <div className="menu-bg__base" />
        {/* Vignette — PLACEHOLDER, OFF by default (DESIGN.md §9/§13). */}
        <div className="menu-bg__vignette" />
        {/* Atmospheric qi motes — subtle, transform/opacity only (T08). */}
        <div className="menu-motes">
          {Array.from({ length: MOTES }, (_, i) => (
            <span key={i} />
          ))}
        </div>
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
              {ENTRIES.map((entry, rowIndex) => {
                const unavailable = entry.reason !== undefined;
                return (
                  <Button
                    key={entry.id}
                    className="menu-row"
                    disabled={unavailable}
                    onClick={unavailable ? undefined : () => handleRowClick(entry.id, rowIndex)}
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
