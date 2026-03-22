import { useState, useCallback, useMemo } from 'react';
import { useDropzone } from 'react-dropzone';
import {
  Upload,
  Database,
  Trash2,
  ChevronDown,
  ChevronRight,
  FileSpreadsheet,
  X,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import { useFABStore } from '@/store/fabStore';
import { useRequest } from '@/hooks/useRequest';
import { cn } from '@/utils/cn';
import type { FABLibrary as FABLibraryType, KSPGroup } from '@/types';

function DeleteConfirmDialog({
  open,
  libraryName,
  onClose,
  onConfirm,
}: {
  open: boolean;
  libraryName: string;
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
          确定要删除信息库「{libraryName}」吗？此操作不可恢复。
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

function LibraryDetail({ library }: { library: FABLibraryType }) {
  const [expandedKsp, setExpandedKsp] = useState<number | null>(null);

  return (
    <div className="animate-fade-in mt-4 space-y-6 rounded-xl border border-border bg-surface-page p-5 dark:border-border-dark dark:bg-surface-page-dark">
      <section>
        <h4 className="mb-3 text-sm font-semibold text-text-primary dark:text-text-primary-dark">
          Brand House
        </h4>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <span className="text-xs text-text-tertiary dark:text-text-tertiary-dark">
              产品名称
            </span>
            <p className="mt-1 text-sm text-text-primary dark:text-text-primary-dark">
              {library.brandHouse.productName}
            </p>
          </div>
          <div>
            <span className="text-xs text-text-tertiary dark:text-text-tertiary-dark">
              产品定位
            </span>
            <p className="mt-1 text-sm text-text-primary dark:text-text-primary-dark">
              {library.brandHouse.positioning || '—'}
            </p>
          </div>
          <div className="col-span-2">
            <span className="text-xs text-text-tertiary dark:text-text-tertiary-dark">
              Slogan
            </span>
            <p className="mt-1 text-sm text-text-primary dark:text-text-primary-dark">
              {library.brandHouse.slogan || '—'}
            </p>
          </div>
        </div>
      </section>

      {library.brandHouse.kspGroups.length > 0 && (
        <section>
          <h4 className="mb-3 text-sm font-semibold text-text-primary dark:text-text-primary-dark">
            KSP 组 ({library.brandHouse.kspGroups.length})
          </h4>
          <div className="space-y-2">
            {library.brandHouse.kspGroups.map((ksp: KSPGroup) => (
              <div
                key={ksp.index}
                className="rounded-lg border border-border dark:border-border-dark"
              >
                <button
                  onClick={() =>
                    setExpandedKsp(
                      expandedKsp === ksp.index ? null : ksp.index
                    )
                  }
                  className="flex w-full items-center gap-2 px-4 py-3 text-left transition-colors hover:bg-brand/5"
                >
                  {expandedKsp === ksp.index ? (
                    <ChevronDown className="h-3.5 w-3.5 text-text-tertiary dark:text-text-tertiary-dark" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 text-text-tertiary dark:text-text-tertiary-dark" />
                  )}
                  <span className="flex-1 text-sm font-medium text-text-primary dark:text-text-primary-dark">
                    KSP {ksp.index}: {ksp.title}
                  </span>
                </button>
                {expandedKsp === ksp.index && (
                  <div className="animate-fade-in space-y-2 border-t border-border px-4 py-3 dark:border-border-dark">
                    <div>
                      <span className="text-xs text-text-tertiary dark:text-text-tertiary-dark">
                        卖点文案
                      </span>
                      <p className="mt-0.5 text-xs text-text-primary dark:text-text-primary-dark">
                        {ksp.description || '—'}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-text-tertiary dark:text-text-tertiary-dark">
                        用户痛点
                      </span>
                      <p className="mt-0.5 text-xs text-text-primary dark:text-text-primary-dark">
                        {ksp.userPainPoint || '—'}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-text-tertiary dark:text-text-tertiary-dark">
                        目标群体
                      </span>
                      <p className="mt-0.5 text-xs text-text-primary dark:text-text-primary-dark">
                        {ksp.targetAudience?.group || '—'}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {library.sellingPoints.length > 0 && (
        <section>
          <h4 className="mb-3 text-sm font-semibold text-text-primary dark:text-text-primary-dark">
            卖点排序 ({library.sellingPoints.length})
          </h4>
          <div className="space-y-2">
            {library.sellingPoints.map((sp, i) => (
              <div
                key={i}
                className="flex gap-3 rounded-lg border border-border px-4 py-3 dark:border-border-dark"
              >
                <span className="brand-gradient-text flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand/10 text-xs font-bold">
                  {sp.rank}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-text-primary dark:text-text-primary-dark">
                    {sp.point}
                  </p>
                  <p className="mt-1 text-xs text-text-tertiary dark:text-text-tertiary-dark">
                    {sp.coreArgument}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {library.coreAdvantages.length > 0 && (
        <section>
          <h4 className="mb-3 text-sm font-semibold text-text-primary dark:text-text-primary-dark">
            核心优势 ({library.coreAdvantages.length})
          </h4>
          <div className="space-y-2">
            {library.coreAdvantages.map((ca) => (
              <div
                key={ca.index}
                className="rounded-lg border border-border px-4 py-3 dark:border-border-dark"
              >
                <p className="text-sm font-medium text-text-primary dark:text-text-primary-dark">
                  {ca.advantage}
                </p>
                <p className="mt-1 text-xs text-text-tertiary dark:text-text-tertiary-dark">
                  {ca.detail}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function FABLibrary() {
  const libraries = useFABStore((s) => s.libraries);
  const addLibrary = useFABStore((s) => s.addLibrary);
  const { request, loading } = useRequest<FABLibraryType>({ showErrorToast: false });

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<FABLibraryType | null>(null);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;
      if (!file.name.endsWith('.xlsx')) {
        setUploadError('仅支持 .xlsx 格式文件');
        return;
      }

      setUploading(true);
      setUploadError(null);

      try {
        const formData = new FormData();
        formData.append('file', file);
        const res = await request({
          url: '/api/fab/parse',
          method: 'POST',
          data: formData,
          headers: { 'Content-Type': 'multipart/form-data' },
        });

        if (res) {
          addLibrary(res);
        }
      } catch (err) {
        setUploadError(
          err instanceof Error
            ? err.message
            : '解析失败，请确认文件格式是否正确'
        );
      } finally {
        setUploading(false);
      }
    },
    [request, addLibrary]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': [
        '.xlsx',
      ],
    },
    maxFiles: 1,
    disabled: uploading,
  });

  const handleDelete = useCallback(() => {
    if (!deleteTarget) return;
    useFABStore.getState().deleteLibrary(deleteTarget.id);
    setDeleteTarget(null);
    if (expandedId === deleteTarget.id) setExpandedId(null);
  }, [deleteTarget, expandedId]);

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  const expandedLibrary = useMemo(
    () => libraries.find((l: FABLibraryType) => l.id === expandedId),
    [libraries, expandedId]
  );

  return (
    <AppLayout>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">
          FAB 信息库
        </h1>
      </div>

      <div
        {...getRootProps()}
        className={cn(
          'mt-6 flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed px-6 py-10 transition-all duration-200',
          isDragActive
            ? 'border-brand bg-brand/5 dark:bg-brand/10'
            : 'border-border hover:border-brand/40 dark:border-border-dark',
          uploading && 'pointer-events-none opacity-60'
        )}
      >
        <input {...getInputProps()} />
        {uploading || loading ? (
          <Loader2 className="h-8 w-8 animate-spin text-brand" />
        ) : (
          <Upload className="h-8 w-8 text-text-tertiary dark:text-text-tertiary-dark" />
        )}
        <div className="text-center">
          <p className="text-sm font-medium text-text-primary dark:text-text-primary-dark">
            {isDragActive ? '释放文件以上传' : '拖放 FAB xlsx 文件到此处'}
          </p>
          <p className="mt-1 text-xs text-text-tertiary dark:text-text-tertiary-dark">
            或点击选择文件 · 仅支持 .xlsx 格式
          </p>
        </div>
      </div>

      {uploadError && (
        <div className="mt-3 flex items-center gap-2 rounded-lg bg-accent-red/10 px-4 py-3 text-sm text-accent-red">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {uploadError}
          <button onClick={() => setUploadError(null)} className="ml-auto">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {libraries.length === 0 ? (
        <div className="mt-16 flex flex-col items-center gap-3">
          <Database className="h-12 w-12 text-text-tertiary/50 dark:text-text-tertiary-dark/50" />
          <p className="text-sm text-text-tertiary dark:text-text-tertiary-dark">
            暂无信息库，请上传 FAB 文件
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {libraries.map((lib: FABLibraryType) => (
            <div
              key={lib.id}
              className="rounded-2xl border border-border bg-surface-card p-5 shadow-sm transition-all duration-200 dark:border-border-dark dark:bg-surface-card-dark"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10">
                    <FileSpreadsheet className="h-5 w-5 text-brand" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-text-primary dark:text-text-primary-dark">
                      {lib.productName}
                    </h3>
                    <div className="mt-1 flex items-center gap-3 text-xs text-text-tertiary dark:text-text-tertiary-dark">
                      <span>{lib.fileName}</span>
                      <span>·</span>
                      <span>{formatDate(lib.createdAt)}</span>
                      <span>·</span>
                      <span>
                        {lib.brandHouse.kspGroups.length} 个 KSP
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setExpandedId(expandedId === lib.id ? null : lib.id)
                    }
                    className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text-secondary transition-all duration-200 hover:border-brand hover:text-brand active:scale-[0.98] dark:border-border-dark dark:text-text-secondary-dark"
                  >
                    {expandedId === lib.id ? '收起详情' : '查看详情'}
                  </button>
                  <button
                    onClick={() => setDeleteTarget(lib)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-text-tertiary transition-all duration-200 hover:border-accent-red hover:text-accent-red active:scale-[0.98] dark:border-border-dark dark:text-text-tertiary-dark"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {expandedId === lib.id && expandedLibrary && (
                <LibraryDetail library={expandedLibrary} />
              )}
            </div>
          ))}
        </div>
      )}

      <DeleteConfirmDialog
        open={!!deleteTarget}
        libraryName={deleteTarget?.productName ?? ''}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </AppLayout>
  );
}
