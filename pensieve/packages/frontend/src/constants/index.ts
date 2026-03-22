import type { ModuleTemplate, GlobalStyles, ModuleTypeOption } from '@/types';

// --- Brand Colors ---

export const COLORS = {
  brand: {
    DEFAULT: '#B7947F',
    hover: '#C8A995',
    active: '#A3806B',
    light: '#E8D8CD',
  },
  accent: {
    orange: '#E9B88F',
    green: '#A9B79F',
    red: '#C98A8A',
  },
  surface: {
    light: {
      page: '#FFFBF7',
      card: '#FFFFFF',
    },
    dark: {
      page: '#1A1614',
      card: '#242019',
    },
  },
  text: {
    light: {
      primary: '#3D3630',
      secondary: '#6B635C',
      tertiary: '#9A928A',
    },
    dark: {
      primary: '#F5EDE6',
      secondary: '#A89E94',
      tertiary: '#6B635C',
    },
  },
  border: {
    light: '#F0EBE6',
    dark: '#332E28',
  },
} as const;

// --- Device Preview Widths ---

export const DEVICE_WIDTHS: Record<string, number> = {
  desktop: 1440,
  tablet: 768,
  mobile: 375,
};

// --- Default Global Styles ---

export const DEFAULT_GLOBAL_STYLES: GlobalStyles = {
  primaryColor: '#B7947F',
  fontFamily: 'Inter',
  buttonStyle: 'rounded',
  spacing: 'normal',
};

// --- Module Templates ---

