import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { openDialog } from './openDialog';
import './filter-sheet.css';

type Props = {
  action: string;
  reset: () => void;
  apply: () => void;
  close: () => void;
  children: ReactNode;
};

export function FilterSheet({ action, reset, apply, close, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const drag = useRef<{ id: number; top: number } | null>(null);
  const backdrop = useRef(false);

  useLayoutEffect(() => {
    const dialog = ref.current!;
    openDialog(dialog);
    return () => dialog.close();
  }, []);

  function release() {
    drag.current = null;
    ref.current?.style.removeProperty('transform');
  }

  return <dialog ref={ref} className="filter-sheet" aria-label="Фильтры"
    onCancel={close}
    onPointerDown={event => { backdrop.current = event.target === event.currentTarget; }}
    onClick={event => {
      if (backdrop.current && event.target === event.currentTarget) close();
    }}>
    <form onSubmit={event => {
      event.preventDefault();
      apply();
      close();
    }}>
      <header
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0 || (event.target as Element).closest('button')) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { id: event.pointerId, top: event.clientY };
        }}
        onPointerMove={event => {
          if (drag.current?.id !== event.pointerId) return;
          const distance = Math.max(0, event.clientY - drag.current.top);
          ref.current!.style.transform = 'translateY(' + distance + 'px)';
        }}
        onPointerUp={event => {
          if (drag.current?.id !== event.pointerId) return;
          if (event.clientY - drag.current.top >= 64) close();
          else release();
        }}
        onPointerCancel={release}
        onLostPointerCapture={release}>
        <h2>Фильтры</h2>
        <button type="button" onClick={reset}>Сбросить</button>
        <button type="button" aria-label="Закрыть" onClick={close}><X size={20} /></button>
      </header>
      {children}
      <button type="submit">{action}</button>
    </form>
  </dialog>;
}
