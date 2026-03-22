import { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Sparkles, Monitor, Download, Check, ArrowRight } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/utils/cn';

const features = [
  {
    icon: FileText,
    title: 'FAB 智能解析',
    description: '一键导入营销文档，自动生成结构化信息库',
    color: '#B7947F',
  },
  {
    icon: Sparkles,
    title: 'AI 模块生成',
    description: '描述需求即可生成专业级页面模块',
    color: '#E9B88F',
  },
  {
    icon: Monitor,
    title: '多端响应式',
    description: 'PC、平板、移动端完美适配',
    color: '#A9B79F',
  },
  {
    icon: Download,
    title: '一键导出',
    description: '导出可直接部署的完整代码包',
    color: '#C98A8A',
  },
];

export default function SliderAuth() {
  const navigate = useNavigate();
  const verify = useAuthStore((s) => s.verify);

  const [isDragging, setIsDragging] = useState(false);
  const [sliderX, setSliderX] = useState(0);
  const [verified, setVerified] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef({ x: 0, time: 0 });
  const trailRef = useRef<Array<{ x: number; y: number; t: number }>>([]);
  const maxDistance = 480;

  const getTrackLeft = useCallback(() => {
    if (!trackRef.current) return 0;
    return trackRef.current.getBoundingClientRect().left;
  }, []);

  const handleDragStart = useCallback(
    (clientX: number) => {
      if (verified) return;
      const trackLeft = getTrackLeft();
      const handleRight = trackLeft + sliderX + 120;
      if (clientX < trackLeft + sliderX || clientX > handleRight + 16) return;
      setIsDragging(true);
      dragStartRef.current = { x: clientX - sliderX, time: Date.now() };
    },
    [verified, sliderX, getTrackLeft]
  );

  const handleDragMove = useCallback(
    (clientX: number, clientY?: number) => {
      if (!isDragging || verified) return;
      const delta = clientX - dragStartRef.current.x;
      const clamped = Math.max(0, Math.min(delta, maxDistance));
      setSliderX(clamped);
      trailRef.current.push({ x: clientX, y: clientY ?? 0, t: Date.now() });
    },
    [isDragging, verified]
  );

  const handleDragEnd = useCallback(async () => {
    if (!isDragging || verified) return;
    setIsDragging(false);

    const elapsed = Date.now() - dragStartRef.current.time;
    const reachedEnd = sliderX >= maxDistance - 10;
    const humanLike = elapsed > 500;

    if (reachedEnd && humanLike) {
      setVerified(true);
      try {
        await verify({
          distance: sliderX,
          duration: elapsed,
          timestamp: dragStartRef.current.time,
          trail: trailRef.current,
        });
      } catch {
        /* proceed for demo */
      }
      setTimeout(() => {
        setFadeOut(true);
        setTimeout(() => navigate('/home'), 500);
      }, 600);
    } else {
      setSliderX(0);
      trailRef.current = [];
    }
  }, [isDragging, sliderX, verified, verify, navigate]);

  return (
    <div
      className={cn(
        'relative flex min-h-screen flex-col items-center justify-center px-6 transition-opacity duration-500',
        fadeOut && 'opacity-0'
      )}
      style={{ background: '#FFFBF7' }}
      onMouseMove={(e) => handleDragMove(e.clientX, e.clientY)}
      onMouseUp={handleDragEnd}
      onMouseLeave={handleDragEnd}
      onTouchMove={(e) => handleDragMove(e.touches[0].clientX, e.touches[0].clientY)}
      onTouchEnd={handleDragEnd}
    >
      {/* Decorative gradient orbs */}
      <div
        className="pointer-events-none absolute left-[-10%] top-[-15%] h-[600px] w-[600px] rounded-full opacity-30 blur-[120px]"
        style={{ background: '#B7947F' }}
      />
      <div
        className="pointer-events-none absolute bottom-[-10%] right-[-5%] h-[500px] w-[500px] rounded-full opacity-20 blur-[100px]"
        style={{ background: '#E9B88F' }}
      />
      <div
        className="pointer-events-none absolute bottom-[20%] left-[15%] h-[300px] w-[300px] rounded-full opacity-15 blur-[80px]"
        style={{ background: '#A9B79F' }}
      />

      <div className="relative z-10 flex w-full max-w-[720px] flex-col items-center">
        {/* Logo: Tool name + Codename */}
        <div className="flex flex-col items-center">
          <h1
            className="font-display text-[42px] font-extrabold tracking-tight"
            style={{
              background: 'linear-gradient(135deg, #A3806B 0%, #B7947F 30%, #E9B88F 60%, #C8A995 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              filter: 'drop-shadow(0 2px 6px rgba(183, 148, 127, 0.35))',
            }}
          >
            Design Web Tool
          </h1>
          <p
            className="mt-1 text-lg font-medium tracking-[0.2em]"
            style={{ color: '#9A928A' }}
          >
            — Pensieve —
          </p>
        </div>

        <p className="mt-5 text-center text-[15px]" style={{ color: '#6B635C' }}>
          AI 驱动的出海 3C 智能建站工具
        </p>

        {/* Feature cards */}
        <div className="mt-10 grid w-full grid-cols-2 gap-4">
          {features.map((f) => (
            <div
              key={f.title}
              className="group rounded-2xl border bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              style={{ borderColor: '#F0EBE6' }}
            >
              <div
                className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl"
                style={{ backgroundColor: `${f.color}15` }}
              >
                <f.icon className="h-[18px] w-[18px]" style={{ color: f.color }} />
              </div>
              <h3 className="text-sm font-semibold" style={{ color: '#3D3630' }}>
                {f.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed" style={{ color: '#9A928A' }}>
                {f.description}
              </p>
            </div>
          ))}
        </div>

        {/* Slider verification */}
        <div className="mt-12 w-full max-w-[600px]">
          <div
            ref={trackRef}
            className="relative flex h-14 items-center overflow-hidden rounded-full"
            style={{
              background: 'linear-gradient(90deg, #B7947F 0%, #E9B88F 100%)',
              boxShadow: '0 4px 20px rgba(183, 148, 127, 0.35), inset 0 1px 0 rgba(255,255,255,0.2)',
            }}
          >
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm font-medium text-white/90 select-none">
              {verified ? '✓ 验证成功' : '滑动进入 Pensieve →'}
            </span>
            <div
              className={cn(
                'relative z-10 flex h-[48px] w-[120px] items-center justify-center rounded-full shadow-lg transition-colors duration-200',
                isDragging ? 'cursor-grabbing' : 'cursor-grab',
                verified ? 'bg-accent-green' : 'bg-white'
              )}
              style={{
                transform: `translateX(${sliderX + 3}px)`,
                transition: isDragging ? 'none' : 'transform 0.3s ease-out',
                boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
              }}
              onMouseDown={(e) => {
                e.preventDefault();
                handleDragStart(e.clientX);
              }}
              onTouchStart={(e) => handleDragStart(e.touches[0].clientX)}
            >
              {verified ? (
                <Check className="h-5 w-5 text-white" />
              ) : (
                <ArrowRight className="h-5 w-5" style={{ color: '#B7947F' }} />
              )}
            </div>
          </div>
        </div>

        {/* Bottom tagline */}
        <p className="mt-6 text-xs" style={{ color: '#C8A995' }}>
          Shopify · Kickstarter · 独立站 — 出海 3C 品牌的智能建站伙伴
        </p>
      </div>
    </div>
  );
}
