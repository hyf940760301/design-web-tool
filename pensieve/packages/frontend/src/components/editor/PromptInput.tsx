import { useState, useRef, useEffect, useCallback } from 'react';
import { Sparkles, MessageSquare, Bookmark, RotateCcw } from 'lucide-react';
import { cn } from '@/utils/cn';
import FABInsertTag from '@/components/fab-library/FABInsertTag';
import type { FABContentTag } from '@/types';

const quickTagGroups = [
  {
    label: '排版布局',
    tags: ['单栏', '双栏', '三栏', '网格', '瀑布流', '左图右文', '全屏'],
  },
  {
    label: '平台适配',
    tags: ['Shopify Section', 'KS 众筹', '通用 Web'],
  },
  {
    label: '视觉风格',
    tags: ['科技感', '极简', '高端奢华', '活力运动', '日系清新'],
  },
  {
    label: '功能需求',
    tags: ['视频背景', '倒计时', '对比表格', 'FAQ 手风琴', '轮播'],
  },
];

interface PromptInputProps {
  fabTags: FABContentTag[];
  onRemoveFabTag: (id: string) => void;
  onGenerate: (prompt: string, tags: string[]) => void;
  onOpenCoach: () => void;
  onSaveModule: () => void;
  isGenerating: boolean;
}

export default function PromptInput({
  fabTags,
  onRemoveFabTag,
  onGenerate,
  onOpenCoach,
  onSaveModule,
  isGenerating,
}: PromptInputProps) {
  const [prompt, setPrompt] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = `${Math.max(ta.scrollHeight, 72)}px`;
  }, [prompt]);

  const toggleTag = useCallback((tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }, []);

  const handleGenerate = useCallback(() => {
    if (!prompt.trim() && selectedTags.length === 0) return;
    onGenerate(prompt, selectedTags);
  }, [prompt, selectedTags, onGenerate]);

  const handleReset = useCallback(() => {
    setPrompt('');
    setSelectedTags([]);
  }, []);

  return (
    <div className="flex flex-col gap-3 border-t border-border p-3 dark:border-border-dark">
      {fabTags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {fabTags.map((tag) => (
            <FABInsertTag key={tag.id} tag={tag} onRemove={onRemoveFabTag} />
          ))}
        </div>
      )}

      <textarea
        ref={textareaRef}
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="描述你想要的模块效果..."
        rows={3}
        className="w-full resize-none rounded-xl border border-border bg-transparent px-3 py-2.5 text-sm text-text-primary placeholder:text-text-tertiary focus:border-brand focus:outline-none dark:border-border-dark dark:text-text-primary-dark dark:placeholder:text-text-tertiary-dark"
      />

      <div className="flex flex-col gap-2">
        {quickTagGroups.map((group) => (
          <div key={group.label} className="flex flex-wrap items-center gap-1">
            <span className="mr-1 text-[10px] font-medium text-text-tertiary dark:text-text-tertiary-dark">
              {group.label}
            </span>
            {group.tags.map((tag) => (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                className={cn(
                  'rounded-md px-2 py-0.5 text-[11px] font-medium transition-all duration-200 active:scale-[0.98]',
                  selectedTags.includes(tag)
                    ? 'bg-brand text-white'
                    : 'bg-brand-light/50 text-text-secondary hover:bg-brand-light dark:bg-brand/15 dark:text-text-secondary-dark dark:hover:bg-brand/25'
                )}
              >
                {tag}
              </button>
            ))}
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          className={cn(
            'brand-gradient-bg flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all duration-200 active:scale-[0.98]',
            'hover:shadow-md',
            isGenerating && 'cursor-not-allowed opacity-60'
          )}
        >
          <Sparkles className="h-3.5 w-3.5" />
          {isGenerating ? '生成中...' : '生成模块'}
        </button>
        <button
          onClick={onOpenCoach}
          className="flex items-center gap-1.5 rounded-lg border border-brand px-3 py-2 text-xs font-medium text-brand transition-all duration-200 hover:bg-brand/5 active:scale-[0.98]"
        >
          <MessageSquare className="h-3.5 w-3.5" />
          AI 教练
        </button>
        <button
          onClick={onSaveModule}
          className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium text-text-secondary transition-all duration-200 hover:border-brand hover:text-brand active:scale-[0.98] dark:border-border-dark dark:text-text-secondary-dark"
        >
          <Bookmark className="h-3.5 w-3.5" />
          保存模块
        </button>
        <button
          onClick={handleReset}
          className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs text-text-tertiary transition-all duration-200 hover:text-text-secondary active:scale-[0.98] dark:text-text-tertiary-dark"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          重置
        </button>
      </div>
    </div>
  );
}
