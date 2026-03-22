import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Pencil,
  Copy,
  Trash2,
  Database,
  ShoppingBag,
  Rocket,
  Globe,
  FolderOpen,
  X,
  ChevronRight,
} from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import { useProjectStore } from '@/store/projectStore';
import { cn } from '@/utils/cn';
import type { Platform, Project } from '@/types';

const platformConfig: Record<
  Platform,
  { label: string; icon: typeof ShoppingBag; color: string; description: string }
> = {
  shopify: {
    label: 'Shopify',
    icon: ShoppingBag,
    color: 'text-accent-green bg-accent-green/10',
    description: 'Shopify 2.0 独立站，符合 Section 规范',
  },
  kickstarter: {
    label: 'KS 众筹',
    icon: Rocket,
    color: 'text-accent-orange bg-accent-orange/10',
    description: 'Kickstarter 众筹页面，重点日本市场',
  },
  general: {
    label: '通用独立站',
    icon: Globe,
    color: 'text-brand bg-brand/10',
    description: '通用 Web 独立站，自由定制',
  },
};

function CreateProjectDialog({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (name: string, platform: Platform) => void;
}) {
  const [name, setName] = useState('');
  const [platform, setPlatform] = useState<Platform>('shopify');

  const handleCreate = useCallback(() => {
    if (!name.trim()) return;
    onCreate(name.trim(), platform);
    setName('');
    setPlatform('shopify');
    onClose();
  }, [name, platform, onCreate, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="animate-scale-in relative w-full max-w-lg rounded-2xl border border-border bg-surface-card p-6 shadow-2xl dark:border-border-dark dark:bg-surface-card-dark">
        <div className="mb-6 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-text-primary dark:text-text-primary-dark">
            创建新项目
          </h3>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-text-tertiary transition-all duration-200 hover:bg-surface-page hover:text-text-primary active:scale-[0.98] dark:text-text-tertiary-dark dark:hover:bg-surface-page-dark"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-4 flex flex-col gap-1.5">
          <label className="text-sm font-medium text-text-primary dark:text-text-primary-dark">
            项目名称
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="输入项目名称..."
            className="h-10 w-full rounded-lg border border-border bg-transparent px-3 text-sm text-text-primary placeholder:text-text-tertiary focus:border-brand focus:outline-none dark:border-border-dark dark:text-text-primary-dark dark:placeholder:text-text-tertiary-dark"
            autoFocus
          />
        </div>

        <div className="mb-6 flex flex-col gap-1.5">
          <label className="text-sm font-medium text-text-primary dark:text-text-primary-dark">
            选择平台
          </label>
          <div className="grid grid-cols-3 gap-3">
            {(Object.entries(platformConfig) as [Platform, typeof platformConfig.shopify][]).map(
              ([key, cfg]) => (
                <button
                  key={key}
                  onClick={() => setPlatform(key)}
                  className={cn(
                    'flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all duration-200 active:scale-[0.98]',
                    platform === key
                      ? 'border-brand bg-brand/5 dark:bg-brand/10'
                      : 'border-border hover:border-brand/30 dark:border-border-dark'
                  )}
                >
                  <div
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-xl',
                      cfg.color
                    )}
                  >
                    <cfg.icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-semibold text-text-primary dark:text-text-primary-dark">
                    {cfg.label}
                  </span>
                  <span className="text-center text-[10px] leading-tight text-text-tertiary dark:text-text-tertiary-dark">
                    {cfg.description}
                  </span>
                </button>
              )
            )}
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 rounded-xl border border-border py-2.5 text-sm font-medium text-text-secondary transition-all duration-200 hover:border-brand hover:text-brand active:scale-[0.98] dark:border-border-dark dark:text-text-secondary-dark"
          >
            取消
          </button>
          <button
            onClick={handleCreate}
            disabled={!name.trim()}
            className={cn(
              'brand-gradient-bg flex-1 rounded-xl py-2.5 text-sm font-semibold text-white transition-all duration-200 active:scale-[0.98]',
              !name.trim() && 'cursor-not-allowed opacity-50'
            )}
          >
            创建项目
          </button>
        </div>
      </div>
    </div>
  );
}

