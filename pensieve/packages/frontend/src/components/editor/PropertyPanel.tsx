import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Sparkles,
  MessageSquare,
  RotateCcw,
  ChevronDown,
  Code,
  Database,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import FABInsertTag from '@/components/fab-library/FABInsertTag';
import type { PageModule, FABContentTag } from '@/types';

interface ModuleEditorProps {
  module: PageModule;
  fabTags: FABContentTag[];
  onRemoveFabTag: (id: string) => void;
  onGenerate: (moduleId: string, prompt: string) => void;
  onOpenCoach: () => void;
  onOpenFab: () => void;
  isGenerating: boolean;
}

export default function ModuleEditor({
  module,
  fabTags,
  onRemoveFabTag,
  onGenerate,
  onOpenCoach,
  onOpenFab,
  isGenerating,
}: ModuleEditorProps) {
  const [prompt, setPrompt] = useState(module.prompt ?? '');
  const [showCode, setShowCode] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setPrompt(module.prompt ?? '');
    setShowCode(false);
  }, [module.id, module.prompt]);

  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = `${Math.max(ta.scrollHeight, 120)}px`;
  }, [prompt]);

  const handleGenerate = useCallback(() => {
    if (!prompt.trim()) return;
    onGenerate(module.id, prompt);
  }, [module.id, prompt, onGenerate]);

  const handleReset = useCallback(() => {
    setPrompt('');
  }, []);

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      {/* Module header */}
      <div className="border-b border-border px-4 py-3 dark:border-border-dark">
        <h3 className="text-sm font-semibold text-text-primary dark:text-text-primary-dark">
          {module.name}
        </h3>
        <p className="mt-0.5 text-[11px] text-text-tertiary dark:text-text-tertiary-dark">
          {module.type}
        </p>
      </div>

      {/* Prompt area */}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-text-secondary dark:text-text-secondary-dark">
            模块描述
          </label>
          <textarea
            ref={textareaRef}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="描述这个模块的内容、布局、风格、功能需求..."
            className="w-full resize-none rounded-xl border border-border bg-transparent px-3 py-2.5 text-sm leading-relaxed text-text-primary placeholder:text-text-tertiary focus:border-brand focus:outline-none dark:border-border-dark dark:text-text-primary-dark dark:placeholder:text-text-tertiary-dark"
            style={{ minHeight: '120px' }}
          />
        </div>

        {/* FAB tags */}
        {fabTags.length > 0 && (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-tertiary dark:text-text-tertiary-dark">
              已关联 FAB 内容
            </label>
            <div className="flex flex-wrap gap-1.5">
              {fabTags.map((tag) => (
                <FABInsertTag key={tag.id} tag={tag} onRemove={onRemoveFabTag} />
              ))}
            </div>
          </div>
        )}

        {/* Insert FAB button */}
        <button
          onClick={onOpenFab}
          className="flex items-center gap-1.5 self-start rounded-lg border border-dashed border-border px-3 py-1.5 text-xs text-text-tertiary transition-all duration-200 hover:border-brand hover:text-brand active:scale-[0.98] dark:border-border-dark dark:text-text-tertiary-dark"
        >
          <Database className="h-3 w-3" />
          插入 FAB 内容
        </button>

        {/* Action buttons */}
        <div className="flex flex-col gap-2 pt-1">
          <button
            onClick={handleGenerate}
            disabled={isGenerating || !prompt.trim()}
            className={cn(
              'brand-gradient-bg flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 active:scale-[0.98]',
              'hover:shadow-md',
              (isGenerating || !prompt.trim()) && 'cursor-not-allowed opacity-60'
            )}
          >
            <Sparkles className="h-4 w-4" />
            {isGenerating ? '生成中...' : '生成模块'}
          </button>

          <div className="flex gap-2">
            <button
              onClick={onOpenCoach}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-brand py-2 text-xs font-medium text-brand transition-all duration-200 hover:bg-brand/5 active:scale-[0.98]"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              AI 教练优化
            </button>
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-xs text-text-tertiary transition-all duration-200 hover:border-text-secondary hover:text-text-secondary active:scale-[0.98] dark:border-border-dark dark:text-text-tertiary-dark"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Generated code toggle (secondary, for developers) */}
        {module.code && (
          <div className="mt-2 border-t border-border pt-3 dark:border-border-dark">
            <button
              onClick={() => setShowCode(!showCode)}
              className="flex w-full items-center gap-1.5 text-xs font-medium text-text-tertiary transition-colors hover:text-text-secondary dark:text-text-tertiary-dark"
            >
              <Code className="h-3 w-3" />
              查看代码
              <ChevronDown
                className={cn(
                  'ml-auto h-3 w-3 transition-transform duration-200',
                  !showCode && '-rotate-90'
                )}
              />
            </button>
            {showCode && (
              <pre className="mt-2 max-h-[240px] overflow-auto rounded-lg bg-surface-page p-3 dark:bg-surface-page-dark">
                <code className="font-mono text-[11px] leading-relaxed text-text-primary dark:text-text-primary-dark">
                  {module.code}
                </code>
              </pre>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
