export function supportsPopover(dialog: HTMLDialogElement): boolean {
  return typeof dialog.showPopover === 'function';
}

export function isPopoverOpen(dialog: HTMLDialogElement): boolean {
  return supportsPopover(dialog) && dialog.matches(':popover-open');
}

/** Drag uses a non-modal overlay so the trigger can keep the pointer. */
export function presentDialog(dialog: HTMLDialogElement, modal: boolean, isNavOpen: () => boolean) {
  if (modal) {
    if (isPopoverOpen(dialog)) dialog.hidePopover();
    // showModal() cannot promote a dialog that was opened with show().
    if (dialog.open) dialog.close();
    // Restoring focus can synchronously close or disconnect the nav.
    if (dialog.isConnected && isNavOpen()) dialog.showModal();
  } else if (!dialog.open && !isPopoverOpen(dialog)) {
    if (supportsPopover(dialog)) dialog.showPopover();
    else dialog.show();
  }
}
