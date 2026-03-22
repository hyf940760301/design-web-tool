import { useState, useCallback, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  Monitor,
  Tablet,
  Smartphone,
  Pencil,
  Eye,
  Code,
  Download,
  X,
  Layers,
  Database,
  ChevronDown,
  Loader2,
} from 'lucide-react';
import { arrayMove } from '@dnd-kit/sortable';
import { v4 as uuidv4 } from 'uuid';
import ModuleTree from '@/components/editor/ModuleTree';
import ModuleCanvas, { CodeView } from '@/components/editor/ModuleCanvas';
import ModuleEditor from '@/components/editor/PropertyPanel';
import GenerationProgress from '@/components/editor/GenerationProgress';
import AICoachPanel from '@/components/ai-coach/AICoachPanel';
import FABContentPicker from '@/components/fab-library/FABContentPicker';
import { useProjectStore } from '@/store/projectStore';
import { useWebSocket } from '@/hooks/useWebSocket';
import { cn } from '@/utils/cn';
import { getModuleTypesForPlatform } from '@/constants';
import type {
  DeviceMode,
  ViewMode,
  FABContentTag,
  Page,
  ModuleTypeOption,
} from '@/types';

const deviceOptions: { mode: DeviceMode; icon: typeof Monitor; label: string }[] = [
  { mode: 'desktop', icon: Monitor, label: 'PC' },
  { mode: 'tablet', icon: Tablet, label: '平板' },
  { mode: 'mobile', icon: Smartphone, label: '手机' },
];

const platformLabels: Record<string, string> = {
  shopify: 'Shopify',
  kickstarter: 'KS 众筹',
  general: '独立站',
};

type LeftTab = 'modules' | 'fab';

