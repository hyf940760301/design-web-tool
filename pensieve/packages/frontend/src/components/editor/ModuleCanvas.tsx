import { useRef, useEffect, useMemo } from 'react';
import { cn } from '@/utils/cn';
import type { PageModule, DeviceMode, ViewMode } from '@/types';

const deviceWidths: Record<DeviceMode, string> = {
  desktop: '100%',
  tablet: '768px',
  mobile: '375px',
};

interface ModuleCanvasProps {
  modules: PageModule[];
  selectedModuleId: string | null;
  deviceMode: DeviceMode;
  viewMode: ViewMode;
  onSelectModule: (id: string) => void;
}

function ModulePreview({
  module,
  isSelected,
  isEditable,
  onSelect,
}: {
  module: PageModule;
  isSelected: boolean;
  isEditable: boolean;
  onSelect: () => void;
}) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (!iframeRef.current || !module.code) return;
    const doc = iframeRef.current.contentDocument;
    if (!doc) return;

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: Inter, system-ui, sans-serif; overflow: hidden; }
  </style>
</head>
<body>${module.code}</body>
</html>`;
    doc.open();
    doc.write(html);
    doc.close();

    const resizeObserver = new ResizeObserver(() => {
      if (iframeRef.current && doc.body) {
        iframeRef.current.style.height = `${doc.body.scrollHeight}px`;
      }
    });
    if (doc.body) resizeObserver.observe(doc.body);
    return () => resizeObserver.disconnect();
  }, [module.code]);

  if (!module.visible) return null;

  return (
    <div
      onClick={isEditable ? onSelect : undefined}
      className={cn(
        'group relative rounded-lg border transition-all duration-200',
        isEditable && 'cursor-pointer',
        isSelected
          ? 'border-brand ring-2 ring-brand/20'
          : 'border-border dark:border-border-dark',
        isEditable && !isSelected && 'hover:border-brand/50'
      )}
    >
      {/* Module label (edit mode only) */}
      {isEditable && (
        <div
          className={cn(
            'absolute -top-3 left-3 z-10 rounded-md px-2 py-0.5 text-[10px] font-semibold',
            isSelected
              ? 'bg-brand text-white'
              : 'bg-surface-card text-text-tertiary border border-border dark:bg-surface-card-dark dark:text-text-tertiary-dark dark:border-border-dark'
          )}
        >
          {module.name}
        </div>
      )}

      {module.code ? (
        <iframe
          ref={iframeRef}
          title={module.name}
          className="w-full border-0"
          sandbox="allow-scripts"
          style={{ minHeight: '80px', pointerEvents: 'none' }}
        />
      ) : (
        <div className="flex min-h-[100px] items-center justify-center bg-surface-card/50 dark:bg-surface-card-dark/50">
          <div className="flex flex-col items-center gap-1.5">
            <div className="h-8 w-8 rounded-lg bg-brand/10 flex items-center justify-center">
              <svg className="h-4 w-4 text-brand" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <line x1="12" y1="8" x2="12" y2="16" />
                <line x1="8" y1="12" x2="16" y2="12" />
              </svg>
            </div>
            <p className="text-xs text-text-tertiary dark:text-text-tertiary-dark">
              {module.name} — {isEditable ? '选中后在右侧面板生成' : '尚未生成内容'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function FullPagePreview({ modules }: { modules: PageModule[] }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const combinedHtml = useMemo(() => {
    const code = modules
      .filter((m) => m.visible && m.code)
      .map((m) => m.code)
      .join('\n');

    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: Inter, system-ui, sans-serif; }
  </style>
</head>
<body>${code}</body>
</html>`;
  }, [modules]);

  useEffect(() => {
    if (!iframeRef.current) return;
    const doc = iframeRef.current.contentDocument;
    if (!doc) return;
    doc.open();
    doc.write(combinedHtml);
    doc.close();
  }, [combinedHtml]);

  const hasContent = modules.some((m) => m.visible && m.code);

  if (!hasContent) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3">
        <div className="h-16 w-16 rounded-2xl bg-brand/10 p-4">
          <svg className="h-full w-full text-brand" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
            <rect x="3" y="3" width="18" height="18" rx="3" />
            <line x1="12" y1="8" x2="12" y2="16" />
            <line x1="8" y1="12" x2="16" y2="12" />
          </svg>
        </div>
        <p className="text-sm text-text-secondary dark:text-text-secondary-dark">
          暂无可预览内容，请先在编辑模式下生成模块
        </p>
      </div>
    );
  }

  return (
    <iframe
      ref={iframeRef}
      title="Full Page Preview"
      className="w-full border-0 rounded-lg"
      style={{ minHeight: 'calc(100vh - 160px)' }}
    />
  );
}

export function CodeView({ modules }: { modules: PageModule[] }) {
  const combinedCode = useMemo(
    () =>
      modules
        .filter((m) => m.visible && m.code)
        .map((m) => `<!-- ${m.name} -->\n${m.code}`)
        .join('\n\n'),
    [modules]
  );

  return (
    <div className="rounded-xl border border-border bg-surface-card dark:border-border-dark dark:bg-surface-card-dark">
      <div className="flex items-center gap-1.5 border-b border-border px-4 py-2 dark:border-border-dark">
        <div className="h-2.5 w-2.5 rounded-full bg-accent-red" />
        <div className="h-2.5 w-2.5 rounded-full bg-accent-orange" />
        <div className="h-2.5 w-2.5 rounded-full bg-accent-green" />
        <span className="ml-2 text-xs text-text-tertiary dark:text-text-tertiary-dark">
          module-output.html
        </span>
      </div>
      <pre className="max-h-[calc(100vh-220px)] overflow-auto p-4">
        <code className="font-mono text-xs leading-relaxed text-text-primary dark:text-text-primary-dark">
          {combinedCode || '// 暂无生成的代码'}
        </code>
      </pre>
    </div>
  );
}

export default function ModuleCanvas({
  modules,
  selectedModuleId,
  deviceMode,
  viewMode,
  onSelectModule,
}: ModuleCanvasProps) {
  const isEditMode = viewMode === 'edit';

  return (
    <div className="flex h-full flex-col items-center overflow-y-auto bg-surface-page p-6 dark:bg-surface-page-dark">
      <div
        className="w-full transition-all duration-300"
        style={{ maxWidth: deviceWidths[deviceMode] }}
      >
        {isEditMode ? (
          modules.length > 0 ? (
            <div className="flex flex-col gap-5">
              {modules.map((module) => (
                <ModulePreview
                  key={module.id}
                  module={module}
                  isSelected={selectedModuleId === module.id}
                  isEditable
                  onSelect={() => onSelectModule(module.id)}
                />
              ))}
            </div>
          ) : (
            <div className="flex min-h-[400px] flex-col items-center justify-center gap-3">
              <div className="h-16 w-16 rounded-2xl bg-brand/10 p-4">
                <svg className="h-full w-full text-brand" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                  <rect x="3" y="3" width="18" height="18" rx="3" />
                  <line x1="12" y1="8" x2="12" y2="16" />
                  <line x1="8" y1="12" x2="16" y2="12" />
                </svg>
              </div>
              <p className="text-sm text-text-secondary dark:text-text-secondary-dark">
                从左侧选择模块类型添加你的第一个模块
              </p>
            </div>
          )
        ) : (
          <FullPagePreview modules={modules} />
        )}
      </div>
    </div>
  );
}
