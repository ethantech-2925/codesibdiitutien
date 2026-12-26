// Reusable button component (T04) — variants per web/DESIGN.md §6.
// Styling only; behavior and labels come from the consumer.
import type { ButtonHTMLAttributes } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export default function Button({ variant, className, type = 'button', ...rest }: ButtonProps) {
  const classes = ['btn', variant && `btn--${variant}`, className].filter(Boolean).join(' ');
  return <button type={type} className={classes} {...rest} />;
}
