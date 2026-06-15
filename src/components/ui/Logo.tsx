import { classNames } from '../../lib/utils';

interface LogoProps {
  className?: string;
  variant?: 'light' | 'dark';
  showWordmark?: boolean;
  name?: string;
}

export function Logo({ className, variant = 'dark', showWordmark = true, name = 'DriveWell' }: LogoProps) {
  const textColor = variant === 'light' ? 'text-white' : 'text-ink-900';
  return (
    <div className={classNames('flex items-center gap-2.5', className)}>
      <div className="relative h-9 w-9 overflow-hidden rounded-xl bg-gradient-to-br from-navy-700 via-navy-900 to-ink-900 shadow-ring">
        <div className="absolute inset-0 opacity-50 bg-mesh-dark" />
        <svg
          viewBox="0 0 32 32"
          className="absolute inset-0 m-auto h-5 w-5 text-sun-300"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="16" cy="16" r="9" />
          <path d="M16 7v3M16 22v3M7 16h3M22 16h3" />
          <circle cx="16" cy="16" r="2.5" fill="currentColor" />
        </svg>
      </div>
      {showWordmark && (
        <div className={classNames('display-font text-lg font-extrabold tracking-tight', textColor)}>
          {name}
        </div>
      )}
    </div>
  );
}
