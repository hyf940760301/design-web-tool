import { useEffect } from 'react';
import { useThemeStore } from '@/store/themeStore';
import { TopNav } from './TopNav';
import { ToastProvider } from '@/components/ui/toast';
import { cn } from '@/utils/cn';

interface AppLayoutProps {
  children: React.ReactNode;
  hideNav?: boolean;
}

export function AppLayout({ children, hideNav = false }: AppLayoutProps) {
  const mode = useThemeStore((s) => s.mode);

  useEffect(() => {
    const root = document.documentElement;
    if (mode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [mode]);

  return (
    <ToastProvider>
      <div
        className={cn(
          'flex min-h-screen flex-col',
          'bg-surface-page dark:bg-surface-page-dark',
        )}
      >
        {!hideNav && <TopNav />}
        <main className="flex-1 p-6">{children}</main>
      </div>
    </ToastProvider>
  );
}

export default AppLayout;
