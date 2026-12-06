import { FileText } from 'lucide-react';
import Button from './Button';

export default function EmptyState({
  title = 'NO DOCUMENTS YET',
  description = 'Create your first SYNCPAD document to collaborate live with your team.',
  actionLabel,
  onAction,
  icon: Icon = FileText,
  iconBg = 'bg-accent',
}) {
  return (
    <section className="bg-light-surface rounded border-[3px] border-border shadow-[6px_6px_0_#000] p-10 text-center flex flex-col items-center gap-4 max-w-xl mx-auto w-full">
      <div
        className={`w-16 h-16 ${iconBg} text-border rounded border-[3px] border-border shadow-[4px_4px_0_#000] flex items-center justify-center mx-auto`}
      >
        <Icon size={32} aria-hidden="true" />
      </div>
      <h2 className="font-headline text-headline-md uppercase">{title}</h2>
      <p className="font-body text-body-md text-light-on-surface-alt max-w-sm">{description}</p>
      {actionLabel && onAction && (
        <Button variant="primary" onClick={onAction} className="mt-1">
          {actionLabel}
        </Button>
      )}
    </section>
  );
}
