import { openDialog } from './openDialog';
import { useEffect, useRef, type ReactNode } from 'react';

export function StudentDialog({ name, label, close, children }: {
  name: string;
  label: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    openDialog(dialog);
    return () => dialog.close();
  }, []);
  return <dialog ref={ref} className={'student-dialog ' + name} aria-label={label} onCancel={close}
    onClick={event => {
      if (event.target !== event.currentTarget) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (event.clientY < rect.top || event.clientY > rect.bottom || event.clientX < rect.left || event.clientX > rect.right) close();
    }}>
    {children}
  </dialog>;
}
