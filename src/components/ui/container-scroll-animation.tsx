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
  titleComponent: string | React.ReactNode;
  children: React.ReactNode;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 95%', 'center 48%'],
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
    return isMobile ? [0.85, 0.96] : [1.05, 1];
  };

  const rotate = useTransform(scrollYProgress, [0, 1], [20, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], scaleDimensions());
  const translate = useTransform(scrollYProgress, [0, 1], [0, -70]);

  return (
    <div
      className="h-[42rem] md:h-[50rem] flex items-center justify-center relative p-2 md:p-10"
      ref={containerRef}
    >
      <div
        className="py-6 md:py-16 w-full relative"
        style={{
          perspective: '1000px',
        }}
      >
        <Header
          translate={prefersReducedMotion ? undefined : translate}
          titleComponent={titleComponent}
        />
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
          '0 2px 6px rgba(4, 18, 18, 0.25), 0 8px 18px rgba(4, 18, 18, 0.20), 0 20px 36px rgba(4, 18, 18, 0.16), 0 40px 64px rgba(4, 18, 18, 0.12), 0 64px 96px rgba(4, 18, 18, 0.08), 0 0 0 1px rgba(255, 255, 255, 0.08) inset',
      }}
      className="max-w-5xl -mt-6 md:-mt-8 mx-auto h-[30rem] md:h-[36rem] w-full border-4 border-[#475569] p-2 md:p-4 bg-[#0B0F17] rounded-[30px]"
    >
      <div className="h-full w-full overflow-hidden rounded-2xl bg-white">
        {children}
      </div>
    </motion.div>
  );
};
