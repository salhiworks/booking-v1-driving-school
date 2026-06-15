import { classNames } from '../../lib/utils';

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={classNames(
        'inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent',
        className
      )}
      aria-hidden="true"
    />
  );
}
