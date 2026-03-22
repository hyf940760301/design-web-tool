import { useCallback } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Eye, EyeOff, Trash2 } from 'lucide-react';
import { cn } from '@/utils/cn';
import type { PageModule } from '@/types';

interface SortableModuleItemProps {
  module: PageModule;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onToggleVisibility: (id: string) => void;
  onDelete: (id: string) => void;
}

function SortableModuleItem({
  module,
  isSelected,
  onSelect,
  onToggleVisibility,
  onDelete,
}: SortableModuleItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: module.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'group flex items-center gap-1.5 rounded-lg border px-2 py-1.5 transition-all duration-200',
        isDragging && 'z-10 opacity-70 shadow-lg',
        isSelected
          ? 'border-brand/40 bg-brand/5 dark:bg-brand/10'
          : 'border-transparent hover:border-border hover:bg-surface-card dark:hover:border-border-dark dark:hover:bg-surface-card-dark'
      )}
    >
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab touch-none text-text-tertiary hover:text-text-secondary active:cursor-grabbing dark:text-text-tertiary-dark"
      >
        <GripVertical className="h-3.5 w-3.5" />
      </button>

      <button
        onClick={() => onSelect(module.id)}
        className="min-w-0 flex-1 truncate text-left text-xs font-medium text-text-primary dark:text-text-primary-dark"
      >
        {module.name}
      </button>

      <div className="flex items-center gap-0.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
        <button
          onClick={() => onToggleVisibility(module.id)}
          className="flex h-5 w-5 items-center justify-center rounded text-text-tertiary transition-colors hover:text-text-primary dark:text-text-tertiary-dark dark:hover:text-text-primary-dark"
        >
          {module.visible ? (
            <Eye className="h-3 w-3" />
          ) : (
            <EyeOff className="h-3 w-3" />
          )}
        </button>
        <button
          onClick={() => onDelete(module.id)}
          className="flex h-5 w-5 items-center justify-center rounded text-text-tertiary transition-colors hover:text-accent-red dark:text-text-tertiary-dark"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}

interface ModuleTreeProps {
  modules: PageModule[];
  selectedModuleId: string | null;
  onSelect: (id: string) => void;
  onReorder: (oldIndex: number, newIndex: number) => void;
  onToggleVisibility: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function ModuleTree({
  modules,
  selectedModuleId,
  onSelect,
  onReorder,
  onToggleVisibility,
  onDelete,
}: ModuleTreeProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;
      const oldIndex = modules.findIndex((m) => m.id === active.id);
      const newIndex = modules.findIndex((m) => m.id === over.id);
      if (oldIndex !== -1 && newIndex !== -1) {
        onReorder(oldIndex, newIndex);
      }
    },
    [modules, onReorder]
  );

  if (modules.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 px-4 py-6 text-center">
        <p className="text-xs text-text-tertiary dark:text-text-tertiary-dark">
          暂无模块，使用下方输入框生成
        </p>
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={modules.map((m) => m.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex flex-col gap-0.5">
          {modules.map((module) => (
            <SortableModuleItem
              key={module.id}
              module={module}
              isSelected={selectedModuleId === module.id}
              onSelect={onSelect}
              onToggleVisibility={onToggleVisibility}
              onDelete={onDelete}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
