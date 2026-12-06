const VARIANT_CLASSES = {
  primary: 'bg-primary text-on-primary',
  secondary: 'bg-light-surface text-light-on-surface',
  blue: 'bg-secondary text-on-secondary',
  danger: 'bg-danger text-on-danger',
};

const SIZE_CLASSES = {
  sm: 'px-3 py-1.5 text-label-sm',
  md: 'px-5 py-2.5 text-label-lg',
  lg: 'px-6 py-3.5 text-label-lg',
  icon: 'w-9 h-9 p-0',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled = false,
  className = '',
  ...props
}) {
  const variantCls = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const sizeCls = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  const interactiveCls = disabled
    ? 'opacity-50 cursor-not-allowed shadow-none translate-x-0 translate-y-0'
    : 'cursor-pointer shadow-[4px_4px_0_#000] transition-transform duration-100 ease-out hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#000] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none';

  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded border-[3px] border-border font-label uppercase ${variantCls} ${sizeCls} ${interactiveCls} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
