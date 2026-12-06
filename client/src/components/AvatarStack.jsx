import Avatar from './Avatar';

const STACK_GAP = {
  sm: '-space-x-2',
  md: '-space-x-2.5',
  lg: '-space-x-3',
};

const AVATAR_SIZE = {
  sm: 'sm',
  md: 'md',
  lg: 'xl',
};

export default function AvatarStack({
  users = [],
  size = 'md',
  showOnlineDot = false,
  showTooltip = true,
}) {
  const gapCls = STACK_GAP[size] || STACK_GAP.md;
  const avatarSize = AVATAR_SIZE[size] || 'md';

  return (
    <div
      className={`flex items-center ${gapCls} shrink-0`}
      aria-label={`${users.length} online collaborators`}
    >
      {users.map((u) => (
        <Avatar
          key={u.userId || u._id || u.name}
          name={u.name}
          color={u.color}
          size={avatarSize}
          online={showOnlineDot}
          tooltip={showTooltip ? `${u.name} (Online)` : undefined}
        />
      ))}
    </div>
  );
}
