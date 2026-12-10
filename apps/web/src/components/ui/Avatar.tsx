/** Two initials from a full name: "Akinkuotu Bright Toluwase" → "AB". */
export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

interface AvatarProps {
  name: string;
  photoUrl?: string;
  className?: string;
}

/** Team photo, or brand-gradient initials when there is no photo yet. */
export function Avatar({ name, photoUrl, className = '' }: AvatarProps) {
  if (photoUrl) {
    return (
      <img
        src={photoUrl}
        alt={`Portrait of ${name}`}
        loading="lazy"
        decoding="async"
        className={`object-cover object-top ${className}`}
      />
    );
  }
  return (
    <div
      role="img"
      aria-label={`${name} (photo coming soon)`}
      className={`flex items-center justify-center bg-gradient-to-br from-brand-indigo-600 via-brand-indigo-400 to-brand-amber-500 ${className}`}
    >
      <span aria-hidden="true" className="font-display text-4xl font-bold text-white drop-shadow">
        {initials(name)}
      </span>
    </div>
  );
}
