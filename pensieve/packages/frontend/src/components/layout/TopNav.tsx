import { Link, useLocation } from 'react-router-dom';
import { SunIcon, MoonIcon } from '@heroicons/react/24/solid';
import { useThemeStore } from '@/store/themeStore';
import { cn } from '@/utils/cn';

const NAV_LINKS = [
  { label: '首页', path: '/home' },
  { label: 'FAB 信息库', path: '/fab-library' },
];

export function TopNav() {
  const { mode, toggleTheme } = useThemeStore();
  const location = useLocation();

  return (
    <header
      className={cn(
        'sticky top-0 z-50 flex h-14 items-center justify-between border-b px-6',
        'border-border bg-surface-card/80 backdrop-blur-md',
        'dark:border-border-dark dark:bg-surface-card-dark/80',
      )}
    >
      <div className="flex items-center gap-8">
        <Link to="/home" className="flex items-center gap-2">
          <span className="brand-gradient-text font-display text-xl font-bold">
            Pensieve
          </span>
        </Link>

        <nav className="hidden items-center gap-1 sm:flex">
          {NAV_LINKS.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-sm transition-colors duration-200',
                  isActive
                    ? 'bg-brand/10 font-medium text-brand'
                    : 'text-text-secondary hover:bg-border hover:text-text-primary dark:text-text-secondary-dark dark:hover:bg-border-dark dark:hover:text-text-primary-dark',
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={toggleTheme}
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-lg',
            'text-text-secondary transition-all duration-200',
            'hover:bg-border hover:text-text-primary',
            'dark:text-text-secondary-dark dark:hover:bg-border-dark dark:hover:text-text-primary-dark',
            'active:scale-[0.98]',
          )}
          aria-label={mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
        >
          {mode === 'light' ? (
            <MoonIcon className="h-5 w-5" />
          ) : (
            <SunIcon className="h-5 w-5" />
          )}
        </button>
      </div>
    </header>
  );
}
