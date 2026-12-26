// Character name validation (T06) — pure function, unit-testable without DOM.
export interface NameValidation {
  ok: boolean;
  error?: string;
}

const MIN_LENGTH = 2;
const MAX_LENGTH = 24;
// Letters (any script, incl. Vietnamese), numbers, spaces, hyphen, dot.
const ALLOWED = /^[\p{L}\p{N} .-]+$/u;

export function validateCharacterName(raw: string): NameValidation {
  const name = raw.trim();
  if (name.length === 0) {
    return { ok: false, error: 'Tên nhân vật không được để trống.' };
  }
  if (name.length < MIN_LENGTH) {
    return { ok: false, error: `Tên phải có tối thiểu ${MIN_LENGTH} ký tự.` };
  }
  if (name.length > MAX_LENGTH) {
    return { ok: false, error: `Tên không được vượt quá ${MAX_LENGTH} ký tự.` };
  }
  if (!ALLOWED.test(name)) {
    return {
      ok: false,
      error: 'Tên chỉ chứa chữ, số, khoảng trắng, dấu gạch ngang và dấu chấm.',
    };
  }
  return { ok: true };
}
