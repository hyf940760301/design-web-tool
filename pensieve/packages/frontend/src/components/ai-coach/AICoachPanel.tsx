import { useState, useCallback } from 'react';
import {
  X,
  Target,
  Palette,
  ShoppingBag,
  Shield,
  Rocket,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { useRequest } from '@/hooks/useRequest';
import type { CoachQuestion } from '@/types';

const perspectives = [
  {
    id: 'marketing',
    name: '营销转化专家',
    icon: Target,
    color: 'text-accent-orange',
    bgColor: 'bg-accent-orange/10',
  },
  {
    id: 'uiux',
    name: 'UIUX 设计专家',
    icon: Palette,
    color: 'text-brand',
    bgColor: 'bg-brand/10',
  },
  {
    id: 'shopify',
    name: 'Shopify 建站专家',
    icon: ShoppingBag,
    color: 'text-accent-green',
    bgColor: 'bg-accent-green/10',
  },
  {
    id: 'compliance',
    name: '出海合规专家',
    icon: Shield,
    color: 'text-accent-red',
    bgColor: 'bg-accent-red/10',
  },
  {
    id: 'kickstarter',
    name: 'KS 众筹专家',
    icon: Rocket,
    color: 'text-brand',
    bgColor: 'bg-brand-light dark:bg-brand/20',
  },
];

const mockQuestionsByPerspective: Record<string, string[]> = {
  marketing: [
    '核心目标用户是谁？他们最迫切的未满足需求？',
    '用户看完后应完成什么核心动作？用什么驱动？',
    '核心差异化优势是什么？不可替代性？',
    '用户看完后应产生什么核心认知？',
  ],
  uiux: [
    '用户第一眼最先注意到的核心信息？',
    '用户在什么场景下浏览？移动端碎片化还是 PC 深度阅读？',
    '传递什么品牌调性？科技感还是亲民感？',
    '在转化路径中承担什么角色？',
  ],
  shopify: [
    '在独立站中承担什么转化角色？是否需要和购物车联动？',
    '是否需要适配多语言多货币？',
    '是否需要引导进入产品详情页/加购路径？',
  ],
  compliance: [
    '主要面向哪个国家/地区？是否需要适配当地广告合规？',
    '产品参数/认证/效果承诺是否有合规依据？',
  ],
  kickstarter: [
    '如何向 backer 传递项目可信度与可行性？',
    '通过此模块解决 backer 哪些核心顾虑？',
  ],
};

interface AICoachPanelProps {
  visible: boolean;
  onClose: () => void;
  currentPrompt: string;
  onOptimizedPrompt: (prompt: string) => void;
}

export default function AICoachPanel({
  visible,
  onClose,
  currentPrompt,
  onOptimizedPrompt,
}: AICoachPanelProps) {
  const { request, loading } = useRequest<Record<string, unknown>>({ showErrorToast: false });
  const [selectedPerspectives, setSelectedPerspectives] = useState<string[]>(
    []
  );
  const [questions, setQuestions] = useState<CoachQuestion[]>([]);
  const [step, setStep] = useState<'select' | 'answer'>('select');
  const [optimizing, setOptimizing] = useState(false);

  const togglePerspective = useCallback((id: string) => {
    setSelectedPerspectives((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  }, []);

  const handleGenerateQuestions = useCallback(async () => {
    if (selectedPerspectives.length === 0) return;

    try {
      const res = await request({
        url: '/api/ai-coach/generate-questions',
        method: 'POST',
        data: {
          prompt: currentPrompt,
          perspectives: selectedPerspectives,
        },
      });

      if (res && 'questions' in res && Array.isArray(res.questions)) {
        setQuestions(res.questions as CoachQuestion[]);
      } else {
        const mockQuestions: CoachQuestion[] = [];
        let qIndex = 0;
        selectedPerspectives.forEach((pId) => {
          const qs = mockQuestionsByPerspective[pId] ?? [];
          qs.forEach((q) => {
            mockQuestions.push({
              id: `q-${qIndex++}`,
              perspective: pId,
              question: q,
              answer: '',
            });
          });
        });
        setQuestions(mockQuestions);
      }
      setStep('answer');
    } catch {
      const mockQuestions: CoachQuestion[] = [];
      let qIndex = 0;
      selectedPerspectives.forEach((pId) => {
        const qs = mockQuestionsByPerspective[pId] ?? [];
        qs.forEach((q) => {
          mockQuestions.push({
            id: `q-${qIndex++}`,
            perspective: pId,
            question: q,
            answer: '',
          });
        });
      });
      setQuestions(mockQuestions);
      setStep('answer');
    }
  }, [selectedPerspectives, currentPrompt, request]);

  const handleUpdateAnswer = useCallback((id: string, answer: string) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, answer } : q))
    );
  }, []);

  const handleOptimize = useCallback(async () => {
    setOptimizing(true);
    try {
      const res = await request({
        url: '/api/ai-coach/optimize-prompt',
        method: 'POST',
        data: {
          originalPrompt: currentPrompt,
          questions: questions.map((q) => ({
            question: q.question,
            answer: q.answer,
            perspective: q.perspective,
          })),
        },
      });

      if (res && 'optimizedPrompt' in res && typeof res.optimizedPrompt === 'string') {
        onOptimizedPrompt(res.optimizedPrompt);
      } else {
        const answeredParts = questions
          .filter((q) => q.answer.trim())
          .map((q) => `[${q.perspective}] ${q.question}\n→ ${q.answer}`)
          .join('\n\n');

        onOptimizedPrompt(
          `${currentPrompt}\n\n---AI 教练优化补充---\n${answeredParts}`
        );
      }
    } catch {
      const answeredParts = questions
        .filter((q) => q.answer.trim())
        .map((q) => `[${q.perspective}] ${q.question}\n→ ${q.answer}`)
        .join('\n\n');

      onOptimizedPrompt(
        `${currentPrompt}\n\n---AI 教练优化补充---\n${answeredParts}`
      );
    } finally {
      setOptimizing(false);
      handleClose();
    }
  }, [currentPrompt, questions, request, onOptimizedPrompt]);

  const handleClose = useCallback(() => {
    setStep('select');
    setSelectedPerspectives([]);
    setQuestions([]);
    setOptimizing(false);
    onClose();
  }, [onClose]);

  if (!visible) return null;

  const getPerspectiveInfo = (id: string) =>
    perspectives.find((p) => p.id === id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={handleClose}
      />

      <div className="animate-scale-in relative w-full max-w-2xl rounded-2xl border border-border bg-surface-card p-6 shadow-2xl dark:border-border-dark dark:bg-surface-card-dark">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-text-primary dark:text-text-primary-dark">
              AI 教练优化
            </h3>
            <p className="mt-1 text-xs text-text-tertiary dark:text-text-tertiary-dark">
              {step === 'select'
                ? '选择专家视角，获取针对性建议'
                : '回答以下问题，优化你的生成指令'}
            </p>
          </div>
          <button
            onClick={handleClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-text-tertiary transition-all duration-200 hover:bg-surface-page hover:text-text-primary active:scale-[0.98] dark:text-text-tertiary-dark dark:hover:bg-surface-page-dark"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {step === 'select' ? (
          <>
            <div className="grid grid-cols-5 gap-3">
              {perspectives.map((p) => (
                <button
                  key={p.id}
                  onClick={() => togglePerspective(p.id)}
                  className={cn(
                    'flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all duration-200 active:scale-[0.98]',
                    selectedPerspectives.includes(p.id)
                      ? 'border-brand bg-brand/5 dark:bg-brand/10'
                      : 'border-transparent hover:border-border dark:hover:border-border-dark'
                  )}
                >
                  <div
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-xl',
                      p.bgColor
                    )}
                  >
                    <p.icon className={cn('h-5 w-5', p.color)} />
                  </div>
                  <span className="text-center text-xs font-medium text-text-primary dark:text-text-primary-dark">
                    {p.name}
                  </span>
                </button>
              ))}
            </div>

            <button
              onClick={handleGenerateQuestions}
              disabled={selectedPerspectives.length === 0 || loading}
              className={cn(
                'brand-gradient-bg mt-6 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-white transition-all duration-200 active:scale-[0.98]',
                (selectedPerspectives.length === 0 || loading) &&
                  'cursor-not-allowed opacity-50'
              )}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              生成提问
            </button>
          </>
        ) : (
          <>
            <div className="max-h-[60vh] space-y-4 overflow-y-auto pr-1">
              {questions.map((q) => {
                const pInfo = getPerspectiveInfo(q.perspective);
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-border p-4 dark:border-border-dark"
                  >
                    <div className="mb-2 flex items-center gap-2">
                      <span
                        className={cn(
                          'rounded-md px-2 py-0.5 text-[10px] font-semibold',
                          pInfo?.bgColor,
                          pInfo?.color
                        )}
                      >
                        {pInfo?.name}
                      </span>
                    </div>
                    <p className="mb-3 text-sm font-medium text-text-primary dark:text-text-primary-dark">
                      {q.question}
                    </p>
                    <textarea
                      value={q.answer}
                      onChange={(e) =>
                        handleUpdateAnswer(q.id, e.target.value)
                      }
                      placeholder="输入你的回答..."
                      rows={2}
                      className="w-full resize-none rounded-lg border border-border bg-transparent px-3 py-2 text-sm text-text-primary placeholder:text-text-tertiary focus:border-brand focus:outline-none dark:border-border-dark dark:text-text-primary-dark dark:placeholder:text-text-tertiary-dark"
                    />
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex gap-3">
              <button
                onClick={() => setStep('select')}
                className="flex-1 rounded-xl border border-border py-3 text-sm font-medium text-text-secondary transition-all duration-200 hover:border-brand hover:text-brand active:scale-[0.98] dark:border-border-dark dark:text-text-secondary-dark"
              >
                返回选择
              </button>
              <button
                onClick={handleOptimize}
                disabled={optimizing}
                className="brand-gradient-bg flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-white transition-all duration-200 active:scale-[0.98]"
              >
                {optimizing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                一键优化生成指令
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
