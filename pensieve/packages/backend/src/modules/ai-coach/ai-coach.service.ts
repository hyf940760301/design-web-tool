import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { AI_CONFIG } from '../../config/ai.config';
import { AICoachQuestion, AICoachOptimizeRequest } from '../../types';
import { winstonLogger } from '../../common/utils/logger';
import { v4 as uuidv4 } from 'uuid';

const PERSPECTIVE_TEMPLATES: Record<string, string[]> = {
  marketing: [
    '核心目标用户是谁？他们最迫切的未满足需求是什么？',
    '用户看完这个模块后应完成什么核心动作？你计划用什么驱动力促使他们行动？',
    '你的核心差异化优势是什么？相比竞品有何不可替代性？',
    '用户看完后应产生什么核心认知？你希望他们记住的一句话是什么？',
  ],
  uiux: [
    '用户第一眼最先注意到的核心信息是什么？你是否为此做了视觉层级设计？',
    '用户在什么场景下浏览这个模块？是移动端碎片化浏览还是 PC 深度阅读？',
    '你希望传递什么品牌调性？科技感、专业感还是亲民感？',
    '这个模块在转化路径中承担什么角色？引流、教育还是直接转化？',
  ],
  shopify: [
    '这个模块在独立站中承担什么转化角色？是否需要和购物车联动？',
    '是否需要适配多语言多货币？主要面向哪些市场？',
    '是否需要引导进入产品详情页或加购路径？转化链路如何设计？',
  ],
  compliance: [
    '主要面向哪个国家/地区？是否需要适配当地广告合规要求（如 FTC、景表法）？',
    '产品参数、认证、效果承诺是否有合规依据？有哪些需要特别标注的声明？',
  ],
  ks: [
    '如何向 backer 传递项目可信度与可行性？你有哪些信任背书？',
    '通过此模块解决 backer 哪些核心顾虑？是价格、交付还是产品质量？',
  ],
};

@Injectable()
export class AiCoachService {
  private readonly genAI: GoogleGenerativeAI;

  constructor() {
    this.genAI = new GoogleGenerativeAI(AI_CONFIG.gemini.apiKey);
  }

  async generateQuestions(
    content: string,
    perspective: string,
    platform: string,
    traceId: string,
  ): Promise<AICoachQuestion[]> {
    try {
      const perspectives = perspective.split(',').map((p) => p.trim());
      const questions: AICoachQuestion[] = [];

      for (const p of perspectives) {
        const templateQuestions = PERSPECTIVE_TEMPLATES[p] || [];
        for (const q of templateQuestions) {
          if (questions.length >= AI_CONFIG.coach.maxQuestions) break;
          questions.push({
            id: uuidv4(),
            perspective: p,
            question: q,
          });
        }
        if (questions.length >= AI_CONFIG.coach.maxQuestions) break;
      }

      if (questions.length < AI_CONFIG.coach.maxQuestions && content.trim()) {
        const dynamicQuestions = await this.generateDynamicQuestions(
          content,
          perspectives,
          platform,
          AI_CONFIG.coach.maxQuestions - questions.length,
          traceId,
        );
        questions.push(...dynamicQuestions);
      }

      winstonLogger.info(
        `Generated ${questions.length} coach questions`,
        { traceId },
      );
      return questions.slice(0, AI_CONFIG.coach.maxQuestions);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      winstonLogger.error(`AI Coach generate questions failed: ${message}`, {
        traceId,
      });
      throw new InternalServerErrorException('Failed to generate questions');
    }
  }

  async optimizePrompt(
    data: AICoachOptimizeRequest,
    traceId: string,
  ): Promise<string> {
    try {
      const model = this.genAI.getGenerativeModel({
        model: AI_CONFIG.gemini.model,
        generationConfig: AI_CONFIG.coach.generationConfig,
      });

      const qaContext = data.questions
        .map((q) => {
          const answer = data.answers[q.id] || '';
          return `[${q.perspective}] Q: ${q.question}\nA: ${answer}`;
        })
        .join('\n\n');

      const prompt = `You are an expert prompt optimizer for an AI website module generator.

The user is building a web module for platform: ${data.platform}.

Original user input:
${data.originalContent}

Expert Q&A responses:
${qaContext}

Based on the original input and the expert Q&A, generate an optimized, comprehensive prompt that:
1. Incorporates all insights from the Q&A answers
2. Is specific and actionable for AI code generation
3. Maintains the user's original intent
4. Adds relevant technical and marketing details from the answers
5. Is written in the same language as the original input

Output ONLY the optimized prompt text, nothing else.`;

      const result = await model.generateContent(prompt);
      const optimizedPrompt = result.response.text();

      winstonLogger.info('Prompt optimization completed', { traceId });
      return optimizedPrompt;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      winstonLogger.error(`AI Coach optimize prompt failed: ${message}`, {
        traceId,
      });
      throw new InternalServerErrorException('Failed to optimize prompt');
    }
  }

  private async generateDynamicQuestions(
    content: string,
    perspectives: string[],
    platform: string,
    count: number,
    traceId: string,
  ): Promise<AICoachQuestion[]> {
    try {
      const model = this.genAI.getGenerativeModel({
        model: AI_CONFIG.gemini.model,
        generationConfig: AI_CONFIG.coach.generationConfig,
      });

      const prompt = `You are a Socratic questioning expert helping a user refine their website module requirements.

The user is building a module for platform: ${platform}
Expert perspectives needed: ${perspectives.join(', ')}

The user's current input describes what they want to build. Your job is to ask insightful follow-up questions that help them think deeper about their requirements.

Rules:
- Ask exactly ${count} questions
- Questions should be from the perspectives: ${perspectives.join(', ')}
- Use Socratic method: ask thought-provoking questions, NEVER give answers or suggestions
- Each question should help uncover a specific gap or opportunity
- Write questions in the same language as the user's input
- Output as JSON array: [{"perspective": "...", "question": "..."}]

User input to analyze:
${content}`;

      const result = await model.generateContent(prompt);
      const text = result.response.text();

      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (!jsonMatch) return [];

      const parsed = JSON.parse(jsonMatch[0]) as Array<{
        perspective: string;
        question: string;
      }>;
      return parsed.map((item) => ({
        id: uuidv4(),
        perspective: item.perspective,
        question: item.question,
      }));
    } catch (error) {
      winstonLogger.warn('Dynamic question generation failed, using templates only', {
        traceId,
      });
      void error;
      return [];
    }
  }
}
