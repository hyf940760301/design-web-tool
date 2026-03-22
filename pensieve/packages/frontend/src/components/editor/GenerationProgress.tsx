import { useState, useEffect, useCallback, useRef } from 'react';
import { Check, Loader2, Circle, X } from 'lucide-react';
import { cn } from '@/utils/cn';
import type { GenerationStep, GenerationSubStep } from '@/types';

const initialSteps: GenerationStep[] = [
  {
    id: 1,
    title: '解析用户指令',
    status: 'pending',
    subSteps: [
      { label: '识别模块类型', status: 'pending' },
      { label: '解析平台要求', status: 'pending' },
      { label: '提取关键内容', status: 'pending' },
    ],
  },
  {
    id: 2,
    title: '生成模块代码',
    status: 'pending',
    subSteps: [
      { label: '生成 HTML 结构', status: 'pending', progress: 0 },
      { label: '生成 CSS 样式', status: 'pending', progress: 0 },
      { label: '生成交互逻辑', status: 'pending', progress: 0 },
    ],
  },
  {
    id: 3,
    title: '优化与适配',
    status: 'pending',
    subSteps: [
      { label: '响应式适配', status: 'pending' },
      { label: '文案优化', status: 'pending' },
      { label: '可用性检查', status: 'pending' },
    ],
  },
  {
    id: 4,
    title: '渲染预览',
    status: 'pending',
    subSteps: [],
  },
];

function StepIcon({ status }: { status: GenerationStep['status'] }) {
  switch (status) {
    case 'completed':
      return (
        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-accent-green text-white">
          <Check className="h-3 w-3" />
        </div>
      );
    case 'in-progress':
      return (
        <div className="flex h-5 w-5 items-center justify-center">
          <Loader2 className="h-4 w-4 animate-spin text-brand" />
        </div>
      );
    default:
      return (
        <div className="flex h-5 w-5 items-center justify-center">
          <Circle className="h-3.5 w-3.5 text-text-tertiary dark:text-text-tertiary-dark" />
        </div>
      );
  }
}

function SubStepLine({ subStep }: { subStep: GenerationSubStep }) {
  return (
    <div className="ml-7 flex items-center gap-2 text-xs">
      <span className="text-text-tertiary dark:text-text-tertiary-dark">└</span>
      <span
        className={cn(
          'flex-1',
          subStep.status === 'completed'
            ? 'text-accent-green'
            : subStep.status === 'in-progress'
              ? 'text-text-primary dark:text-text-primary-dark'
              : 'text-text-tertiary dark:text-text-tertiary-dark'
        )}
      >
        {subStep.label}
      </span>
      {subStep.progress !== undefined && subStep.status === 'in-progress' && (
        <div className="flex items-center gap-1.5">
          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-border dark:bg-border-dark">
            <div
              className="brand-gradient-bg h-full rounded-full transition-all duration-300"
              style={{ width: `${subStep.progress}%` }}
            />
          </div>
          <span className="w-8 text-right font-mono text-[10px] text-text-tertiary dark:text-text-tertiary-dark">
            {subStep.progress}%
          </span>
        </div>
      )}
      {subStep.detail && subStep.status === 'completed' && (
        <span className="text-text-tertiary dark:text-text-tertiary-dark">
          {subStep.detail}
        </span>
      )}
      {subStep.status === 'pending' &&
        subStep.progress !== undefined && (
          <span className="text-text-tertiary dark:text-text-tertiary-dark">
            等待中...
          </span>
        )}
    </div>
  );
}

interface GenerationProgressProps {
  visible: boolean;
  onCancel: () => void;
  serverSteps?: GenerationStep[];
}

export default function GenerationProgress({
  visible,
  onCancel,
  serverSteps,
}: GenerationProgressProps) {
  const [steps, setSteps] = useState<GenerationStep[]>(initialSteps);
  const timerRef = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => {
    if (serverSteps) {
      setSteps(serverSteps);
      return;
    }

    if (!visible) {
      setSteps(JSON.parse(JSON.stringify(initialSteps)));
      return;
    }

    let stepIndex = 0;
    let subStepIndex = 0;
    let progress = 0;

    timerRef.current = setInterval(() => {
      setSteps((prev) => {
        const next = JSON.parse(JSON.stringify(prev)) as GenerationStep[];
        if (stepIndex >= next.length) {
          clearInterval(timerRef.current);
          return next;
        }

        const currentStep = next[stepIndex];
        currentStep.status = 'in-progress';

        if (currentStep.subSteps.length === 0) {
          currentStep.status = 'completed';
          stepIndex++;
          return next;
        }

        if (subStepIndex < currentStep.subSteps.length) {
          const sub = currentStep.subSteps[subStepIndex];
          sub.status = 'in-progress';

          if (sub.progress !== undefined) {
            progress += 15 + Math.random() * 20;
            if (progress >= 100) {
              sub.progress = 100;
              sub.status = 'completed';
              sub.detail =
                subStepIndex === 0
                  ? '功能展示模块'
                  : subStepIndex === 1
                    ? 'Shopify'
                    : '3 条卖点';
              progress = 0;
              subStepIndex++;
            } else {
              sub.progress = Math.round(progress);
            }
          } else {
            sub.status = 'completed';
            sub.detail =
              subStepIndex === 0
                ? '功能展示模块'
                : subStepIndex === 1
                  ? 'Shopify'
                  : '3 条卖点';
            subStepIndex++;
          }
        }

        if (subStepIndex >= currentStep.subSteps.length) {
          currentStep.status = 'completed';
          stepIndex++;
          subStepIndex = 0;
          progress = 0;
        }

        return next;
      });
    }, 600);

    return () => clearInterval(timerRef.current);
  }, [visible, serverSteps]);

  if (!visible) return null;

  return (
    <div className="animate-slide-in fixed right-6 top-20 z-50 w-80 rounded-2xl border border-border bg-surface-card p-5 shadow-lg dark:border-border-dark dark:bg-surface-card-dark">
      <div className="mb-4 flex items-center justify-between">
        <h4 className="text-sm font-semibold text-text-primary dark:text-text-primary-dark">
          生成进度
        </h4>
        <button
          onClick={onCancel}
          className="flex h-6 w-6 items-center justify-center rounded-md text-text-tertiary transition-colors hover:bg-accent-red/10 hover:text-accent-red dark:text-text-tertiary-dark"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {steps.map((step) => (
          <div key={step.id} className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <StepIcon status={step.status} />
              <span
                className={cn(
                  'text-sm font-medium',
                  step.status === 'completed'
                    ? 'text-accent-green'
                    : step.status === 'in-progress'
                      ? 'text-text-primary dark:text-text-primary-dark'
                      : 'text-text-tertiary dark:text-text-tertiary-dark'
                )}
              >
                {step.id}. {step.title}
              </span>
            </div>
            {step.subSteps.map((sub, i) => (
              <SubStepLine key={i} subStep={sub} />
            ))}
          </div>
        ))}
      </div>

      <button
        onClick={onCancel}
        className="mt-4 w-full rounded-lg border border-accent-red/30 py-2 text-xs font-medium text-accent-red transition-all duration-200 hover:bg-accent-red/5 active:scale-[0.98]"
      >
        取消生成
      </button>
    </div>
  );
}
