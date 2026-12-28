type Props = {
  onClick: () => void;
  className?: string;
  label?: string;
};

export function TeacherBack({ onClick, className = '', label = 'Назад' }: Props) {
  return <button type="button" className={('teacher-back ' + className).trim()} aria-label={label} onClick={onClick}>
    <span aria-hidden="true" />
  </button>;
}
