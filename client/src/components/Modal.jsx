import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  icon: Icon,
  iconBg = 'bg-primary',
  maxWidth = 'max-w-md',
  children,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 sm:p-6 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose?.();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className={`w-full ${maxWidth} bg-light-surface text-light-on-surface rounded border-[3px] border-border shadow-[6px_6px_0_#000] p-6 sm:p-7 flex flex-col gap-5 my-auto`}
      >
        <header className="flex items-center justify-between gap-4 border-b-[3px] border-border pb-4">
          <div className="flex items-center gap-3 min-w-0">
            {Icon && (
              <span
                className={`inline-flex items-center justify-center w-10 h-10 ${iconBg} text-border rounded border-[3px] border-border shrink-0`}
              >
                <Icon size={20} aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0">
              <h2 id="modal-title" className="font-headline text-headline-md uppercase truncate">
                {title}
              </h2>
              {subtitle && (
                <p className="font-body text-body-md text-light-on-surface-alt truncate">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex items-center justify-center w-9 h-9 bg-light-surface text-light-on-surface rounded border-[3px] border-border hover:bg-muted cursor-pointer shrink-0"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        {children}
      </section>
    </div>
  );
}
