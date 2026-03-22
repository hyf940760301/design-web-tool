export type Platform = 'shopify' | 'kickstarter' | 'general';
export type DeviceMode = 'desktop' | 'tablet' | 'mobile';
export type ViewMode = 'edit' | 'preview';
export type AnimationType = 'none' | 'fade-in' | 'slide-up' | 'scale';
export type ThemeMode = 'light' | 'dark';

export interface GlobalStyles {
  primaryColor: string;
  fontFamily: string;
  buttonStyle: string;
  spacing: string;
}

export interface Project {
  id: string;
  name: string;
  platform: Platform;
  pages: Page[];
  createdAt: string;
  updatedAt: string;
  globalStyles: GlobalStyles;
}

export interface Page {
  id: string;
  name: string;
  route: string;
  modules: PageModule[];
}

export interface PageModule {
  id: string;
  name: string;
  type: string;
  code: string;
  visible: boolean;
  order: number;
  createdAt: string;
  properties: ModuleProperties;
  prompt?: string;
  styles?: Record<string, string>;
}

export type Module = PageModule;

export interface ModuleProperties {
  text?: {
    title?: string;
    subtitle?: string;
    body?: string;
    ctaText?: string;
  };
  colors?: {
    background?: string;
    text?: string;
    button?: string;
  };
  spacing?: {
    paddingTop?: number;
    paddingRight?: number;
    paddingBottom?: number;
    paddingLeft?: number;
    marginTop?: number;
    marginRight?: number;
    marginBottom?: number;
    marginLeft?: number;
  };
  image?: {
    src?: string;
    alt?: string;
  };
  button?: {
    text?: string;
    color?: string;
    borderRadius?: number;
    link?: string;
  };
  animation?: {
    type?: AnimationType;
    duration?: number;
  };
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

export interface BrandHouse {
  productName: string;
  positioning: string;
  slogan: string;
  competitors: CompetitorComparison[];
  kspGroups: KSPGroup[];
  rtbList: RTBItem[];
}

export interface CompetitorComparison {
  name: string;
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

export interface SellingPoint {
  rank: number;
  point: string;
  coreArgument: string;
  userPainPoint: string;
  differentiation: string;
  differentiationReason: string;
  demand: string;
  demandReason: string;
  data: string;
  dataReason: string;
  overall: string;
  type: string;
  vocFrequency: string;
}

export interface CoreAdvantage {
  index: number;
  advantage: string;
  detail: string;
  competitorComparison: string;
}

export interface ModuleTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  thumbnail?: string;
  defaultPrompt?: string;
  promptTemplate?: string;
}

export type DevicePreview = DeviceMode;
export type EditorMode = ViewMode;

export interface ModuleTypeOption {
  id: string;
  name: string;
  description: string;
  platform: Platform | 'general';
  defaultPrompt: string;
}

export interface SavedModule {
  id: string;
  name: string;
  code: string;
  thumbnail?: string;
  createdAt: string;
}

export interface GenerationProgress {
  step: number;
  totalSteps: number;
  stepName: string;
  subSteps: SubStep[];
}

export interface SubStep {
  name: string;
  status: 'pending' | 'in_progress' | 'completed';
  progress?: number;
}

export interface FABInsertItem {
  id: string;
  libraryId: string;
  type: 'copy' | 'selling_point' | 'advantage' | 'ksp';
  title: string;
  content: string;
  language?: string;
}

export interface ModuleGeneratePayload {
  taskId: string;
  prompt: string;
  platform: Platform;
  globalStyles?: GlobalStyles;
  fabContext?: string;
  tags?: string[];
}

export interface ExportPayload {
  taskId: string;
  project: Project;
  exportType: 'standard' | 'shopify';
}

export interface QuickTag {
  id: string;
  label: string;
  value: string;
}

export interface QuickTagGroup {
  id: string;
  label: string;
  tags: QuickTag[];
}

export interface CoachPerspective {
  id: string;
  name: string;
  description: string;
}

export interface CoachQuestion {
  id: string;
  perspective: string;
  question: string;
  answer: string;
}

export interface FABContentTag {
  id: string;
  libraryId: string;
  type: 'copywriting' | 'selling-point' | 'advantage' | 'ksp';
  title: string;
  content: string;
}

export interface GenerationStep {
  id: number;
  title: string;
  status: 'pending' | 'in-progress' | 'completed';
  subSteps: GenerationSubStep[];
}

export interface GenerationSubStep {
  label: string;
  status: 'pending' | 'in-progress' | 'completed';
  progress?: number;
  detail?: string;
}
