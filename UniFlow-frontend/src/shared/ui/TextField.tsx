import { useId, type InputHTMLAttributes, type ReactNode } from 'react';

export type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & {
  label?: string;
  supportingText?: string;
  error?: string;
  requiredMark?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  id?: string;
};

export function TextField({
  className = '',
  disabled = false,
  error,
  id: providedId,
  label,
  leadingIcon,
  requiredMark = false,
  supportingText,
  trailingIcon,
  ...props
}: TextFieldProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const supportId = `${id}-support`;

  return (
    <label className={['uf-field', className].filter(Boolean).join(' ')} htmlFor={id}>
      {label && <span className="uf-field__label">{label}{requiredMark && <span className="uf-field__required">*</span>}</span>}
      <span className={['uf-field__control', error ? 'uf-field__control--error' : '', disabled ? 'uf-field__control--disabled' : ''].filter(Boolean).join(' ')}>
        {leadingIcon && <span className="uf-field__icon" aria-hidden="true">{leadingIcon}</span>}
        <input {...props} id={id} className="uf-field__input" disabled={disabled} aria-invalid={Boolean(error)} aria-describedby={error || supportingText ? supportId : undefined} />
        {trailingIcon && <span className="uf-field__icon" aria-hidden="true">{trailingIcon}</span>}
      </span>
      {(error || supportingText) && <span className={['uf-field__support', error ? 'uf-field__support--error' : ''].filter(Boolean).join(' ')} id={supportId}>{error ?? supportingText}</span>}
    </label>
  );
}
