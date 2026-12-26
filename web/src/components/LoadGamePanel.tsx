// Load Game flow (T06) — clearly identified PLACEHOLDER UI: no save system
// exists in this app (inspected: only localStorage use is the motion
// setting). Never fabricates save slots or claims loading works.
import { useState } from 'react';
import Button from './Button';
import { ChevronLeftIcon } from './icons';
import { useSubScreen } from '../hooks/useSubScreen';

export default function LoadGamePanel({ onBack }: { onBack: () => void }) {
  const panelRef = useSubScreen<HTMLElement>(onBack);

  // Honest inspection of local storage at open time.
  const [storageKeyCount] = useState<number>(() => {
    try {
      return Object.keys(localStorage).length;
    } catch {
      return -1; // storage unavailable (private mode etc.) — say so, don't guess
    }
  });

  const storageLine =
    storageKeyCount === -1
      ? 'localStorage không khả dụng trong trình duyệt này.'
      : storageKeyCount === 0
        ? 'localStorage trống.'
        : `localStorage có ${storageKeyCount} khoá — không khoá nào là save data (ứng dụng chưa có hệ thống lưu).`;

  return (
    <section className="panel" aria-labelledby="load-game-title" ref={panelRef}>
      <header className="panel__header">
        <Button className="btn--back" onClick={onBack}>
          <ChevronLeftIcon />
          Menu chính
        </Button>
      </header>

      <h1 className="panel__title" id="load-game-title">
        Tải game
      </h1>

      <div className="save-empty">
        <p className="save-empty__title">Chưa có ván lưu nào</p>
        <p className="save-empty__note">
          Placeholder UI (T06): ứng dụng chưa có hệ thống lưu, nên không có
          slot hay metadata nào để hiển thị. {storageLine}
        </p>
      </div>

      <div className="confirm__actions">
        <Button variant="primary" disabled>
          Tải ván
        </Button>
      </div>
    </section>
  );
}
