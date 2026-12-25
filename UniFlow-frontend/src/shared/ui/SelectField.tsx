import { useId, type ReactNode, type SelectHTMLAttributes } from 'react';

export type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  supportingText?: string;
  error?: string;
  requiredMark?: boolean;
  leadingIcon?: ReactNode;
  id?: string;
};

export function SelectField({
  children,
  className = '',
  disabled = false,
  error,
  id: providedId,
  label,
  leadingIcon,
  requiredMark = false,
  supportingText,
  ...props
}: SelectFieldProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const supportId = `${id}-support`;

  return (
    <label className={['uf-field', className].filter(Boolean).join(' ')} htmlFor={id}>
      {label && <span className="uf-field__label">{label}{requiredMark && <span className="uf-field__required">*</span>}</span>}
      <span className={['uf-field__control', 'uf-select__control', error ? 'uf-field__control--error' : '', disabled ? 'uf-field__control--disabled' : ''].filter(Boolean).join(' ')}>
        {leadingIcon && <span className="uf-field__icon" aria-hidden="true">{leadingIcon}</span>}
        <select {...props} id={id} className="uf-field__input" disabled={disabled} aria-invalid={Boolean(error)} aria-describedby={error || supportingText ? supportId : undefined}>{children}</select>
        <span className="uf-field__chevron" aria-hidden="true">⌄</span>
      </span>
      {(error || supportingText) && <span className={['uf-field__support', error ? 'uf-field__support--error' : ''].filter(Boolean).join(' ')} id={supportId}>{error ?? supportingText}</span>}
    </label>
  );
}
