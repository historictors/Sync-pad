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
  currentUserId,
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
      {users.map((u) => {
        const uid = u.userId || u._id;
        const isCurrent = Boolean(currentUserId && uid && uid.toString() === currentUserId.toString());
        const tooltipText = showTooltip
          ? isCurrent
            ? `${u.name} (You)`
            : `${u.name} (Online)`
          : undefined;

        return (
          <Avatar
            key={uid || u.name}
            userId={uid}
            name={u.name}
            color={u.color}
            size={avatarSize}
            online={showOnlineDot}
            tooltip={tooltipText}
          />
        );
      })}
    </div>
  );
}
