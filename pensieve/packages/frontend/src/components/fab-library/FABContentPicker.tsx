import { useState, useMemo } from 'react';
import { Database, ChevronRight, Plus } from 'lucide-react';
import { useFABStore } from '@/store/fabStore';
import { cn } from '@/utils/cn';
import type { FABLibrary, FABContentTag } from '@/types';

type SubLibrary = 'copywriting' | 'selling-point' | 'advantage';

const subLibraryTabs: { key: SubLibrary; label: string }[] = [
  { key: 'copywriting', label: '文案库' },
  { key: 'selling-point', label: '卖点库' },
  { key: 'advantage', label: '优势库' },
];

interface FABContentPickerProps {
  onInsert: (tag: FABContentTag) => void;
}

export default function FABContentPicker({ onInsert }: FABContentPickerProps) {
  const libraries = useFABStore((s) => s.libraries);
  const [expandedLibrary, setExpandedLibrary] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<SubLibrary>('copywriting');

  const currentLibrary = useMemo(
    () => libraries.find((lib: FABLibrary) => lib.id === expandedLibrary),
    [libraries, expandedLibrary]
  );

  const contentItems = useMemo(() => {
    if (!currentLibrary) return [];
    switch (activeTab) {
      case 'copywriting':
        return currentLibrary.brandHouse.kspGroups.map(
          (ksp: FABLibrary['brandHouse']['kspGroups'][0]) => ({
            id: `ksp-${ksp.index}`,
            title: ksp.title,
            content: ksp.description,
            type: 'ksp' as const,
          })
        );
      case 'selling-point':
        return currentLibrary.sellingPoints.map(
          (sp: FABLibrary['sellingPoints'][0]) => ({
            id: `sp-${sp.rank}`,
            title: sp.point,
            content: sp.coreArgument,
            type: 'selling-point' as const,
          })
        );
      case 'advantage':
        return currentLibrary.coreAdvantages.map(
          (ca: FABLibrary['coreAdvantages'][0]) => ({
            id: `adv-${ca.index}`,
            title: ca.advantage,
            content: ca.detail,
            type: 'advantage' as const,
          })
        );
    }
  }, [currentLibrary, activeTab]);

  const handleInsert = (item: {
    id: string;
    title: string;
    content: string;
    type: FABContentTag['type'];
  }) => {
    if (!currentLibrary) return;
    onInsert({
      id: `${currentLibrary.id}-${item.id}`,
      libraryId: currentLibrary.id,
      type: item.type,
      title: item.title,
      content: item.content,
    });
  };

  if (libraries.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
        <Database className="h-8 w-8 text-text-tertiary dark:text-text-tertiary-dark" />
        <p className="text-xs text-text-tertiary dark:text-text-tertiary-dark">
          暂无信息库，请先上传 FAB 文件
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      {libraries.map((lib: FABLibrary) => (
        <div key={lib.id}>
          <button
            onClick={() =>
              setExpandedLibrary(expandedLibrary === lib.id ? null : lib.id)
            }
            className={cn(
              'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-all duration-200',
              'hover:bg-brand/5 active:scale-[0.98]',
              expandedLibrary === lib.id
                ? 'bg-brand/10 text-brand'
                : 'text-text-primary dark:text-text-primary-dark'
            )}
          >
            <ChevronRight
              className={cn(
                'h-3.5 w-3.5 transition-transform duration-200',
                expandedLibrary === lib.id && 'rotate-90'
              )}
            />
            <Database className="h-3.5 w-3.5" />
            <span className="flex-1 truncate">{lib.productName}</span>
          </button>

          {expandedLibrary === lib.id && (
            <div className="animate-fade-in ml-2 mt-1 border-l-2 border-border pl-3 dark:border-border-dark">
              <div className="mb-2 flex gap-1">
                {subLibraryTabs.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={cn(
                      'rounded-md px-2 py-1 text-xs font-medium transition-all duration-200',
                      activeTab === tab.key
                        ? 'bg-brand text-white'
                        : 'text-text-secondary hover:bg-brand/10 dark:text-text-secondary-dark'
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex max-h-[240px] flex-col gap-1 overflow-y-auto">
                {contentItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleInsert(item)}
                    className="group flex items-start gap-2 rounded-md px-2 py-1.5 text-left transition-all duration-200 hover:bg-brand/5 active:scale-[0.98]"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-text-primary dark:text-text-primary-dark">
                        {item.title}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-text-tertiary dark:text-text-tertiary-dark">
                        {item.content}
                      </p>
                    </div>
                    <Plus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
