import { CheckCircle2, RefreshCw } from 'lucide-react';

export default function SaveStatus({ status = 'saved' }) {
  if (status === 'saving') {
    return (
      <span
        role="status"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border-[3px] border-border bg-warning text-on-warning font-label text-label-sm uppercase shrink-0"
      >
        <RefreshCw size={15} className="animate-spin" aria-hidden="true" />
        <span>SAVING...</span>
      </span>
    );
  }

  return (
    <span
      role="status"
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border-[3px] border-border bg-success text-on-success font-label text-label-sm uppercase shrink-0"
    >
      <CheckCircle2 size={16} aria-hidden="true" />
      <span>ALL CHANGES SAVED</span>
    </span>
  );
}
