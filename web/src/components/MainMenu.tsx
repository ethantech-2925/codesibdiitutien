// Main Menu component (T08) — navigation + settings ownership + motion.
// Motion is transform/opacity-only and reduced-motion aware: pointer parallax
// (rAF-throttled), mounting panels, and CSS-only qi motes. No backend invented.
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import Button from './Button';
import LoadGamePanel from './LoadGamePanel';
import NewGamePanel from './NewGamePanel';
import SettingsPanel from './SettingsPanel';
import { LockIcon, VolumeIcon, VolumeMuteIcon } from './icons';
import { loadSettings, saveSettings, type SettingsState } from '../settings/store';
import {
  playBackSfx,
  playClickSfx,
  playHoverSfx,
  setAudioMuted,
  startBgm,
  updateBgmVolume,
} from '../audio/sfx';

const POEMS = [
  'Lạc phách cốc trung hàn phong xuy',
  'Xuân thu thiền minh thiếu niên quy',
  'Đãng hồn sơn xứ thạch nhân lệ',
  'Định tiên du tẩu ma hướng bắc',
  'Nghịch lưu hà thượng vạn tiên thoái',
  'Ái tình bất địch kiên trì lệ',
  'Túc mệnh thiên thành mệnh trung bại',
  'Tiên tôn hối, nhi ngã bất hối',
] as const;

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

// Deterministic 2D pixel night-sky stars (zero Math.random → stable renders)
const STARS = Array.from({ length: 52 }, (_, i) => {
  const left = ((i * 37 + 11) % 96) + 2;
  const top = ((i * 29 + 5) % 68) + 2;
  const size = i % 6 === 0 ? 3 : 2;
  const cross = i % 8 === 0;
  const gold = i % 4 === 0;
  const duration = 2.4 + (i % 5) * 0.7;
  const delay = -((i * 1.1) % 5);
  return { left, top, size, cross, gold, duration, delay };
});

// Glowing pixel fireflies / qi motes rising from Thanh Mao Sơn
const FIREFLIES = Array.from({ length: 24 }, (_, i) => {
  const left = ((i * 41 + 7) % 94) + 3;
  const top = 56 + ((i * 23) % 40);
  const size = i % 4 === 0 ? 4 : 3;
  const jade = i % 2 === 0;
  const duration = 12 + (i % 6) * 2.8;
  const delay = -((i * 2.3) % 18);
  const driftX = (i % 2 === 0 ? 1 : -1) * (14 + (i % 4) * 10);
  return { left, top, size, jade, duration, delay, driftX };
});

// Scenic spots where Xuân Thu Thiền appears, flutters briefly, vanishes, and reappears
const CICADA_SPOTS = [
  { left: '8%', top: '20%' },
  { left: '78%', top: '16%' },
  { left: '84%', top: '52%' },
  { left: '12%', top: '62%' },
  { left: '68%', top: '34%' },
] as const;

// Swaying 2D pixel reeds (cỏ lau) & grass tufts along the bottom ground
const REEDS = Array.from({ length: 28 }, (_, i) => {
  const left = (i * 3.6 + (i % 2) * 0.9) % 99;
  const tall = i % 3 === 0;
  const height = tall ? 46 + (i % 4) * 8 : 22 + (i % 3) * 6;
  const duration = tall ? 3.8 + (i % 4) * 0.7 : 2.8 + (i % 3) * 0.6;
  const delay = -((i * 0.55) % 4);
  const swayDeg = tall ? 6 + (i % 3) * 2 : 4 + (i % 2) * 2;
  return { left, tall, height, duration, delay, swayDeg };
});

