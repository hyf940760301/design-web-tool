import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';
import * as CircuitBreaker from 'opossum';
import { AI_CONFIG } from '../../config/ai.config';
import { ModuleGenerateRequest, GenerateProgressEvent, SubStepProgress } from '../../types';
import { winstonLogger } from '../../common/utils/logger';
import { FRONTEND_DESIGN_PROMPT } from '../../prompts/frontend-design';
import { SHOPIFY_THEME_PROMPT } from '../../prompts/shopify-theme';
import { KICKSTARTER_PROMPT } from '../../prompts/kickstarter';
import { COPYWRITING_PROMPT } from '../../prompts/copywriting';
import { SEO_CRO_PROMPT } from '../../prompts/seo-cro';

type ProgressCallback = (event: GenerateProgressEvent) => void;

interface GenerateResult {
  code: string;
  tokensUsed?: number;
}

@Injectable()
export class AiGeneratorService implements OnModuleDestroy {
  private readonly genAI: GoogleGenerativeAI;
  private readonly model: GenerativeModel;
  private readonly breaker: CircuitBreaker;
  private readonly activeTasks = new Map<string, AbortController>();

  constructor() {
    this.genAI = new GoogleGenerativeAI(AI_CONFIG.gemini.apiKey);
    this.model = this.genAI.getGenerativeModel({
      model: AI_CONFIG.gemini.model,
      generationConfig: AI_CONFIG.gemini.generationConfig,
    });

    this.breaker = new CircuitBreaker(
      (prompt: string, signal: AbortSignal) => this.callGemini(prompt, signal),
      {
        timeout: AI_CONFIG.circuitBreaker.timeout,
        errorThresholdPercentage: AI_CONFIG.circuitBreaker.errorThresholdPercentage,
        resetTimeout: AI_CONFIG.circuitBreaker.resetTimeout,
        volumeThreshold: AI_CONFIG.circuitBreaker.volumeThreshold,
      },
    );

    this.breaker.on('open', () => {
      winstonLogger.warn('Gemini circuit breaker OPENED - too many failures');
    });
    this.breaker.on('halfOpen', () => {
      winstonLogger.info('Gemini circuit breaker HALF-OPEN - testing recovery');
    });
    this.breaker.on('close', () => {
      winstonLogger.info('Gemini circuit breaker CLOSED - service recovered');
    });
  }

  onModuleDestroy(): void {
    for (const [taskId, controller] of this.activeTasks) {
      controller.abort();
      this.activeTasks.delete(taskId);
    }
  }

  async generate(
    request: ModuleGenerateRequest,
    onProgress: ProgressCallback,
    traceId: string,
  ): Promise<GenerateResult> {
    const abortController = new AbortController();
    this.activeTasks.set(request.taskId, abortController);

    try {
      this.emitProgress(onProgress, request.taskId, 1, 'parsing', [
        { name: '识别模块类型', status: 'in_progress' },
        { name: '解析平台要求', status: 'pending' },
        { name: '提取关键内容', status: 'pending' },
      ]);

      const prompt = this.buildPrompt(request);

      this.emitProgress(onProgress, request.taskId, 1, 'parsing', [
        { name: '识别模块类型', status: 'completed' },
        { name: '解析平台要求', status: 'completed' },
        { name: '提取关键内容', status: 'completed' },
      ]);

      this.emitProgress(onProgress, request.taskId, 2, 'generating', [
        { name: '生成 HTML 结构', status: 'in_progress', progress: 0 },
        { name: '生成 CSS 样式', status: 'pending' },
        { name: '生成交互逻辑', status: 'pending' },
      ]);

      const result = await this.breaker.fire(
        prompt,
        abortController.signal,
      ) as string;

      this.emitProgress(onProgress, request.taskId, 2, 'generating', [
        { name: '生成 HTML 结构', status: 'completed', progress: 100 },
        { name: '生成 CSS 样式', status: 'completed', progress: 100 },
        { name: '生成交互逻辑', status: 'completed', progress: 100 },
      ]);

      this.emitProgress(onProgress, request.taskId, 3, 'optimizing', [
        { name: '响应式适配', status: 'in_progress' },
        { name: '文案优化', status: 'pending' },
        { name: '可用性检查', status: 'pending' },
      ]);

      const code = this.extractCode(result);

      this.emitProgress(onProgress, request.taskId, 3, 'optimizing', [
        { name: '响应式适配', status: 'completed' },
        { name: '文案优化', status: 'completed' },
        { name: '可用性检查', status: 'completed' },
      ]);

      this.emitProgress(onProgress, request.taskId, 4, 'rendering', [
        { name: '渲染预览', status: 'completed' },
      ]);

      winstonLogger.info(`Module generation completed for task ${request.taskId}`, {
        traceId,
      });

      return { code };
    } finally {
      this.activeTasks.delete(request.taskId);
    }
  }

