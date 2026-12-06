export default function Select({
  label,
  id,
  options = [],
  size = 'md',
  className = '',
  ...props
}) {
  const sizeCls =
    size === 'sm'
      ? 'px-3 py-1.5 text-label-sm'
      : 'px-3.5 py-2.5 text-label-lg shadow-[4px_4px_0_#000]';

  return (
    <div className="flex flex-col gap-2">
      {label && (
        <label htmlFor={id} className="font-label text-label-lg uppercase text-light-on-surface">
          {label}
        </label>
      )}
      <select
        id={id}
        className={`w-full bg-light-surface text-light-on-surface font-label uppercase rounded border-[3px] border-border focus:outline-none cursor-pointer ${sizeCls} ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
