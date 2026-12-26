// Load Game flow — Hồ Sơ Cổ Sư (in-world empty state until save system is built).
import Button from './Button';
import { ChevronLeftIcon } from './icons';
import { useSubScreen } from '../hooks/useSubScreen';

export default function LoadGamePanel({ onBack }: { onBack: () => void }) {
  const panelRef = useSubScreen<HTMLElement>(onBack);

  return (
    <section className="panel" aria-labelledby="load-game-title" ref={panelRef}>
      <header className="panel__header">
        <Button variant="ghost" className="btn--back" onClick={onBack}>
          <ChevronLeftIcon />
          Quay lại
        </Button>
      </header>

      <h1 className="panel__title" id="load-game-title">
        Hồ Sơ Cổ Sư
      </h1>

      <div className="save-empty">
        <p className="save-empty__title">Chưa có Cổ Sư nào được lưu</p>
        <p className="save-empty__note">
          Hãy tạo một Cổ Sư mới để chuẩn bị bước vào Thanh Mao Sơn và Đấu Trường
          Sinh Tử Đài.
        </p>
      </div>

      <div className="confirm__actions">
        <Button variant="primary" disabled>
          Chọn Cổ Sư
        </Button>
      </div>
    </section>
  );
}
