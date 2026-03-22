import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect, lazy, Suspense } from 'react';
import { useThemeStore } from '@/store/themeStore';

const SliderAuth = lazy(() => import('@/pages/SliderAuth'));
const Home = lazy(() => import('@/pages/Home'));
const FABLibrary = lazy(() => import('@/pages/FABLibrary'));
const ProjectEditor = lazy(() => import('@/pages/ProjectEditor'));

function LoadingFallback() {
  return (
    <div className="flex h-screen w-screen items-center justify-center bg-surface-page dark:bg-surface-page-dark">
      <div className="flex flex-col items-center gap-4">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand border-t-transparent" />
        <span className="font-display text-lg text-text-primary dark:text-text-primary-dark">
          Loading...
        </span>
      </div>
    </div>
  );
}

export default function App() {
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
    <BrowserRouter>
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route path="/" element={<SliderAuth />} />
          <Route path="/home" element={<Home />} />
          <Route path="/fab-library" element={<FABLibrary />} />
          <Route path="/project/:id" element={<ProjectEditor />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
