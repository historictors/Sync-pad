const ROLE_STYLES = {
  owner: 'bg-warning text-on-warning',
  editor: 'bg-secondary text-on-secondary',
  viewer: 'bg-viewer text-on-viewer',
};

export default function RoleBadge({ role = 'viewer', className = '' }) {
  const normalized = role.toLowerCase();
  const colorCls = ROLE_STYLES[normalized] || ROLE_STYLES.viewer;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded border-[3px] border-border font-label text-label-sm uppercase shrink-0 ${colorCls} ${className}`}
    >
      {normalized}
    </span>
  );
}
