const dialog = document.querySelector<HTMLDialogElement>('#terminal-dialog');
const openButtons = document.querySelectorAll<HTMLButtonElement>('[data-terminal-open]');
const closeButton = dialog?.querySelector<HTMLButtonElement>('[data-terminal-close]');
const input = dialog?.querySelector<HTMLInputElement>('#terminal-command');
let lastTrigger: HTMLButtonElement | null = null;

if (dialog) {
  openButtons.forEach((button) => {
    button.addEventListener('click', () => {
      lastTrigger = button;
      if (!dialog.open) dialog.showModal();
      input?.focus();
    });
  });

  closeButton?.addEventListener('click', () => dialog.close());

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener('close', () => {
    if (lastTrigger?.getClientRects().length) lastTrigger.focus();
    else document.querySelector<HTMLButtonElement>('[data-menu-toggle]')?.focus();
  });
}
