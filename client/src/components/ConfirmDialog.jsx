import { FileText, Trash2 } from 'lucide-react';
import Button from './Button';
import Modal from './Modal';

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'DELETE DOCUMENT',
  message = 'Delete this document? This removes it for everyone and cannot be undone.',
  itemName,
  confirmLabel = 'DELETE',
  icon = Trash2,
  iconBg = 'bg-danger',
  confirmVariant = 'danger',
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      icon={icon}
      iconBg={iconBg}
      maxWidth="max-w-md"
    >
      <div className="flex flex-col gap-3">
        <p className="font-body text-body-lg text-light-on-surface">{message}</p>
        {itemName && (
          <div className="bg-light-surface-alt border-[3px] border-border rounded px-3.5 py-2.5 flex items-center gap-2">
            <FileText size={18} className="shrink-0" aria-hidden="true" />
            <span className="font-label text-label-lg uppercase truncate">{itemName}</span>
          </div>
        )}
      </div>

      <footer className="flex items-center justify-end gap-3 pt-2">
        <Button variant="secondary" onClick={onClose}>
          CANCEL
        </Button>
        <Button variant={confirmVariant} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </footer>
    </Modal>
  );
}
