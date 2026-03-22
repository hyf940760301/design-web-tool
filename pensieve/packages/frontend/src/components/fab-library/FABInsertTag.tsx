import { X } from 'lucide-react';
import { cn } from '@/utils/cn';
import type { FABContentTag } from '@/types';

const typeLabels: Record<FABContentTag['type'], string> = {
  copywriting: '文案',
  'selling-point': '卖点',
  advantage: '优势',
  ksp: 'KSP',
};

const typeColors: Record<FABContentTag['type'], string> = {
  copywriting: 'bg-accent-orange/15 text-accent-orange border-accent-orange/30',
  'selling-point': 'bg-brand/15 text-brand border-brand/30',
  advantage: 'bg-accent-green/15 text-accent-green border-accent-green/30',
  ksp: 'bg-brand-light text-brand border-brand/30 dark:bg-brand/20',
};

interface FABInsertTagProps {
  tag: FABContentTag;
  onRemove: (id: string) => void;
}

export default function FABInsertTag({ tag, onRemove }: FABInsertTagProps) {
  return (
    <div
      className={cn(
        'group inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs transition-all duration-200',
        typeColors[tag.type]
      )}
    >
      <span className="rounded bg-white/30 px-1 py-0.5 text-[10px] font-semibold uppercase dark:bg-white/10">
        {typeLabels[tag.type]}
      </span>
      <span className="max-w-[160px] truncate font-medium">{tag.title}</span>
      <button
        onClick={() => onRemove(tag.id)}
        className="ml-0.5 flex h-4 w-4 items-center justify-center rounded-full opacity-60 transition-all duration-200 hover:bg-black/10 hover:opacity-100 active:scale-[0.98] dark:hover:bg-white/10"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}
