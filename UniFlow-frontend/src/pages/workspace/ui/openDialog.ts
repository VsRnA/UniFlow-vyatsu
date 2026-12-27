export function openDialog(dialog: HTMLDialogElement | null, mode: 'modal' | 'non-modal' = 'modal') {
  if (!dialog) return;
  if (mode === 'modal') dialog.showModal();
  else dialog.show();

  // Start on the dialog itself. Tab then highlights its first control.
  dialog.focus({ preventScroll: true });
}