function DeleteConfirmDialog({
  open,
  projectName,
  onClose,
  onConfirm,
}: {
  open: boolean;
  projectName: string;
  onClose: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="animate-scale-in relative w-full max-w-sm rounded-2xl border border-border bg-surface-card p-6 shadow-2xl dark:border-border-dark dark:bg-surface-card-dark">
        <h3 className="text-lg font-semibold text-text-primary dark:text-text-primary-dark">
          确认删除
        </h3>
        <p className="mt-2 text-sm text-text-secondary dark:text-text-secondary-dark">
          确定要删除项目「{projectName}」吗？此操作不可恢复。
        </p>
        <div className="mt-6 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 rounded-xl border border-border py-2.5 text-sm font-medium text-text-secondary transition-all duration-200 hover:border-brand hover:text-brand active:scale-[0.98] dark:border-border-dark dark:text-text-secondary-dark"
          >
            取消
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 rounded-xl bg-accent-red py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-accent-red/90 active:scale-[0.98]"
          >
            确认删除
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const projects = useProjectStore((s) => s.projects);
  const createProject = useProjectStore((s) => s.createProject);

  const [showCreate, setShowCreate] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  const handleCreate = useCallback(
    (name: string, platform: Platform) => {
      const newProject = createProject(name, platform);
      if (newProject) {
        navigate(`/project/${newProject.id}`);
      }
    },
    [createProject, navigate]
  );

  const handleDuplicate = useCallback(
    (project: Project) => {
      const dup = useProjectStore.getState().duplicateProject(project.id);
      if (dup) {
        navigate(`/project/${dup.id}`);
      }
    },
    [navigate]
  );

  const handleDelete = useCallback(() => {
    if (!deleteTarget) return;
    useProjectStore.getState().deleteProject(deleteTarget.id);
    setDeleteTarget(null);
  }, [deleteTarget]);

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('zh-CN', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <AppLayout>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">
          我的项目
        </h1>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/fab-library')}
            className="flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-text-secondary transition-all duration-200 hover:border-brand hover:text-brand active:scale-[0.98] dark:border-border-dark dark:text-text-secondary-dark"
          >
            <Database className="h-4 w-4" />
            FAB 信息库
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setShowCreate(true)}
            className="brand-gradient-bg flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:shadow-md active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            创建新项目
          </button>
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="mt-24 flex flex-col items-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-brand/10">
            <FolderOpen className="h-10 w-10 text-brand" />
          </div>
          <h2 className="text-lg font-semibold text-text-primary dark:text-text-primary-dark">
            创建你的第一个项目
          </h2>
          <p className="max-w-sm text-center text-sm text-text-tertiary dark:text-text-tertiary-dark">
            选择目标平台，开始使用 AI 生成专业级页面模块
          </p>
          <button
            onClick={() => setShowCreate(true)}
            className="brand-gradient-bg mt-2 flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:shadow-md active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            创建新项目
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-3 gap-6">
          {projects.map((project: Project) => {
            const cfg = platformConfig[project.platform];
            return (
              <div
                key={project.id}
                className="group rounded-2xl border border-border bg-surface-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-border-dark dark:bg-surface-card-dark"
              >
                <div className="mb-3 flex items-start justify-between">
                  <h3 className="text-base font-semibold text-text-primary dark:text-text-primary-dark">
                    {project.name}
                  </h3>
                  <span
                    className={cn(
                      'flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium',
                      cfg.color
                    )}
                  >
                    <cfg.icon className="h-3 w-3" />
                    {cfg.label}
                  </span>
                </div>

                <div className="mb-4 flex items-center gap-4 text-xs text-text-tertiary dark:text-text-tertiary-dark">
                  <span>{project.pages.length} 个页面</span>
                  <span>更新于 {formatDate(project.updatedAt)}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => navigate(`/project/${project.id}`)}
                    className="brand-gradient-bg flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold text-white transition-all duration-200 active:scale-[0.98]"
                  >
                    <Pencil className="h-3 w-3" />
                    编辑
                  </button>
                  <button
                    onClick={() => handleDuplicate(project)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-text-tertiary transition-all duration-200 hover:border-brand hover:text-brand active:scale-[0.98] dark:border-border-dark dark:text-text-tertiary-dark"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(project)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-text-tertiary transition-all duration-200 hover:border-accent-red hover:text-accent-red active:scale-[0.98] dark:border-border-dark dark:text-text-tertiary-dark"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <CreateProjectDialog
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onCreate={handleCreate}
      />
      <DeleteConfirmDialog
        open={!!deleteTarget}
        projectName={deleteTarget?.name ?? ''}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </AppLayout>
  );
}
