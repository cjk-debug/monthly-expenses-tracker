import { getInitials } from '../utils/finance';

interface AvatarBadgeProps {
  fullName: string;
  avatarDataUrl?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function AvatarBadge({
  fullName,
  avatarDataUrl,
  size = 'md',
  className = '',
}: AvatarBadgeProps) {
  const sizeClass =
    size === 'sm'
      ? 'w-9 h-9 text-xs'
      : size === 'lg'
        ? 'w-20 h-20 text-2xl'
        : 'w-11 h-11 text-sm';

  return (
    <div
      className={`relative rounded-full p-[2px] gold-gradient-bg shrink-0 shadow-[0_0_20px_-6px_rgba(var(--accent-rgb),0.6)] ${sizeClass} ${className}`}
    >
      <div className="w-full h-full rounded-full overflow-hidden bg-[var(--bg-base)] flex items-center justify-center">
        {avatarDataUrl ? (
          <img
            src={avatarDataUrl}
            alt={fullName}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full gold-gradient-bg flex items-center justify-center font-serif font-bold tracking-wide text-[var(--accent-on)]">
            {getInitials(fullName)}
          </div>
        )}
      </div>
    </div>
  );
}
