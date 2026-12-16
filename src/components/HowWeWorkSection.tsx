import React, { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import {
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Hammer,
  Lightbulb,
  PhoneCall,
  Wrench,
} from 'lucide-react';

interface WorkStep {
  num: string;
  tag: string;
  title: string;
  description: string;
  deliverable: string;
  imageSrc: string;
  imageAlt: string;
  icon: React.ComponentType<{ className?: string }>;
  tilt: number;
  desktopRange: [number, number];
  mobileRange: [number, number];
}

const WORK_STEPS: WorkStep[] = [
  {
    num: '01',
    tag: 'First Contact',
    title: 'Hop on a Call or Offline Meet',
    description:
      'We start with a quick call or schedule an in-person visit to your campus, café, or office to see how your team operates day to day.',
    deliverable: 'Intro call or on-site walkthrough',
    imageSrc: 'images/campus-courtyard.webp',
    imageAlt: 'On-site campus and business walkthrough',
    icon: PhoneCall,
    tilt: 8,
    desktopRange: [0.18, 0.31],
    mobileRange: [0.16, 0.28],
  },
  {
    num: '02',
    tag: 'Discovery',
    title: 'Get Requirements & Understand the Problem',
    description:
      'We listen closely and map your real bottlenecks—manual attendance, billing queues, fee chasing, or disconnected devices—before planning a build.',
    deliverable: 'Clear problem & workflow map',
    imageSrc: 'images/hero-campus-bg.webp',
    imageAlt: 'Mapping workflows and operational bottlenecks',
    icon: ClipboardList,
    tilt: -7,
    desktopRange: [0.31, 0.44],
    mobileRange: [0.28, 0.41],
  },
  {
    num: '03',
    tag: 'Blueprint',
    title: 'Suggest Tailored Solutions',
    description:
      'We propose the right combination of cloud software, user portals, and RFID/biometric hardware tailored to your exact space and budget.',
    deliverable: 'Solution proposal & rollout plan',
    imageSrc: 'images/products/erp-bg.webp',
    imageAlt: 'Tailored ERP software and portal architecture',
    icon: Lightbulb,
    tilt: 7,
    desktopRange: [0.44, 0.57],
    mobileRange: [0.41, 0.54],
  },
  {
    num: '04',
    tag: 'Confirmation & Build',
    title: 'Confirm & Begin Building',
    description:
      'Once we receive your confirmation, our engineers start building your software and configuring your edge hardware with transparent progress updates.',
    deliverable: 'Working software & configured hardware',
    imageSrc: 'images/products/pos-bg.webp',
    imageAlt: 'Engineering POS billing and cloud systems',
    icon: Hammer,
    tilt: -6.5,
    desktopRange: [0.57, 0.7],
    mobileRange: [0.54, 0.67],
  },
  {
    num: '05',
    tag: 'Go Live',
    title: 'Schedule Completion Meet & Installation',
    description:
      'Upon completion, we schedule a final review meet, handle the full on-site or remote installation, and train your staff so launch day feels effortless.',
    deliverable: 'Live installation & team onboarding',
    imageSrc: 'images/products/biometric-product.jpg',
    imageAlt: 'On-site biometric and RFID hardware installation',
    icon: CalendarCheck,
    tilt: 6.5,
    desktopRange: [0.7, 0.83],
    mobileRange: [0.67, 0.8],
  },
  {
    num: '06',
    tag: 'Refinement',
    title: 'Take Corrections & Fine-Tune',
    description:
      'After you start using the system, we gather your feedback, make any needed corrections or tweaks quickly, and stay with you for ongoing support.',
    deliverable: 'Polished system & dedicated support',
    imageSrc: 'images/elldo-surface.webp',
    imageAlt: 'Continuous refinement and dedicated support',
    icon: Wrench,
    tilt: -6,
    desktopRange: [0.83, 0.96],
    mobileRange: [0.8, 0.94],
  },
];

const TITLE_LINES = [
  { text: 'HOW', accent: true },
  { text: 'WE', accent: false },
  { text: 'WORK ?', accent: false },
];

const TOTAL_LETTERS = TITLE_LINES.reduce(
  (sum, line) => sum + line.text.replace(/\s+/g, '').length,
  0
);

interface JumpingLetterProps {
  char: string;
  index: number;
  accent: boolean;
  progress: MotionValue<number>;
  reducedMotion: boolean | null;
}

const JumpingLetter: React.FC<JumpingLetterProps> = ({
  char,
  index,
  accent,
  progress,
  reducedMotion,
}) => {
  // Starts only after entering the sticky section (scrollYProgress > 0)
  const start = 0.01 + (index / TOTAL_LETTERS) * 0.1;
  const peak = start + 0.025;
  const land = start + 0.055;

  const y = useTransform(
    progress,
    [start, peak, land],
    reducedMotion ? [0, 0, 0] : [56, -14, 0]
  );
  const opacity = useTransform(
    progress,
    [start, start + 0.018, land],
    reducedMotion ? [1, 1, 1] : [0, 1, 1]
  );
  const scale = useTransform(
    progress,
    [start, peak, land],
    reducedMotion ? [1, 1, 1] : [0.68, 1.12, 1]
  );
  const rotate = useTransform(
    progress,
    [start, peak, land],
    reducedMotion
      ? [0, 0, 0]
      : [index % 2 === 0 ? -10 : 10, index % 2 === 0 ? 4 : -4, 0]
  );

  if (char === ' ') {
    return <span className="inline-block w-[0.28em]" aria-hidden="true" />;
  }

  return (
    <motion.span
      style={{ y, opacity, scale, rotate }}
      className={`inline-block origin-bottom ${
        accent ? 'text-[#789575]' : 'text-[#E5E8CE]'
      }`}
    >
      {char}
    </motion.span>
  );
};

interface TiltedCardProps {
  step: WorkStep;
  progress: MotionValue<number>;
  reducedMotion: boolean | null;
  variant: 'mobile' | 'desktop';
}

const TiltedStepCard: React.FC<TiltedCardProps> = ({
  step,
  progress,
  reducedMotion,
  variant,
}) => {
  const Icon = step.icon;
  const [start, end] =
    variant === 'mobile' ? step.mobileRange : step.desktopRange;

  const rotate = useTransform(
    progress,
    [start, end],
    reducedMotion ? [0, 0] : [step.tilt, 0]
  );
  const y = useTransform(
    progress,
    [start, end],
    reducedMotion ? [0, 0] : [28, 0]
  );
  const scale = useTransform(
    progress,
    [start, end],
    reducedMotion ? [1, 1] : [0.94, 1]
  );
  const opacity = useTransform(
    progress,
    [start, Math.min(start + 0.05, end)],
    reducedMotion ? [1, 1] : [0.35, 1]
  );

  const sizeClass =
    variant === 'mobile'
      ? 'w-[88vw] h-[calc(100svh-7.5rem)] min-h-[430px] max-h-[620px]'
      : 'w-[26vw] min-w-[310px] max-w-[390px] h-[calc(100svh-8.5rem)] min-h-[520px] max-h-[780px]';

  return (
    <motion.article
      style={{ rotate, y, scale, opacity }}
      className={`relative ${sizeClass} shrink-0 rounded-2xl border border-[#E5E8CE]/20 bg-[#243023] overflow-hidden flex flex-col justify-between shadow-[0_26px_60px_rgba(0,0,0,0.42)]`}
    >
      {/* 4 corner rivets */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-3 left-3 z-20 w-2 h-2 rounded-full border border-[#E5E8CE]/45 bg-[#1E261D]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-3 right-3 z-20 w-2 h-2 rounded-full border border-[#E5E8CE]/45 bg-[#1E261D]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 left-3 z-20 w-2 h-2 rounded-full border border-[#E5E8CE]/45 bg-[#1E261D]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 right-3 z-20 w-2 h-2 rounded-full border border-[#E5E8CE]/45 bg-[#1E261D]"
      />

      {/* Top Visual Image */}
      <div className="relative h-[42%] w-full overflow-hidden border-b border-[#E5E8CE]/12">
        <img
          src={step.imageSrc}
          alt={step.imageAlt}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#243023] via-[#1E261D]/45 to-transparent"
        />

        {/* Step Number + Tag overlaid on image bottom */}
        <div className="absolute bottom-3 left-5 right-5 flex items-end justify-between gap-3">
          <span className="font-poster-block text-5xl xl:text-6xl leading-none tracking-[-0.02em] text-[#E5E8CE] tabular-nums drop-shadow">
            {step.num}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1E261D]/85 border border-[#789575]/45 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E5E8CE] backdrop-blur-sm">
            <Icon className="w-3.5 h-3.5 text-[#789575]" />
            <span>{step.tag}</span>
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex-1 p-5 sm:p-6 xl:p-7 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          <h3 className="font-hero-display text-xl xl:text-2xl font-semibold tracking-tight text-[#E5E8CE] leading-snug">
            {step.title}
          </h3>
          <p className="text-sm text-[#E5E8CE]/75 leading-relaxed">
            {step.description}
          </p>
        </div>

        <div className="pt-3 border-t border-[#E5E8CE]/12 flex items-center gap-2 text-xs font-medium text-[#789575]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{step.deliverable}</span>
        </div>
      </div>
    </motion.article>
  );
};

export const HowWeWorkSection: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const mobileSectionRef = useRef<HTMLElement>(null);
  const desktopSectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress: mobileProgress } = useScroll({
    target: mobileSectionRef,
    offset: ['start start', 'end end'],
  });

  const { scrollYProgress: desktopProgress } = useScroll({
    target: desktopSectionRef,
    offset: ['start start', 'end end'],
  });

  // Mobile (<lg): 88vw cards + 6vw gaps -> each card lands centered at 6vw..94vw
  const mobileTrackX = useTransform(
    mobileProgress,
    [0, 0.16, 0.28, 0.41, 0.54, 0.67, 0.8, 0.94],
    prefersReducedMotion
      ? ['-570vw', '-570vw', '-570vw', '-570vw', '-570vw', '-570vw', '-570vw', '-570vw']
      : ['0vw', '0vw', '-100vw', '-194vw', '-288vw', '-382vw', '-476vw', '-570vw']
  );

  const mobileTitleOpacity = useTransform(
    mobileProgress,
    [0.16, 0.27],
    prefersReducedMotion ? [0, 0] : [1, 0]
  );

  // Desktop (lg+): 100vw centered title -> slides left while 26vw tall cards glide across
  const desktopTrackX = useTransform(
    desktopProgress,
    [0, 0.18, 0.31, 0.44, 0.57, 0.7, 0.83, 0.96],
    prefersReducedMotion
      ? ['-176vw', '-176vw', '-176vw', '-176vw', '-176vw', '-176vw', '-176vw', '-176vw']
      : ['0vw', '0vw', '-36vw', '-64vw', '-92vw', '-120vw', '-148vw', '-176vw']
  );

  const desktopTitleInnerX = useTransform(
    desktopProgress,
    [0.18, 0.31],
    prefersReducedMotion ? ['0vw', '0vw'] : ['0vw', '10vw']
  );

  const desktopTitleOpacity = useTransform(
    desktopProgress,
    [0.36, 0.58],
    prefersReducedMotion ? [0, 0] : [1, 0]
  );

  const renderJumpingTitle = (
    progress: MotionValue<number>,
    sizeClass: string
  ) => {
    let globalIdx = 0;
    return (
      <h2
        className={`font-poster-block uppercase leading-[0.86] tracking-[-0.02em] ${sizeClass} text-left select-none`}
      >
        {TITLE_LINES.map((line) => (
          <span key={line.text} className="block">
            {line.text.split('').map((char, idx) => {
              const currentIdx = char === ' ' ? globalIdx : globalIdx++;
              return (
                <JumpingLetter
                  key={`${line.text}-${idx}`}
                  char={char}
                  index={currentIdx}
                  accent={line.accent}
                  progress={progress}
                  reducedMotion={prefersReducedMotion}
                />
              );
            })}
          </span>
        ))}
      </h2>
    );
  };

  return (
    <>
      {/* MOBILE / TABLET (<lg): Sticky Scroll-Driven Horizontal Choreography */}
      <section
        ref={mobileSectionRef}
        id="how-we-work"
        className="lg:hidden relative w-full h-[460svh] bg-[#1E261D] text-[#E5E8CE] border-t border-[#E5E8CE]/10"
      >
        <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-center pt-16 pb-4">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[320px] rounded-full bg-[#789575]/10 blur-[110px]"
          />

          <motion.div
            style={{ x: mobileTrackX }}
            className="relative z-10 flex items-center will-change-transform"
          >
            {/* 100vw Centered Title Slot */}
            <motion.div
              style={{ opacity: mobileTitleOpacity }}
              className="w-[100vw] shrink-0 flex items-center justify-center px-6"
            >
              {renderJumpingTitle(mobileProgress, 'text-[22vw] sm:text-[16vw]')}
            </motion.div>

            {/* 6 Screen-Fitting Horizontal Cards (88vw + 6vw gap) */}
            <div className="flex items-center gap-[6vw] pl-[6vw] pr-[6vw]">
              {WORK_STEPS.map((step) => (
                <TiltedStepCard
                  key={step.num}
                  step={step}
                  progress={mobileProgress}
                  reducedMotion={prefersReducedMotion}
                  variant="mobile"
                />
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* DESKTOP (lg+): Sticky Scroll-Driven Horizontal Choreography */}
      <section
        ref={desktopSectionRef}
        id="how-we-work-desktop"
        className="hidden lg:block relative w-full h-[460svh] bg-[#1E261D] text-[#E5E8CE] border-t border-[#E5E8CE]/10"
      >
        <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-center pt-16 pb-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[420px] rounded-full bg-[#789575]/10 blur-[130px]"
          />

          <motion.div
            style={{ x: desktopTrackX }}
            className="relative z-10 flex items-center will-change-transform"
          >
            {/* 100vw Centered Title Slot */}
            <motion.div
              style={{ x: desktopTitleInnerX, opacity: desktopTitleOpacity }}
              className="w-[100vw] shrink-0 flex items-center justify-center px-8"
            >
              {renderJumpingTitle(desktopProgress, 'text-[min(14vw,172px)]')}
            </motion.div>

            {/* 6 Tall Tilted-to-Straight Cards */}
            <div className="flex items-center gap-6 pr-16">
              {WORK_STEPS.map((step) => (
                <TiltedStepCard
                  key={step.num}
                  step={step}
                  progress={desktopProgress}
                  reducedMotion={prefersReducedMotion}
                  variant="desktop"
                />
              ))}
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
};
