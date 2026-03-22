export interface FABCoreItem {
  featureCategory: string;
  featureSubCategory: string;
  technology: string;
  specs: string;
  advantage: string;
  advantageGrade: 'S' | 'A' | 'B' | 'C';
  benefits: string;
  priorityLevel: 'P0' | 'P1' | 'P2' | 'P3';
  priorityNote: string;
}

export interface CompetitorComparison {
  competitor: string;
  comparison: string;
}

export interface KSPGroup {
  index: number;
  title: string;
  description: string;
  userPainPoint: string;
  competitorWeakness: string;
  vocEvidence: string;
  targetAudience: {
    group: string;
    persona: string;
    scenario: string;
    painPoint: string;
    conversionMotivation: string;
    conversionConcern: string;
    reasonsToBelieve: string;
  };
}

export interface RTBItem {
  type: string;
  content: string;
}

export interface BrandHouse {
  productName: string;
  positioning: string;
  slogan: string;
  competitors: CompetitorComparison[];
  kspGroups: KSPGroup[];
  rtbList: RTBItem[];
}

export interface SellingPoint {
  rank: number;
  title: string;
  coreArgument: string;
  userPainPoint: string;
  differentiationScore: number;
  differentiationReason: string;
  demandScore: number;
  demandReason: string;
  dataScore: number;
  dataReason: string;
  overallScore: number;
  type: string;
  vocFrequency: string;
}

export interface CoreAdvantage {
  index: number;
  title: string;
  description: string;
  competitorComparison: string;
}

export interface FABLibrary {
  id: string;
  fileName: string;
  createdAt: string;
  productName: string;
  fabCore: FABCoreItem[];
  brandHouse: BrandHouse;
  sellingPoints: SellingPoint[];
  coreAdvantages: CoreAdvantage[];
}

export interface ModuleGenerateRequest {
  taskId: string;
  prompt: string;
  platform: 'shopify' | 'kickstarter' | 'general';
  globalStyles?: Record<string, string>;
  fabContext?: string;
  tags?: string[];
}

export interface ExportRequest {
  taskId: string;
  projectData: Record<string, unknown>;
  exportType: 'standard' | 'shopify';
}

export interface AICoachRequest {
  content: string;
  perspective: string;
  platform: string;
}

export interface GenerateProgressEvent {
  taskId: string;
  step: number;
  totalSteps: number;
  stepName: string;
  subSteps: SubStepProgress[];
}

export interface SubStepProgress {
  name: string;
  status: 'pending' | 'in_progress' | 'completed';
  progress?: number;
}

export interface GenerateCompleteEvent {
  taskId: string;
  code: string;
  metadata: {
    platform: string;
    generatedAt: string;
    tokensUsed?: number;
  };
}

export interface GenerateErrorEvent {
  taskId: string;
  error: string;
  code: string;
}

export interface ExportProgressEvent {
  taskId: string;
  step: string;
  progress: number;
}

export interface ExportCompleteEvent {
  taskId: string;
  zipBuffer: Buffer;
  fileName: string;
}

export interface SliderVerifyRequest {
  distance: number;
  duration: number;
  timestamp: number;
}

export interface SliderVerifyResponse {
  token: string;
  expiresIn: number;
}

export interface AICoachQuestion {
  id: string;
  perspective: string;
  question: string;
}

export interface AICoachOptimizeRequest {
  originalContent: string;
  questions: AICoachQuestion[];
  answers: Record<string, string>;
  platform: string;
}

export interface AICoachOptimizeResponse {
  optimizedPrompt: string;
}