export const MODULE_TEMPLATES: ModuleTemplate[] = [
  // 3C E-commerce (5)
  {
    id: 'ecom-hero-banner',
    name: 'Hero Banner',
    description: '全屏主视觉，大标题 + 副标题 + CTA + 产品渲染图',
    category: 'ecommerce',
    thumbnail: '/templates/hero-banner.svg',
    defaultPrompt:
      'Create a full-screen hero banner section for a 3C electronics product. Include a large headline, subtitle describing the key value proposition, a prominent CTA button, and space for a product hero image. Use a gradient background that transitions from dark to brand color. Make it responsive across desktop, tablet, and mobile.',
  },
  {
    id: 'ecom-feature-grid',
    name: 'Feature Grid',
    description: '核心卖点网格展示，图标 + 标题 + 描述，支持 3/4/6 栏',
    category: 'ecommerce',
    thumbnail: '/templates/feature-grid.svg',
    defaultPrompt:
      'Create a feature grid section showcasing 6 key selling points for a consumer electronics product. Each feature card should have an icon, title, and brief description. Use a 3-column grid on desktop, 2-column on tablet, and single column on mobile. Add subtle hover effects on each card.',
  },
  {
    id: 'ecom-specs-comparison',
    name: 'Specs Comparison',
    description: '产品参数对比表，支持与竞品横向对比',
    category: 'ecommerce',
    thumbnail: '/templates/specs-comparison.svg',
    defaultPrompt:
      'Create a product specification comparison table section. Compare our product against 2 competitors with key specs like battery life, weight, connectivity, and price. Highlight our advantages with brand-color accents. Include a "Winner" badge for categories where our product excels. Make the table horizontally scrollable on mobile.',
  },
  {
    id: 'ecom-social-proof',
    name: 'Social Proof',
    description: '用户评价/媒体背书轮播，星级评分 + 引用文案',
    category: 'ecommerce',
    thumbnail: '/templates/social-proof.svg',
    defaultPrompt:
      'Create a social proof section with a carousel of customer reviews and media endorsements. Each review card should include a star rating, customer quote, name, and verified buyer badge. Include a media logos bar showing press coverage from tech outlets. Add auto-scrolling with manual navigation dots.',
  },
  {
    id: 'ecom-cta-section',
    name: 'CTA Section',
    description: '底部转化区，限时优惠 + 价格展示 + 加购按钮',
    category: 'ecommerce',
    thumbnail: '/templates/cta-section.svg',
    defaultPrompt:
      'Create a conversion-focused CTA section at the bottom of a product page. Include a limited-time offer badge, original price with strikethrough, sale price prominently displayed, an "Add to Cart" button with brand gradient, and a countdown timer for the deal. Add trust indicators like free shipping and money-back guarantee.',
  },

  // Shopify (5)
  {
    id: 'shopify-hero-video',
    name: 'Shopify Hero with Video',
    description: '支持自动播放视频背景 + 叠加文案层',
    category: 'shopify',
    thumbnail: '/templates/shopify-hero-video.svg',
    defaultPrompt:
      'Create a Shopify-compatible hero section with an auto-playing background video. Overlay with a semi-transparent dark gradient, large headline text, a subtitle, and a CTA button. Include a fallback image for mobile. Structure as a Shopify 2.0 Section with customizable settings for video URL, text content, and button link.',
  },
  {
    id: 'shopify-product-story',
    name: 'Product Story',
    description: '品牌故事纵向滚动，图文交替 + 视差效果',
    category: 'shopify',
    thumbnail: '/templates/product-story.svg',
    defaultPrompt:
      'Create a brand storytelling section with alternating image-text blocks. Each block has a large image on one side and narrative text on the other, alternating left-right. Apply a subtle parallax scroll effect on images. Include 3-4 story chapters covering brand origin, mission, craftsmanship, and impact. Responsive with stacked layout on mobile.',
  },
  {
    id: 'shopify-trust-badges',
    name: 'Trust Badges',
    description: '认证/物流/售后承诺图标栏',
    category: 'shopify',
    thumbnail: '/templates/trust-badges.svg',
    defaultPrompt:
      'Create a trust badges bar section for a Shopify store. Display 4-5 badges in a horizontal row: Free Shipping, 30-Day Returns, Secure Payment, Certified Quality, and 24/7 Support. Each badge has an icon, title, and short description. Use a light background with subtle borders between badges. Stack into 2 columns on mobile.',
  },
  {
    id: 'shopify-faq',
    name: 'FAQ Accordion',
    description: '常见问题手风琴组件，SEO 友好',
    category: 'shopify',
    thumbnail: '/templates/faq-accordion.svg',
    defaultPrompt:
      'Create an FAQ accordion section optimized for SEO. Include 6-8 common questions about product, shipping, returns, and warranty. Use proper HTML structure with schema.org FAQ markup. Smooth expand/collapse animation. Include a "Still have questions? Contact us" CTA at the bottom. Clean minimal design with subtle dividers.',
  },
  {
    id: 'shopify-footer',
    name: 'Footer with Newsletter',
    description: '多列导航 + 邮件订阅 + 社交图标',
    category: 'shopify',
    thumbnail: '/templates/footer-newsletter.svg',
    defaultPrompt:
      'Create a comprehensive footer section for a Shopify store. Include 4 columns: Quick Links, Customer Service, About Us, and Newsletter Signup. The newsletter section has an email input with subscribe button. Bottom bar with copyright, payment icons, and social media links (Instagram, Facebook, Twitter, YouTube). Dark background with warm text colors.',
  },

  // KS Crowdfunding (5)
  {
    id: 'ks-campaign-hero',
    name: 'Campaign Hero',
    description: '众筹标题 + 视频 + 筹款进度条 + Backer 数',
    category: 'kickstarter',
    thumbnail: '/templates/ks-campaign-hero.svg',
    defaultPrompt:
      'Create a Kickstarter campaign hero section. Include campaign title, embedded video player, funding progress bar with percentage, amount raised vs goal, number of backers, and days remaining. Add a prominent "Back This Project" CTA button. Use an engaging layout with the video on the left and stats on the right on desktop, stacked on mobile.',
  },
  {
    id: 'ks-reward-tiers',
    name: 'Reward Tiers',
    description: '档位卡片展示，价格 + 描述 + 预计交付',
    category: 'kickstarter',
    thumbnail: '/templates/ks-reward-tiers.svg',
    defaultPrompt:
      'Create a reward tiers section for a crowdfunding campaign. Display 4 tier cards: Early Bird ($49), Standard ($69), Premium ($99), and Ultimate Bundle ($149). Each card shows the pledge amount, reward title, description, estimated delivery date, and number of backers claimed. Highlight the most popular tier. Include "Select Reward" buttons.',
  },
  {
    id: 'ks-timeline',
    name: 'Timeline / Roadmap',
    description: '项目里程碑时间线',
    category: 'kickstarter',
    thumbnail: '/templates/ks-timeline.svg',
    defaultPrompt:
      'Create a project timeline/roadmap section for a crowdfunding campaign. Show 6 milestones: Concept & Design, Prototype, Campaign Launch, Manufacturing, Quality Testing, and Shipping. Use a vertical timeline with alternating left-right cards on desktop, and a single column on mobile. Mark completed milestones with a check icon and current phase with a pulsing indicator.',
  },
  {
    id: 'ks-team',
    name: 'Team Introduction',
    description: '团队成员卡片网格',
    category: 'kickstarter',
    thumbnail: '/templates/ks-team.svg',
    defaultPrompt:
      'Create a team introduction section for a crowdfunding campaign. Display team member cards in a grid: CEO/Founder, CTO, Head of Design, and Hardware Engineer. Each card has a photo placeholder, name, title, brief bio, and LinkedIn link. Add a team story paragraph above the grid explaining the team\'s background and expertise.',
  },
  {
    id: 'ks-stretch-goals',
    name: 'Stretch Goals',
    description: '解锁目标进度展示',
    category: 'kickstarter',
    thumbnail: '/templates/ks-stretch-goals.svg',
    defaultPrompt:
      'Create a stretch goals section for a crowdfunding campaign. Show a horizontal progress bar with funding milestones at $50K, $100K, $200K, $500K, and $1M. Each milestone unlocks an additional feature or accessory. Already unlocked goals glow in brand color, upcoming goals are dimmed. Include descriptions of what each stretch goal unlocks.',
  },
];