export default function MainMenu() {
  const [screen, setScreen] = useState<Screen>('menu');
  const [settings, setSettings] = useState<SettingsState>(() => loadSettings(localStorage));
  const [fullscreenActive, setFullscreenActive] = useState(false);
  const [fullscreenError, setFullscreenError] = useState<string | null>(null);
  const [exitBlocked, setExitBlocked] = useState(false);
  const [poemIndex, setPoemIndex] = useState(0);
  const [activatingId, setActivatingId] = useState<MenuEntry['id'] | null>(null);
  const [muted, setMuted] = useState(false);
  const [cicadaSpotIndex, setCicadaSpotIndex] = useState(0);
  const exitTimer = useRef<number | undefined>(undefined);
  const activateTimer = useRef<number | undefined>(undefined);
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

  useEffect(() => () => {
    window.clearTimeout(exitTimer.current);
    window.clearTimeout(activateTimer.current);
  }, []);

  useEffect(() => {
    if (settings.reducedMotion) return;
    const id = window.setInterval(() => {
      setPoemIndex((prev) => (prev + 1) % POEMS.length);
    }, 6000);
    return () => window.clearInterval(id);
  }, [settings.reducedMotion]);

  // Teleport Xuân Thu Thiền to a new scenic spot after each brief flight
  useEffect(() => {
    if (settings.reducedMotion) return;
    const id = window.setInterval(() => {
      setCicadaSpotIndex((prev) => (prev + 1) % CICADA_SPOTS.length);
    }, 5200);
    return () => window.clearInterval(id);
  }, [settings.reducedMotion]);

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

  function openScreen(_id: MenuEntry['id'], target: Screen, rowIndex: number) {
    lastTriggerIndex.current = rowIndex;
    setScreen(target);
  }

  useEffect(() => {
    setAudioMuted(muted);
    updateBgmVolume(settings);
  }, [muted, settings]);

  function handleToggleMute() {
    startBgm(settings);
    setMuted((prev) => !prev);
  }

  function handleRowClick(id: MenuEntry['id'], rowIndex: number) {
    startBgm(settings);
    playClickSfx(settings);
    if (id === 'exit') {
      handleExit();
      return;
    }
    const target: Screen | null =
      id === 'settings' ? 'settings' : id === 'new-game' ? 'new-game' : id === 'load-game' ? 'load-game' : null;
    if (!target) return;

    if (settings.reducedMotion) {
      openScreen(id, target, rowIndex);
      return;
    }

    setActivatingId(id);
    window.clearTimeout(activateTimer.current);
    activateTimer.current = window.setTimeout(() => {
      setActivatingId(null);
      openScreen(id, target, rowIndex);
    }, 125);
  }

  // Back to menu: return focus to the row that opened the panel (keyboard
  // continuity, DESIGN.md §7 "predictable back").
  function handleBack() {
    playBackSfx(settings);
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
        {/* Rich 2D Pixel Starfield */}
        <div className="menu-bg__stars" aria-hidden="true">
          {STARS.map((star, i) => (
            <span
              key={i}
              className={[
                'star',
                star.cross && 'star--cross',
                star.gold && 'star--gold',
              ]
                .filter(Boolean)
                .join(' ')}
              style={{
                left: `${star.left}%`,
                top: `${star.top}%`,
                width: `${star.size}px`,
                height: `${star.size}px`,
                animationDuration: `${star.duration}s`,
                animationDelay: `${star.delay}s`,
              }}
            />
          ))}
        </div>
        {/* Occasional shooting stars / kiếm quang */}
        <div className="menu-bg__shooting" aria-hidden="true">
          <span className="shooting-star shooting-star--1" />
          <span className="shooting-star shooting-star--2" />
          <span className="shooting-star shooting-star--3" />
          <span className="shooting-star shooting-star--4" />
        </div>
        {/* Pixel Moon */}
        <div className="menu-bg__moon" aria-hidden="true" />
        {/* Drifting pixel clouds & mountain mist */}
        <div className="menu-bg__clouds" aria-hidden="true">
          <span className="cloud cloud--1" />
          <span className="cloud cloud--2" />
          <span className="cloud cloud--3" />
        </div>
        {/* Xuân Thu Thiền (Spring Autumn Cicada) — flutters briefly, vanishes, reappears elsewhere */}
        <div
          key={cicadaSpotIndex}
          className="menu-bg__cicada"
          style={{
            left: CICADA_SPOTS[cicadaSpotIndex].left,
            top: CICADA_SPOTS[cicadaSpotIndex].top,
          }}
          aria-hidden="true"
        >
          <svg
            className="cicada-svg"
            viewBox="0 0 24 20"
            shapeRendering="crispEdges"
          >
            {/* Left translucent wing */}
            <g className="cicada-wing cicada-wing--l">
              <rect x="2" y="4" width="6" height="2" fill="#8FB8A0" opacity="0.55" />
              <rect x="1" y="6" width="8" height="3" fill="#6E9C81" opacity="0.45" />
              <rect x="3" y="9" width="6" height="2" fill="#E8D5A3" opacity="0.35" />
              <rect x="4" y="6" width="4" height="1" fill="#E8D5A3" opacity="0.5" />
            </g>
            {/* Right translucent wing */}
            <g className="cicada-wing cicada-wing--r">
              <rect x="16" y="4" width="6" height="2" fill="#8FB8A0" opacity="0.55" />
              <rect x="15" y="6" width="8" height="3" fill="#6E9C81" opacity="0.45" />
              <rect x="15" y="9" width="6" height="2" fill="#E8D5A3" opacity="0.35" />
              <rect x="16" y="6" width="4" height="1" fill="#E8D5A3" opacity="0.5" />
            </g>
            {/* Antennae */}
            <rect x="10" y="1" width="1" height="2" fill="#C9A962" />
            <rect x="13" y="1" width="1" height="2" fill="#C9A962" />
            {/* Head & golden eyes */}
            <rect x="10" y="3" width="4" height="2" fill="#C9A962" />
            <rect x="9" y="4" width="1" height="1" fill="#E8D5A3" />
            <rect x="14" y="4" width="1" height="1" fill="#E8D5A3" />
            {/* Jade-gold segmented body */}
            <rect x="10" y="5" width="4" height="3" fill="#46695A" />
            <rect x="11" y="5" width="2" height="2" fill="#6E9C81" />
            <rect x="10" y="8" width="4" height="3" fill="#6E9C81" />
            <rect x="11" y="9" width="2" height="1" fill="#E8D5A3" opacity="0.85" />
            <rect x="10" y="11" width="4" height="3" fill="#46695A" />
            <rect x="11" y="11" width="2" height="2" fill="#8FB8A0" />
            <rect x="11" y="14" width="2" height="2" fill="#C9A962" />
            <rect x="11" y="16" width="1" height="1" fill="#E8D5A3" />
          </svg>
          <span className="cicada-spark cicada-spark--1" />
          <span className="cicada-spark cicada-spark--2" />
          <span className="cicada-spark cicada-spark--3" />
        </div>
        {/* Thanh Mao Sơn 2D pixel silhouette + Cổ Nguyệt Phương Nguyên & Ngũ Chỉ Quyền Tâm Kiếm */}
        <svg
          className="menu-bg__mountains"
          viewBox="0 0 320 90"
          preserveAspectRatio="xMidYMax slice"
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
          {/* Cổ Nguyệt Phương Nguyên silhouette on peak (x=270..286) + moonlit rim-light + Ngũ Chỉ Quyền Tâm Kiếm */}
          <g className="menu-bg__fangyuan">
            <rect x="275" y="21" width="5" height="4" fill="#1D2432" />
            <rect x="274" y="25" width="7" height="9" fill="#1D2432" />
            <rect x="272" y="27" width="2" height="5" fill="#1D2432" />
            <rect x="281" y="26" width="3" height="2" fill="#2A3446" />
            {/* Moonlit rim-light */}
            <rect x="279" y="21" width="1" height="4" fill="#8FB8A0" opacity="0.45" />
            <rect x="280" y="25" width="1" height="8" fill="#8FB8A0" opacity="0.35" />
            {/* Kiếm khí Ngũ Chỉ Quyền Tâm Kiếm */}
            <rect x="284" y="15" width="1" height="13" fill="#6E9C81" opacity="0.6" />
            <rect x="286" y="12" width="1" height="15" fill="#C9A962" opacity="0.5" />
          </g>
        </svg>
        {/* Swaying 2D pixel ground meadow: cỏ lau (reeds) & grass tufts */}
        <div className="menu-bg__ground" aria-hidden="true">
          <div className="ground-soil" />
          {REEDS.map((r, i) => (
            <div
              key={i}
              className={r.tall ? 'reed reed--tall' : 'reed reed--grass'}
              style={
                {
                  left: `${r.left}%`,
                  height: `${r.height}px`,
                  animationDuration: `${r.duration}s`,
                  animationDelay: `${r.delay}s`,
                  '--sway': `${r.swayDeg}deg`,
                } as React.CSSProperties
              }
            >
              <span className="reed__stem" />
              {r.tall && <span className="reed__plume" />}
            </div>
          ))}
        </div>
        {/* Glowing jade & gold pixel fireflies */}
        <div className="menu-motes">
          {FIREFLIES.map((f, i) => (
            <span
              key={i}
              className={f.jade ? 'mote mote--jade' : 'mote mote--gold'}
              style={
                {
                  left: `${f.left}%`,
                  top: `${f.top}%`,
                  width: `${f.size}px`,
                  height: `${f.size}px`,
                  animationDuration: `${f.duration}s`,
                  animationDelay: `${f.delay}s`,
                  '--drift-x': `${f.driftX}px`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      </div>

      <Button
        variant="ghost"
        className="mute-toggle"
        onClick={handleToggleMute}
        aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
        title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
      >
        {muted ? <VolumeMuteIcon /> : <VolumeIcon />}
      </Button>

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
              <h1 className="game-title">Cổ Chân Nhân</h1>
              <p className="game-subtitle">Aetherion Realm · 2D Pixel PvP</p>
              <div className="ornament" aria-hidden="true">
                <span className="ornament__glyph">春秋</span>
                <span className="ornament__diamond">◆</span>
                <span className="ornament__glyph">青茅</span>
              </div>
              <p className="menu-poem" key={poemIndex} aria-live="polite">
                “{POEMS[poemIndex]}”
              </p>
            </header>

            <div className="menu-panel">
              <span className="menu-panel__corner menu-panel__corner--tl" aria-hidden="true" />
              <span className="menu-panel__corner menu-panel__corner--tr" aria-hidden="true" />
              <span className="menu-panel__corner menu-panel__corner--bl" aria-hidden="true" />
              <span className="menu-panel__corner menu-panel__corner--br" aria-hidden="true" />

              <nav className="menu-list" aria-label="Điều hướng chính" onKeyDown={handleNavKeyDown}>
                {ENTRIES.map((entry, rowIndex) => {
                  const unavailable = entry.reason !== undefined;
                  const isActivating = activatingId === entry.id;
                  return (
                    <Button
                      key={entry.id}
                      className={`menu-row${isActivating ? ' menu-row--activating' : ''}`}
                      disabled={unavailable}
                      onMouseEnter={unavailable ? undefined : () => playHoverSfx(settings)}
                      onClick={unavailable ? undefined : () => handleRowClick(entry.id, rowIndex)}
                    >
                      <span className="menu-row__label">{entry.label}</span>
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
            </div>

            {exitBlocked && (
              <p className="exit-message" role="status">
                Trình duyệt không cho phép đóng tab này — hãy đóng thủ công.
              </p>
            )}

            <footer className="menu-footer">
              <span>v1.0.0</span>
              <span className="guofeng-seal" aria-hidden="true">
                蠱
              </span>
            </footer>
          </>
        )}
      </div>
    </main>
  );
}
