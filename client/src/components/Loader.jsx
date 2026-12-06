import { Hourglass } from 'lucide-react';

export default function Loader({ message = 'Loading...', subtitle = 'Syncing live document state.' }) {
  return (
    <div className="flex items-center justify-center p-8">
      <div className="bg-light-background border-[3px] border-border rounded shadow-[4px_4px_0_#000] p-5 flex items-center gap-4 max-w-sm w-full">
        <div className="w-10 h-10 bg-primary border-[3px] border-border rounded flex items-center justify-center shrink-0">
          <Hourglass size={22} className="animate-pulse" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-1">
          <span className="font-title text-title-md uppercase">{message}</span>
          {subtitle && (
            <span className="font-body text-body-md text-light-on-surface-alt">{subtitle}</span>
          )}
        </div>
      </div>
    </div>
  );
}