// --- Platform Module Types ---

export const PLATFORM_MODULE_TYPES: ModuleTypeOption[] = [
  // General (independent site)
  { id: 'gen-header', name: 'Header / 导航栏', description: 'Logo + 导航链接 + CTA', platform: 'general', defaultPrompt: 'Create a responsive navigation header with logo, navigation links, and a CTA button. Include mobile hamburger menu.' },
  { id: 'gen-hero', name: 'Hero Banner', description: '全屏主视觉 + 标题 + CTA', platform: 'general', defaultPrompt: 'Create a full-screen hero banner with a large headline, subtitle, CTA button, and product image area.' },
  { id: 'gen-features', name: 'Feature Grid', description: '核心卖点网格展示', platform: 'general', defaultPrompt: 'Create a feature grid section showcasing 6 key selling points with icons, titles, and descriptions.' },
  { id: 'gen-specs', name: 'Product Specs', description: '产品参数展示 / 对比表', platform: 'general', defaultPrompt: 'Create a product specification table or comparison section highlighting key technical parameters.' },
  { id: 'gen-social', name: 'Social Proof', description: '用户评价 / 媒体背书', platform: 'general', defaultPrompt: 'Create a social proof section with customer reviews, star ratings, and media endorsement logos.' },
  { id: 'gen-about', name: 'About / 品牌故事', description: '品牌故事 + 图文交替', platform: 'general', defaultPrompt: 'Create an about/brand story section with alternating image-text blocks.' },
  { id: 'gen-cta', name: 'CTA Section', description: '底部转化区 + 价格 + 按钮', platform: 'general', defaultPrompt: 'Create a conversion-focused CTA section with pricing, offer badge, and purchase button.' },
  { id: 'gen-faq', name: 'FAQ', description: '常见问题手风琴', platform: 'general', defaultPrompt: 'Create an FAQ accordion section with 6-8 common questions and smooth expand/collapse.' },
  { id: 'gen-footer', name: 'Footer', description: '底部导航 + 联系方式 + 社交', platform: 'general', defaultPrompt: 'Create a footer with navigation columns, contact info, social links, and copyright.' },

  // Shopify
  { id: 'sp-header', name: 'Shopify Header', description: '店铺导航 + 购物车 + 搜索', platform: 'shopify', defaultPrompt: 'Create a Shopify 2.0 compatible header section with logo, navigation menu, search, account, and cart icons.' },
  { id: 'sp-hero', name: 'Hero with Video', description: '视频背景 + 叠加文案', platform: 'shopify', defaultPrompt: 'Create a Shopify-compatible hero section with auto-playing background video, overlay text, and CTA button.' },
  { id: 'sp-product', name: 'Product Showcase', description: '产品展示 + 加购按钮', platform: 'shopify', defaultPrompt: 'Create a Shopify product showcase section with image gallery, product info, variant selector, and Add to Cart button.' },
  { id: 'sp-story', name: 'Product Story', description: '品牌故事 + 视差滚动', platform: 'shopify', defaultPrompt: 'Create a brand storytelling section with alternating image-text blocks and subtle parallax scroll effect.' },
  { id: 'sp-reviews', name: 'Reviews', description: '用户评价 + 星级评分', platform: 'shopify', defaultPrompt: 'Create a customer reviews section with star ratings, review cards, and verified buyer badges.' },
  { id: 'sp-trust', name: 'Trust Badges', description: '认证 / 物流 / 售后承诺', platform: 'shopify', defaultPrompt: 'Create a trust badges bar with icons for free shipping, returns, secure payment, and quality guarantee.' },
  { id: 'sp-faq', name: 'FAQ Accordion', description: 'SEO 友好的常见问题', platform: 'shopify', defaultPrompt: 'Create an FAQ accordion section with schema.org FAQ markup for SEO, smooth animations.' },
  { id: 'sp-footer', name: 'Footer + Newsletter', description: '多列导航 + 邮件订阅', platform: 'shopify', defaultPrompt: 'Create a Shopify footer with navigation columns, newsletter signup, payment icons, and social links.' },

  // Kickstarter
  { id: 'ks-hero', name: 'Campaign Hero', description: '众筹标题 + 视频 + 进度条', platform: 'kickstarter', defaultPrompt: 'Create a Kickstarter campaign hero with title, embedded video, funding progress bar, backer count, and days remaining.' },
  { id: 'ks-intro', name: 'Product Introduction', description: '产品介绍 + 核心卖点', platform: 'kickstarter', defaultPrompt: 'Create a product introduction section highlighting the problem being solved and the solution, with images.' },
  { id: 'ks-features', name: 'Feature Highlights', description: '功能亮点详细展示', platform: 'kickstarter', defaultPrompt: 'Create a detailed feature highlights section with large images, descriptions, and technical specifications.' },
  { id: 'ks-rewards', name: 'Reward Tiers', description: '档位卡片 + 价格 + 预计交付', platform: 'kickstarter', defaultPrompt: 'Create reward tier cards with pledge amounts, reward descriptions, estimated delivery, and backer counts.' },
  { id: 'ks-timeline', name: 'Timeline / Roadmap', description: '项目里程碑时间线', platform: 'kickstarter', defaultPrompt: 'Create a project timeline/roadmap with milestones from concept to shipping, with current phase indicator.' },
  { id: 'ks-team', name: 'Team Introduction', description: '团队成员卡片', platform: 'kickstarter', defaultPrompt: 'Create a team introduction section with member cards showing photos, names, titles, and brief bios.' },
  { id: 'ks-stretch', name: 'Stretch Goals', description: '解锁目标进度', platform: 'kickstarter', defaultPrompt: 'Create a stretch goals section with a progress bar and milestone cards that unlock additional features.' },
  { id: 'ks-faq', name: 'FAQ', description: '众筹常见问题', platform: 'kickstarter', defaultPrompt: 'Create an FAQ section addressing common crowdfunding questions about shipping, warranty, and timeline.' },
];