export default function ProjectEditor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const currentProject = useProjectStore((s) => s.currentProject);
  const currentPage = useProjectStore((s) => s.currentPage);
  const setCurrentProject = useProjectStore((s) => s.setCurrentProject);
  const setCurrentPage = useProjectStore((s) => s.setCurrentPage);
  const updateProject = useProjectStore((s) => s.updateProject);
  const addPage = useProjectStore((s) => s.addPage);
  const addModule = useProjectStore((s) => s.addModule);
  const updateModule = useProjectStore((s) => s.updateModule);
  const deleteModule = useProjectStore((s) => s.deleteModule);
  const reorderModules = useProjectStore((s) => s.reorderModules);

  const { emit } = useWebSocket();

  const [deviceMode, setDeviceMode] = useState<DeviceMode>('desktop');
  const [viewMode, setViewMode] = useState<ViewMode>('edit');
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showCoach, setShowCoach] = useState(false);
  const [fabTags, setFabTags] = useState<FABContentTag[]>([]);
  const [leftTab, setLeftTab] = useState<LeftTab>('modules');
  const [editingName, setEditingName] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [showAddPage, setShowAddPage] = useState(false);
  const [newPageName, setNewPageName] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [showAddModule, setShowAddModule] = useState(false);
  const [showCodePanel, setShowCodePanel] = useState(false);

  useEffect(() => {
    if (id) setCurrentProject(id);
  }, [id, setCurrentProject]);

  useEffect(() => {
    if (currentProject) setProjectName(currentProject.name);
  }, [currentProject]);

  const platform = currentProject?.platform ?? 'general';
  const pages = useMemo(() => currentProject?.pages ?? [], [currentProject]);
  const modules = useMemo(() => currentPage?.modules ?? [], [currentPage]);
  const pageId = currentPage?.id ?? '';

  const moduleTypes = useMemo(() => getModuleTypesForPlatform(platform), [platform]);

  const selectedModule = useMemo(
    () => modules.find((m) => m.id === selectedModuleId) ?? null,
    [modules, selectedModuleId]
  );

  // Clear selection when switching to preview mode
  useEffect(() => {
    if (viewMode === 'preview') setSelectedModuleId(null);
  }, [viewMode]);

  const handleReorderModules = useCallback(
    (oldIndex: number, newIndex: number) => {
      if (!pageId) return;
      const newOrder = arrayMove(
        modules.map((m) => m.id),
        oldIndex,
        newIndex
      );
      reorderModules(pageId, newOrder);
    },
    [pageId, modules, reorderModules]
  );

  const handleToggleVisibility = useCallback(
    (moduleId: string) => {
      if (!pageId) return;
      const mod = modules.find((m) => m.id === moduleId);
      if (mod) updateModule(pageId, moduleId, { visible: !mod.visible });
    },
    [pageId, modules, updateModule]
  );

  const handleDeleteModule = useCallback(
    (moduleId: string) => {
      if (!pageId) return;
      deleteModule(pageId, moduleId);
      if (selectedModuleId === moduleId) setSelectedModuleId(null);
    },
    [pageId, selectedModuleId, deleteModule]
  );

  const handleAddModule = useCallback(
    (typeOption: ModuleTypeOption) => {
      if (!pageId) return;
      addModule(pageId, {
        name: typeOption.name,
        type: typeOption.id,
        code: '',
        visible: true,
        prompt: typeOption.defaultPrompt,
        properties: {
          spacing: {
            paddingTop: 40,
            paddingBottom: 40,
            paddingLeft: 20,
            paddingRight: 20,
            marginTop: 0,
            marginRight: 0,
            marginBottom: 0,
            marginLeft: 0,
          },
          animation: { type: 'fade-in' as const, duration: 300 },
        },
      });

      const updatedPage = useProjectStore.getState().currentPage;
      const lastModule = updatedPage?.modules[updatedPage.modules.length - 1];
      if (lastModule) setSelectedModuleId(lastModule.id);
      setShowAddModule(false);
      setViewMode('edit');
    },
    [pageId, addModule]
  );

  const handleGenerateModule = useCallback(
    (moduleId: string, prompt: string) => {
      if (!pageId) return;
      setIsGenerating(true);

      updateModule(pageId, moduleId, { prompt });

      try {
        emit('module:generate', {
          taskId: uuidv4(),
          prompt,
          tags: [],
          fabContent: fabTags.map((t) => ({
            type: t.type,
            title: t.title,
            content: t.content,
          })),
          platform,
        });
      } catch {
        /* WebSocket may not be connected */
      }

      setTimeout(() => {
        updateModule(pageId, moduleId, {
          code: `<section style="padding: 60px 20px; background: linear-gradient(135deg, #FFFBF7, #F8F2ED); text-align: center; font-family: Inter, sans-serif;">
  <h2 style="font-size: 32px; font-weight: 700; color: #3D3630; margin-bottom: 16px;">
    ${prompt.slice(0, 40) || 'AI Generated Module'}
  </h2>
  <p style="font-size: 16px; color: #6B635C; max-width: 600px; margin: 0 auto 32px;">
    此模块由 AI 生成。连接 Gemini API 后将获得真实生成效果。
  </p>
  <button style="background: linear-gradient(90deg, #B7947F, #E9B88F); color: white; border: none; padding: 12px 32px; border-radius: 10px; font-size: 14px; font-weight: 600; cursor: pointer;">
    了解更多
  </button>
</section>`,
        });
        setIsGenerating(false);
      }, 4000);
    },
    [pageId, fabTags, platform, emit, updateModule]
  );

  const handleInsertFab = useCallback((tag: FABContentTag) => {
    setFabTags((prev) => {
      if (prev.some((t) => t.id === tag.id)) return prev;
      return [...prev, tag];
    });
    setLeftTab('modules');
  }, []);

  const handleRemoveFabTag = useCallback((tagId: string) => {
    setFabTags((prev) => prev.filter((t) => t.id !== tagId));
  }, []);

  const handleExport = useCallback(() => {
    setIsExporting(true);
    try {
      emit('export:start', {
        taskId: uuidv4(),
        projectId: id,
        modules: modules.map((m) => ({ name: m.name, code: m.code })),
        exportType: platform,
      });
    } catch {
      /* placeholder */
    }
    setTimeout(() => setIsExporting(false), 3000);
  }, [id, modules, platform, emit]);

  const handleAddPage = useCallback(() => {
    if (!newPageName.trim() || !id) return;
    addPage(id, newPageName.trim(), `/${newPageName.trim().toLowerCase().replace(/\s+/g, '-')}`);
    setShowAddPage(false);
    setNewPageName('');
  }, [newPageName, id, addPage]);

  const handleNameBlur = useCallback(() => {
    setEditingName(false);
    if (id && projectName.trim()) updateProject(id, { name: projectName.trim() });
  }, [id, projectName, updateProject]);

  return (
    <div className="flex h-screen flex-col bg-surface-page dark:bg-surface-page-dark">
      {/* ── Top Navigation Bar ── */}
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-border bg-surface-card px-4 dark:border-border-dark dark:bg-surface-card-dark">
        {/* Left: back + name */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/home')}
            className="flex h-7 w-7 items-center justify-center rounded-md text-text-secondary transition-all duration-200 hover:bg-brand/10 hover:text-brand active:scale-[0.98] dark:text-text-secondary-dark"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          {editingName ? (
            <input
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              onBlur={handleNameBlur}
              onKeyDown={(e) => e.key === 'Enter' && handleNameBlur()}
              className="h-7 w-40 rounded border border-brand bg-transparent px-2 text-sm font-semibold text-text-primary focus:outline-none dark:text-text-primary-dark"
              autoFocus
            />
          ) : (
            <button
              onClick={() => setEditingName(true)}
              className="text-sm font-semibold text-text-primary transition-colors hover:text-brand dark:text-text-primary-dark"
            >
              {projectName || '未命名项目'}
            </button>
          )}
          <span className="rounded-md bg-brand/10 px-2 py-0.5 text-[10px] font-semibold text-brand">
            {platformLabels[platform] ?? platform}
          </span>
        </div>

        {/* Center: page tabs */}
        <div className="flex items-center gap-1">
          {pages.map((page: Page) => (
            <button
              key={page.id}
              onClick={() => setCurrentPage(page.id)}
              className={cn(
                'rounded-md px-3 py-1 text-xs font-medium transition-all duration-200 active:scale-[0.98]',
                currentPage?.id === page.id
                  ? 'bg-brand text-white'
                  : 'text-text-secondary hover:bg-brand/10 dark:text-text-secondary-dark'
              )}
            >
              {page.name}
            </button>
          ))}
          {showAddPage ? (
            <div className="flex items-center gap-1">
              <input
                value={newPageName}
                onChange={(e) => setNewPageName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddPage()}
                placeholder="页面名称"
                className="h-6 w-24 rounded border border-brand bg-transparent px-2 text-xs text-text-primary focus:outline-none dark:text-text-primary-dark"
                autoFocus
              />
              <button onClick={handleAddPage} className="text-xs text-brand hover:text-brand-hover">确定</button>
              <button onClick={() => setShowAddPage(false)} className="text-xs text-text-tertiary hover:text-text-secondary dark:text-text-tertiary-dark">
                <X className="h-3 w-3" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowAddPage(true)}
              className="flex h-6 w-6 items-center justify-center rounded-md text-text-tertiary transition-all duration-200 hover:bg-brand/10 hover:text-brand active:scale-[0.98] dark:text-text-tertiary-dark"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Right: device + mode + export */}
        <div className="flex items-center gap-2">
          {/* Device picker */}
          <div className="flex items-center gap-0.5 rounded-lg border border-border p-0.5 dark:border-border-dark">
            {deviceOptions.map((opt) => (
              <button
                key={opt.mode}
                onClick={() => setDeviceMode(opt.mode)}
                className={cn(
                  'flex h-6 w-7 items-center justify-center rounded-md transition-all duration-200 active:scale-[0.98]',
                  deviceMode === opt.mode
                    ? 'bg-brand text-white'
                    : 'text-text-tertiary hover:text-brand dark:text-text-tertiary-dark'
                )}
                title={opt.label}
              >
                <opt.icon className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>

          {/* Edit / Preview mode toggle */}
          <div className="flex items-center gap-0.5 rounded-lg border border-border p-0.5 dark:border-border-dark">
            <button
              onClick={() => setViewMode('edit')}
              className={cn(
                'flex h-6 items-center gap-1 rounded-md px-2 text-xs font-medium transition-all duration-200 active:scale-[0.98]',
                viewMode === 'edit'
                  ? 'bg-brand text-white'
                  : 'text-text-tertiary hover:text-brand dark:text-text-tertiary-dark'
              )}
            >
              <Pencil className="h-3 w-3" />
              编辑
            </button>
            <button
              onClick={() => setViewMode('preview')}
              className={cn(
                'flex h-6 items-center gap-1 rounded-md px-2 text-xs font-medium transition-all duration-200 active:scale-[0.98]',
                viewMode === 'preview'
                  ? 'bg-brand text-white'
                  : 'text-text-tertiary hover:text-brand dark:text-text-tertiary-dark'
              )}
            >
              <Eye className="h-3 w-3" />
              预览
            </button>
          </div>

          {/* Code toggle (secondary) */}
          <button
            onClick={() => setShowCodePanel(!showCodePanel)}
            className={cn(
              'flex h-7 w-7 items-center justify-center rounded-lg border transition-all duration-200 active:scale-[0.98]',
              showCodePanel
                ? 'border-brand bg-brand/10 text-brand'
                : 'border-border text-text-tertiary hover:text-brand dark:border-border-dark dark:text-text-tertiary-dark'
            )}
            title="查看代码"
          >
            <Code className="h-3.5 w-3.5" />
          </button>

          {/* Export */}
          <button
            onClick={handleExport}
            disabled={isExporting}
            className={cn(
              'brand-gradient-bg flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:shadow-md active:scale-[0.98]',
              isExporting && 'cursor-not-allowed opacity-60'
            )}
          >
            {isExporting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
            导出
          </button>
        </div>
      </header>

      {/* ── Main Content: Three Panels ── */}
      <div className="flex flex-1 overflow-hidden">
        {/* ── Left Panel: Module List ── */}
        <aside className="flex w-60 shrink-0 flex-col border-r border-border bg-surface-card dark:border-border-dark dark:bg-surface-card-dark">
          {/* Tab switcher */}
          <div className="flex border-b border-border dark:border-border-dark">
            <button
              onClick={() => setLeftTab('modules')}
              className={cn(
                'flex flex-1 items-center justify-center gap-1.5 py-2.5 text-xs font-medium transition-all duration-200',
                leftTab === 'modules'
                  ? 'border-b-2 border-brand text-brand'
                  : 'text-text-tertiary hover:text-text-secondary dark:text-text-tertiary-dark'
              )}
            >
              <Layers className="h-3.5 w-3.5" />
              模块列表
            </button>
            <button
              onClick={() => setLeftTab('fab')}
              className={cn(
                'flex flex-1 items-center justify-center gap-1.5 py-2.5 text-xs font-medium transition-all duration-200',
                leftTab === 'fab'
                  ? 'border-b-2 border-brand text-brand'
                  : 'text-text-tertiary hover:text-text-secondary dark:text-text-tertiary-dark'
              )}
            >
              <Database className="h-3.5 w-3.5" />
              FAB 信息库
            </button>
          </div>

          {leftTab === 'modules' ? (
            <div className="flex flex-1 flex-col overflow-hidden">
              {/* Add module dropdown */}
              <div className="relative border-b border-border p-2 dark:border-border-dark">
                <button
                  onClick={() => setShowAddModule(!showAddModule)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-brand/50 py-2 text-xs font-medium text-brand transition-all duration-200 hover:border-brand hover:bg-brand/5 active:scale-[0.98]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  添加模块
                  <ChevronDown className={cn('h-3 w-3 transition-transform duration-200', showAddModule && 'rotate-180')} />
                </button>

                {showAddModule && (
                  <div className="absolute left-2 right-2 top-full z-20 mt-1 max-h-[320px] overflow-y-auto rounded-xl border border-border bg-surface-card shadow-lg dark:border-border-dark dark:bg-surface-card-dark">
                    {moduleTypes.map((typeOpt) => (
                      <button
                        key={typeOpt.id}
                        onClick={() => handleAddModule(typeOpt)}
                        className="flex w-full flex-col items-start border-b border-border/50 px-3 py-2.5 text-left transition-colors hover:bg-brand/5 last:border-0 dark:border-border-dark/50"
                      >
                        <span className="text-xs font-semibold text-text-primary dark:text-text-primary-dark">
                          {typeOpt.name}
                        </span>
                        <span className="mt-0.5 text-[10px] text-text-tertiary dark:text-text-tertiary-dark">
                          {typeOpt.description}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Module tree */}
              <div className="flex-1 overflow-y-auto p-2">
                <ModuleTree
                  modules={modules}
                  selectedModuleId={selectedModuleId}
                  onSelect={(moduleId) => {
                    setSelectedModuleId(moduleId);
                    setViewMode('edit');
                  }}
                  onReorder={handleReorderModules}
                  onToggleVisibility={handleToggleVisibility}
                  onDelete={handleDeleteModule}
                />
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-2">
              <FABContentPicker onInsert={handleInsertFab} />
            </div>
          )}
        </aside>

        {/* ── Center Canvas ── */}
        <main className="flex-1 overflow-hidden">
          {showCodePanel ? (
            <div className="h-full overflow-y-auto bg-surface-page p-6 dark:bg-surface-page-dark">
              <CodeView modules={modules} />
            </div>
          ) : (
            <ModuleCanvas
              modules={modules}
              selectedModuleId={viewMode === 'edit' ? selectedModuleId : null}
              deviceMode={deviceMode}
              viewMode={viewMode}
              onSelectModule={(moduleId) => {
                if (viewMode === 'edit') setSelectedModuleId(moduleId);
              }}
            />
          )}
        </main>

        {/* ── Right Panel: Module Editor (edit mode + module selected) ── */}
        {viewMode === 'edit' && selectedModule && (
          <aside className="w-80 shrink-0 border-l border-border bg-surface-card dark:border-border-dark dark:bg-surface-card-dark">
            <ModuleEditor
              module={selectedModule}
              fabTags={fabTags}
              onRemoveFabTag={handleRemoveFabTag}
              onGenerate={handleGenerateModule}
              onOpenCoach={() => setShowCoach(true)}
              onOpenFab={() => setLeftTab('fab')}
              isGenerating={isGenerating}
            />
          </aside>
        )}
      </div>

      {/* ── Modals ── */}
      <GenerationProgress
        visible={isGenerating}
        onCancel={() => setIsGenerating(false)}
      />

      <AICoachPanel
        visible={showCoach}
        onClose={() => setShowCoach(false)}
        currentPrompt={selectedModule?.prompt ?? ''}
        onOptimizedPrompt={(prompt) => {
          setShowCoach(false);
          if (selectedModule) {
            handleGenerateModule(selectedModule.id, prompt);
          }
        }}
      />
    </div>
  );
}
