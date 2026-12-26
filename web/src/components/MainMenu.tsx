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
  { id: 'continue', label: 'Vào Đấu Trường', reason: 'Đấu trường đang khóa' },
  { id: 'new-game', label: 'Tạo Cổ Sư' },
  { id: 'load-game', label: 'Hồ Sơ Cổ Sư' },
  { id: 'cultivation', label: 'Cổ Trùng', reason: 'Chưa mở khóa Cổ Trùng' },
  { id: 'settings', label: 'Cài đặt' },
  { id: 'exit', label: 'Thoát' },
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
        {/* Thanh Mao Sơn 2D pixel silhouette (SVG, crispEdges) */}
        <svg
          className="menu-bg__mountains"
          viewBox="0 0 320 90"
          preserveAspectRatio="none"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          <path
            d="M0 90 L0 64 L16 64 L16 54 L32 54 L32 46 L48 46 L48 58 L68 58 L68 42 L86 42 L86 30 L102 30 L102 44 L124 44 L124 56 L148 56 L148 38 L168 38 L168 24 L184 24 L184 36 L204 36 L204 52 L228 52 L228 40 L248 40 L248 48 L270 48 L270 34 L290 34 L290 50 L308 50 L308 60 L320 60 L320 90 Z"
            fill="#0B0E13"
          />
          <path
            d="M0 90 L0 74 L24 74 L24 66 L52 66 L52 72 L82 72 L82 60 L110 60 L110 68 L142 68 L142 62 L174 62 L174 70 L210 70 L210 64 L244 64 L244 74 L280 74 L280 66 L320 66 L320 90 Z"
            fill="#080A0E"
          />
        </svg>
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
              <div className="title-seal" aria-hidden="true">
                蠱
              </div>
              <h1 className="game-title">Cổ Chân Nhân</h1>
              <p className="game-subtitle">Aetherion Realm · 2D Pixel PvP</p>
              <div className="ornament" aria-hidden="true">
                <span className="ornament__glyph">春秋</span>
                <span className="ornament__diamond">◆</span>
                <span className="ornament__glyph">青茅</span>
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