export function getModuleTypesForPlatform(platform: string): ModuleTypeOption[] {
  return PLATFORM_MODULE_TYPES.filter((t) => t.platform === platform || t.platform === 'general');
}

// --- Storage Keys ---

export const STORAGE_KEYS = {
  PROJECTS: 'pensieve_projects',
  FAB_LIBRARIES: 'pensieve_fab_libraries',
  THEME: 'pensieve_theme',
  GLOBAL_STYLES: 'pensieve_global_styles',
  MODULE_LIBRARY: (projectId: string) => `pensieve_module_library_${projectId}`,
} as const;

// --- WebSocket Events ---

export const WS_EVENTS = {
  MODULE_GENERATE: 'module:generate',
  MODULE_PROGRESS: 'module:progress',
  MODULE_COMPLETE: 'module:complete',
  MODULE_ERROR: 'module:error',
  MODULE_CANCEL: 'module:cancel',
  EXPORT_START: 'export:start',
  EXPORT_PROGRESS: 'export:progress',
  EXPORT_COMPLETE: 'export:complete',
  EXPORT_ERROR: 'export:error',
  HEARTBEAT: 'heartbeat',
} as const;

// --- API Endpoints ---

export const API = {
  AUTH_VERIFY: '/api/auth/verify-slider',
  FAB_PARSE: '/api/fab/parse',
  COACH_QUESTIONS: '/api/ai-coach/generate-questions',
  COACH_OPTIMIZE: '/api/ai-coach/optimize-prompt',
  HEALTH: '/health',
} as const;

// --- Animation Durations ---

export const ANIMATION = {
  LIGHT: 200,
  HEAVY: 300,
  EASING: 'ease-out',
} as const;

// --- AI Coach Perspectives ---

export const COACH_PERSPECTIVES = [
  {
    id: 'marketing',
    name: '营销转化专家',
    icon: 'ChartBarIcon',
  },
  {
    id: 'uiux',
    name: 'UIUX 设计专家',
    icon: 'SwatchIcon',
  },
  {
    id: 'shopify',
    name: 'Shopify 建站专家',
    icon: 'ShoppingBagIcon',
  },
  {
    id: 'compliance',
    name: '出海合规专家',
    icon: 'ShieldCheckIcon',
  },
  {
    id: 'kickstarter',
    name: 'KS 众筹专家',
    icon: 'RocketLaunchIcon',
  },
] as const;
