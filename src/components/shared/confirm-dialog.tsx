'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { errorMessage } from '@/lib/errors';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  text: string;
  /** Says what happens, for example "Cancel batch". */
  confirmLabel: string;
  keepLabel: string;
  /** Closes the dialog when it succeeds. An error is shown as a toast and keeps it open. */
  onConfirm: () => Promise<void>;
};

export function ConfirmDialog({ open, onOpenChange, title, text, confirmLabel, keepLabel, onConfirm }: Props) {
  const [busy, setBusy] = useState(false);
  const confirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
      onOpenChange(false);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };
  return (
    <AlertDialog open={open} onOpenChange={(next) => !busy && onOpenChange(next)}>
      <AlertDialogContent className="kh-dlg kh-col kh-g16 max-w-120! p-7! ring-0!">
        <AlertDialogTitle className="kh-h3">{title}</AlertDialogTitle>
        <AlertDialogDescription className="text-[17px]! text-foreground!">{text}</AlertDialogDescription>
        <div className="kh-row kh-wrapx mt-2 justify-end">
          <button type="button" className="kh-btn kh-out" disabled={busy} onClick={() => onOpenChange(false)}>{keepLabel}</button>
          <button type="button" className="kh-btn kh-ac" disabled={busy} onClick={confirm}>{busy ? 'Please wait…' : confirmLabel}</button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
