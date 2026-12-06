const PALETTE = ['bg-primary', 'bg-accent', 'bg-secondary', 'bg-success', 'bg-viewer', 'bg-warning'];

const SIZE_MAP = {
  xs: 'w-7 h-7 text-label-sm border-[2px]',
  sm: 'w-7 h-7 text-label-sm border-[3px]',
  md: 'w-9 h-9 text-label-sm border-[3px]',
  lg: 'w-10 h-10 text-label-lg border-[3px]',
  xl: 'w-12 h-12 text-title-md border-[3px]',
};

function pickColor(seed = '') {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return PALETTE[hash % PALETTE.length];
}

export default function Avatar({
  name = 'U',
  userId,
  color,
  size = 'md',
  online = false,
  tooltip,
  className = '',
}) {
  const initial = (name || 'U').trim().charAt(0).toUpperCase() || 'U';
  const bgClass = color || pickColor(String(userId || name));
  const sizeClass = SIZE_MAP[size] || SIZE_MAP.md;

  return (
    <div className={`relative inline-flex group shrink-0 ${className}`}>
      <span
        className={`inline-flex items-center justify-center rounded-full border-border font-label uppercase text-border ${bgClass} ${sizeClass}`}
        aria-label={tooltip || name}
      >
        {initial}
      </span>
      {online && (
        <span
          className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-success border-[2px] border-border"
          aria-label={`${name} online`}
        />
      )}
      {tooltip && (
        <span className="pointer-events-none hidden group-hover:block absolute top-11 left-1/2 -translate-x-1/2 z-30 bg-light-surface text-light-on-surface border-[2px] border-border px-2 py-0.5 rounded font-label text-label-sm whitespace-nowrap shadow-[2px_2px_0_#000]">
          {tooltip}
        </span>
      )}
    </div>
  );
}
