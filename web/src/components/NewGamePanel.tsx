// New Game flow (T06) — character name input, validation, confirmation step.
// Character creation entry = the name field; attributes/creation come later.
// The start-game action is honestly disabled: no gameplay system exists yet.
import { useState } from 'react';
import Button from './Button';
import { AlertIcon, ChevronLeftIcon } from './icons';
import { useSubScreen } from '../hooks/useSubScreen';
import { validateCharacterName } from '../validation/characterName';

type Step = 'edit' | 'confirm';

export default function NewGamePanel({ onBack }: { onBack: () => void }) {
  const panelRef = useSubScreen<HTMLElement>(onBack);
  const [step, setStep] = useState<Step>('edit');
  const [name, setName] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const validation = validateCharacterName(name);
  const showError = submitted && !validation.ok;

  function handleContinue() {
    setSubmitted(true);
    if (validateCharacterName(name).ok) setStep('confirm');
  }

  return (
    <section className="panel" aria-labelledby="new-game-title" ref={panelRef}>
      <header className="panel__header">
        <Button className="btn--back" onClick={onBack}>
          <ChevronLeftIcon />
          Menu chính
        </Button>
      </header>

      <h1 className="panel__title" id="new-game-title">
        Ván mới
      </h1>

      {step === 'edit' ? (
        <form
          className="flow-form"
          onSubmit={(event) => {
            event.preventDefault();
            handleContinue();
          }}
        >
          <label className="field__label" htmlFor="character-name">
            Tên nhân vật
          </label>
          <input
            id="character-name"
            className="field__input"
            value={name}
            maxLength={32}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={showError || undefined}
            aria-describedby={showError ? 'character-name-error' : 'character-name-hint'}
            autoComplete="off"
          />
          {showError ? (
            <p className="field__error" id="character-name-error" role="alert">
              <AlertIcon />
              {validation.error}
            </p>
          ) : (
            <p className="field__hint" id="character-name-hint">
              2–24 ký tự; chữ, số, khoảng trắng, gạch ngang, dấu chấm.
            </p>
          )}
          <Button variant="primary" type="submit" className="flow-form__submit">
            Xác nhận tên
          </Button>
        </form>
      ) : (
        <div className="confirm">
          <p className="confirm__summary">
            Nhân vật mới: <strong>{name.trim()}</strong>
          </p>
          <p className="confirm__note">
            Chưa thể bắt đầu: hệ thống gameplay chưa được implement. Nút bắt
            đầu sẽ được kích hoạt khi task gameplay hoàn tất — không giả lập
            hành động bắt đầu.
          </p>
          <div className="confirm__actions">
            <Button variant="primary" disabled>
              Bắt đầu
            </Button>
            <Button
              onClick={() => {
                setStep('edit');
                setSubmitted(false);
              }}
            >
              Sửa tên
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
