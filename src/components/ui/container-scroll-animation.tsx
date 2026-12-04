import React, { useRef } from 'react';
import {
  useScroll,
  useTransform,
  useReducedMotion,
  motion,
  type MotionValue,
} from 'framer-motion';

export const ContainerScroll = ({
  titleComponent,
  children,
}: {
  titleComponent:
    | string
    | React.ReactNode
    | ((scrollYProgress: MotionValue<number>) => React.ReactNode);
  children: React.ReactNode;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 95%', 'center 56%'],
  });
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => {
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

  const scaleDimensions = () => {
    return isMobile ? [0.88, 0.98] : [1.03, 1];
  };

  const rotate = useTransform(scrollYProgress, [0, 0.9, 1], [38, 0, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], scaleDimensions());

  const resolvedTitle =
    typeof titleComponent === 'function'
      ? titleComponent(scrollYProgress)
      : titleComponent;

  return (
    <div
      className="min-h-[100svh] flex items-center justify-center relative px-2 pt-16 pb-24 md:px-8 md:pt-20 md:pb-32 pointer-events-none"
      ref={containerRef}
    >
      <div
        className="w-full relative"
        style={{
          perspective: '1000px',
        }}
      >
        <Header titleComponent={resolvedTitle} />
        <Card
          rotate={prefersReducedMotion ? undefined : rotate}
          scale={prefersReducedMotion ? undefined : scale}
        >
          {children}
        </Card>
      </div>
    </div>
  );
};

export const Header = ({
  translate,
  titleComponent,
}: {
  translate?: MotionValue<number>;
  titleComponent: string | React.ReactNode;
}) => {
  return (
    <motion.div
      style={translate ? { translateY: translate } : undefined}
      className="max-w-5xl mx-auto text-center"
    >
      {titleComponent}
    </motion.div>
  );
};

export const Card = ({
  rotate,
  scale,
  children,
}: {
  rotate?: MotionValue<number>;
  scale?: MotionValue<number>;
  children: React.ReactNode;
}) => {
  return (
    <motion.div
      style={{
        rotateX: rotate,
        scale,
        boxShadow:
          '0 0 0 1px rgba(255, 255, 255, 0.12) inset, 0 2px 4px -1px rgba(9, 9, 11, 0.18), 0 8px 16px -4px rgba(9, 9, 11, 0.16), 0 20px 36px -8px rgba(9, 9, 11, 0.18), 0 40px 68px -16px rgba(6, 78, 59, 0.18), 0 64px 100px -24px rgba(9, 9, 11, 0.14)',
      }}
      className="pointer-events-auto relative max-w-[960px] mx-auto min-h-[27rem] sm:h-[31rem] md:h-[calc(100svh-12.5rem)] md:min-h-[28rem] md:max-h-[38rem] w-full border-[3px] border-[#3B4958] p-3 md:p-4 bg-[#0B0F17] rounded-[32px]"
    >
      {/* Subtle landscape tablet camera dot */}
      <div
        aria-hidden="true"
        className="absolute top-1.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 pointer-events-none"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-slate-700 ring-1 ring-slate-600/60" />
      </div>
      <div className="h-full w-full overflow-hidden rounded-[20px] bg-white ring-1 ring-white/10">
        {children}
      </div>
    </motion.div>
  );
};
