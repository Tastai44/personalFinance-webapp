import { Dialog as DialogPrimitive } from 'radix-ui';
import type { ReactNode } from 'react';

import { dialogOverlayClass, dialogPanelClass } from './dialogStyles';

type DialogProps = {
  title: string;
  description?: string;
  /** Called on Escape or a click outside. Render the dialog only while it is open. */
  onClose: () => void;
  children: ReactNode;
};

export function Dialog({ title, description, onClose, children }: DialogProps) {
  return (
    <DialogPrimitive.Root open onOpenChange={(open) => !open && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className={dialogOverlayClass} />
        <DialogPrimitive.Content
          className={dialogPanelClass}
          {...(!description && { 'aria-describedby': undefined })}
        >
          <DialogPrimitive.Title className="text-lg font-semibold">{title}</DialogPrimitive.Title>
          {description && (
            <DialogPrimitive.Description className="text-muted-foreground mt-1 text-sm">
              {description}
            </DialogPrimitive.Description>
          )}
          <div className="mt-4">{children}</div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
