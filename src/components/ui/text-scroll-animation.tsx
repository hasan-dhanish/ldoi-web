import React from 'react';
import {
  motion,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'framer-motion';

export interface TextSegment {
  text: string;
  className?: string;
}

interface RevealWordProps {
  word: string;
  wordIndex: number;
  totalWords: number;
  scrollYProgress: MotionValue<number>;
}

const RevealWord: React.FC<RevealWordProps> = ({
  word,
  wordIndex,
  totalWords,
  scrollYProgress,
}) => {
  const start = (wordIndex / Math.max(1, totalWords)) * 0.36;
  const end = Math.min(0.82, start + 0.36);

  const y = useTransform(scrollYProgress, [start, end], ['115%', '0%']);
  const opacity = useTransform(
    scrollYProgress,
    [start, Math.min(end, start + 0.16)],
    [0, 1]
  );

  return (
    <span className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em]">
      <motion.span
        className="inline-block will-change-transform"
        style={{ y, opacity }}
      >
        {word}
      </motion.span>
    </span>
  );
};

interface TextScrollAnimationProps {
  segments: TextSegment[];
  scrollYProgress: MotionValue<number>;
  className?: string;
  ariaLabel?: string;
}

export const TextScrollAnimation: React.FC<TextScrollAnimationProps> = ({
  segments,
  scrollYProgress,
  className = '',
  ariaLabel,
}) => {
  const prefersReducedMotion = useReducedMotion();

  const totalWords = segments.reduce((sum, seg) => {
    const words = seg.text.trim().split(/\s+/).filter(Boolean);
    return sum + words.length;
  }, 0);

  if (prefersReducedMotion) {
    return (
      <h2 className={className}>
        {segments.map((seg, i) => (
          <span key={i} className={seg.className}>
            {seg.text}
          </span>
        ))}
      </h2>
    );
  }

  let wordCursor = 0;

  return (
    <h2 aria-label={ariaLabel} className={className}>
      {segments.map((segment, segIdx) => {
        const tokens = segment.text.split(/(\s+)/);
        return (
          <span key={segIdx} className={segment.className}>
            {tokens.map((token, tokIdx) => {
              if (!token) return null;
              if (/^\s+$/.test(token)) {
                return <span key={`${segIdx}-ws-${tokIdx}`}>{token}</span>;
              }
              const currentWordIndex = wordCursor++;
              return (
                <RevealWord
                  key={`${segIdx}-word-${tokIdx}`}
                  word={token}
                  wordIndex={currentWordIndex}
                  totalWords={totalWords}
                  scrollYProgress={scrollYProgress}
                />
              );
            })}
          </span>
        );
      })}
    </h2>
  );
};