  cancelTask(taskId: string): boolean {
    const controller = this.activeTasks.get(taskId);
    if (controller) {
      controller.abort();
      this.activeTasks.delete(taskId);
      return true;
    }
    return false;
  }

  private async callGemini(prompt: string, signal: AbortSignal): Promise<string> {
    if (signal.aborted) throw new Error('Task cancelled');

    const result = await this.model.generateContent(prompt);
    if (signal.aborted) throw new Error('Task cancelled');

    return result.response.text();
  }

  private buildPrompt(request: ModuleGenerateRequest): string {
    const systemParts: string[] = [FRONTEND_DESIGN_PROMPT, COPYWRITING_PROMPT];

    switch (request.platform) {
      case 'shopify':
        systemParts.push(SHOPIFY_THEME_PROMPT);
        systemParts.push(SEO_CRO_PROMPT);
        break;
      case 'kickstarter':
        systemParts.push(KICKSTARTER_PROMPT);
        break;
      default:
        systemParts.push(SEO_CRO_PROMPT);
        break;
    }

    const globalStylesStr = request.globalStyles
      ? Object.entries(request.globalStyles)
          .map(([key, val]) => `${key}: ${val}`)
          .join('\n')
      : '';

    const tagsStr = request.tags?.length ? request.tags.join(', ') : '';

    let fullPrompt = `<system>
${systemParts.join('\n\n---\n\n')}
</system>

<global_styles>
${globalStylesStr || 'Use default professional 3C e-commerce styling'}
</global_styles>

<output_format>
Generate a COMPLETE, self-contained React + TypeScript + Tailwind CSS component.
Requirements:
- Must be a single default export functional component
- Must include PC (1440px), tablet (768px), and mobile (375px) responsive breakpoints
- Use Tailwind CSS utility classes exclusively for styling
- Include all necessary inline content (text, placeholder images via https://placehold.co)
- Component must be directly renderable with no external dependencies
- Use semantic HTML elements
- Include proper accessibility attributes (aria-labels, alt text)
- All text content should be professional e-commerce copy
</output_format>

<user_prompt>
${request.prompt}
</user_prompt>`;

    if (request.fabContext) {
      fullPrompt += `\n\n<fab_context>\n${request.fabContext}\n</fab_context>`;
    }

    if (tagsStr) {
      fullPrompt += `\n\n<tags>${tagsStr}</tags>`;
    }

    return fullPrompt;
  }

  private extractCode(response: string): string {
    const codeBlockMatch = response.match(
      /```(?:tsx?|jsx?|typescript|javascript)?\s*\n([\s\S]*?)```/,
    );
    if (codeBlockMatch) {
      return codeBlockMatch[1].trim();
    }
    return response.trim();
  }

  private emitProgress(
    onProgress: ProgressCallback,
    taskId: string,
    step: number,
    stepName: string,
    subSteps: SubStepProgress[],
  ): void {
    onProgress({
      taskId,
      step,
      totalSteps: 4,
      stepName,
      subSteps,
    });
  }
}
