import { WifiOff } from 'lucide-react';

export default function ConnectionStatus({ isConnected = true }) {
  if (isConnected) return null;

  return (
    <span
      role="status"
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded border-[3px] border-border bg-warning text-on-warning font-label text-label-sm uppercase shrink-0"
    >
      <WifiOff size={16} aria-hidden="true" />
      <span>RECONNECTING...</span>
    </span>
  );
}
