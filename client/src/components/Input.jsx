import { AlertCircle } from 'lucide-react';

export default function Input({
  label,
  id,
  error,
  icon: Icon,
  rightElement,
  className = '',
  wrapperClassName = '',
  ...props
}) {
  return (
    <div className={`flex flex-col gap-2 ${wrapperClassName}`}>
      {label && (
        <label htmlFor={id} className="font-label text-label-lg uppercase text-light-on-surface">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {Icon && (
          <Icon
            size={20}
            className="absolute left-3.5 text-light-on-surface pointer-events-none"
            aria-hidden="true"
          />
        )}
        <input
          id={id}
          aria-invalid={error ? 'true' : undefined}
          className={`w-full bg-light-surface text-light-on-surface font-body text-body-md py-3 rounded border-[3px] border-border shadow-[4px_4px_0_#000] placeholder:text-on-muted focus:outline-none focus:bg-light-surface-alt ${
            Icon ? 'pl-11' : 'pl-4'
          } ${rightElement ? 'pr-20' : 'pr-4'} ${className}`}
          {...props}
        />
        {rightElement && <div className="absolute right-2.5 flex items-center">{rightElement}</div>}
      </div>
      {error && (
        <span
          role="alert"
          className="inline-flex items-center gap-2 bg-danger text-on-danger font-label text-label-sm px-3 py-2 rounded border-[3px] border-border"
        >
          <AlertCircle size={16} className="shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </span>
      )}
    </div>
  );
}
