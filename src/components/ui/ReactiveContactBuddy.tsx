import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

interface ReactiveContactBuddyProps {
  name: string;
  organization: string;
  channel: 'whatsapp' | 'email';
  submitted: boolean;
}

const POKE_LINES = [
  'Boop! Ready when you are!',
  'Beep boop — let’s ship something cool.',
  'High-five! Fill in the blanks on the left.',
  'Ping me on WhatsApp or Email!',
];

export const ReactiveContactBuddy: React.FC<ReactiveContactBuddyProps> = ({
  name,
  organization,
  channel,
  submitted,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [pokeCount, setPokeCount] = useState(0);
  const [isBlinking, setIsBlinking] = useState(false);

  // Track cursor across the entire viewport so eyes always follow smoothly
  useEffect(() => {
    if (prefersReducedMotion) return;
    const onMove = (e: MouseEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const maxOffset = 7.5;
      const factor = Math.min(1, dist / 260);
      setEyeOffset({
        x: (dx / dist) * maxOffset * factor,
        y: (dy / dist) * maxOffset * factor,
      });
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [prefersReducedMotion]);

  // Occasional natural blink
  useEffect(() => {
    if (prefersReducedMotion) return;
    const interval = window.setInterval(() => {
      setIsBlinking(true);
      window.setTimeout(() => setIsBlinking(false), 140);
    }, 3600);
    return () => window.clearInterval(interval);
  }, [prefersReducedMotion]);

  const bubbleText = submitted
    ? `Woo! ${name ? `${name}, ` : ''}we’re on it!`
    : pokeCount > 0 && !name.trim()
      ? POKE_LINES[(pokeCount - 1) % POKE_LINES.length]
      : name.trim() && organization.trim()
        ? `Ooh, ${name.trim()} from ${organization.trim()}!`
        : name.trim()
          ? `Hey ${name.trim()}! Looking good.`
          : channel === 'whatsapp'
            ? 'Psst… tap me or fill the form!'
            : 'Paper plane mode! Fill me in.';

  const sparkAngles = [0, 60, 120, 180, 240, 300];

  return (
    <div
      ref={containerRef}
      className="relative flex flex-col items-center justify-center select-none py-4"
    >
      {/* Floating Speech Bubble */}
      <AnimatePresence mode="wait">
        <motion.div
          key={bubbleText}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6, scale: 0.95 }}
          transition={{ duration: 0.22 }}
          className="relative mb-5 px-4 py-2.5 rounded-2xl bg-[#181716] text-[#F6F2EA] text-xs sm:text-sm font-medium shadow-[0_14px_30px_-10px_rgba(24,23,22,0.35)] max-w-[270px] text-center"
        >
          <span>{bubbleText}</span>
          <span
            aria-hidden="true"
            className="absolute left-1/2 -bottom-1.5 -translate-x-1/2 w-3 h-3 rotate-45 bg-[#181716]"
          />
        </motion.div>
      </AnimatePresence>

      {/* Clickable Squash-and-Stretch Desk Bot */}
      <motion.button
        type="button"
        onClick={() => setPokeCount((c) => c + 1)}
        whileHover={prefersReducedMotion ? undefined : { scale: 1.04, rotate: -1.5 }}
        whileTap={prefersReducedMotion ? undefined : { scaleX: 1.12, scaleY: 0.88 }}
        animate={
          prefersReducedMotion
            ? undefined
            : submitted
              ? { y: [0, -14, 0], rotate: [0, -4, 4, 0] }
              : { y: [0, -7, 0] }
        }
        transition={
          submitted
            ? { duration: 0.65, ease: [0.22, 1, 0.36, 1] }
            : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
        }
        aria-label="Playful Elldo desk bot — click to poke"
        className="relative cursor-pointer focus:outline-none group"
      >
        {/* Burst sparks on poke or submit */}
        <AnimatePresence>
          {(pokeCount > 0 || submitted) && (
            <div
              key={`sparks-${pokeCount}-${submitted ? '1' : '0'}`}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              {sparkAngles.map((deg) => {
                const rad = (deg * Math.PI) / 180;
                return (
                  <motion.span
                    key={deg}
                    initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                    animate={{
                      x: Math.cos(rad) * 115,
                      y: Math.sin(rad) * 115,
                      scale: 0,
                      opacity: 0,
                    }}
                    transition={{ duration: 0.55, ease: 'easeOut' }}
                    className="absolute w-2.5 h-2.5 rounded-full bg-[#F26422]"
                  />
                );
              })}
            </div>
          )}
        </AnimatePresence>

        {/* Soft floor shadow */}
        <div
          aria-hidden="true"
          className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-36 h-4 rounded-full bg-[#181716]/12 blur-md transition-transform duration-300 group-hover:scale-110"
        />

        <svg
          width="230"
          height="230"
          viewBox="0 0 230 230"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-[0_18px_32px_rgba(24,23,22,0.18)]"
        >
          {/* Antenna */}
          <line
            x1="115"
            y1="44"
            x2="115"
            y2="20"
            stroke="#181716"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <circle
            cx="115"
            cy="17"
            r="9"
            fill={submitted ? '#10B981' : '#F26422'}
            stroke="#181716"
            strokeWidth="4"
          />

          {/* Side Ears / Headphones */}
          <rect
            x="18"
            y="96"
            width="18"
            height="48"
            rx="9"
            fill="#F26422"
            stroke="#181716"
            strokeWidth="5"
          />
          <rect
            x="194"
            y="96"
            width="18"
            height="48"
            rx="9"
            fill="#F26422"
            stroke="#181716"
            strokeWidth="5"
          />

          {/* Bot Chassis */}
          <rect
            x="32"
            y="44"
            width="166"
            height="148"
            rx="42"
            fill="#181716"
          />
          {/* Subtle top highlight */}
          <rect
            x="48"
            y="54"
            width="134"
            height="10"
            rx="5"
            fill="#FFFFFF"
            fillOpacity="0.1"
          />

          {/* Face Visor */}
          <rect
            x="50"
            y="74"
            width="130"
            height="86"
            rx="26"
            fill="#F6F2EA"
          />

          {/* Eyes */}
          {submitted ? (
            <>
              <path
                d="M72 114 Q84 98 96 114"
                stroke="#181716"
                strokeWidth="6"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M134 114 Q146 98 158 114"
                stroke="#181716"
                strokeWidth="6"
                strokeLinecap="round"
                fill="none"
              />
            </>
          ) : (
            <>
              {/* Left Eye Socket & Tracking Pupil */}
              <circle cx="84" cy="112" r="17" fill="#FFFFFF" stroke="#181716" strokeWidth="3.5" />
              {isBlinking ? (
                <line x1="72" y1="112" x2="96" y2="112" stroke="#181716" strokeWidth="5" strokeLinecap="round" />
              ) : (
                <g transform={`translate(${eyeOffset.x}, ${eyeOffset.y})`}>
                  <circle cx="84" cy="112" r="8.5" fill="#181716" />
                  <circle cx="87" cy="109" r="2.6" fill="#FFFFFF" />
                </g>
              )}

              {/* Right Eye Socket & Tracking Pupil */}
              <circle cx="146" cy="112" r="17" fill="#FFFFFF" stroke="#181716" strokeWidth="3.5" />
              {isBlinking ? (
                <line x1="134" y1="112" x2="158" y2="112" stroke="#181716" strokeWidth="5" strokeLinecap="round" />
              ) : (
                <g transform={`translate(${eyeOffset.x}, ${eyeOffset.y})`}>
                  <circle cx="146" cy="112" r="8.5" fill="#181716" />
                  <circle cx="149" cy="109" r="2.6" fill="#FFFFFF" />
                </g>
              )}
            </>
          )}

          {/* Rosy Cheeks */}
          <ellipse cx="66" cy="133" rx="8" ry="4.5" fill="#F26422" fillOpacity="0.35" />
          <ellipse cx="164" cy="133" rx="8" ry="4.5" fill="#F26422" fillOpacity="0.35" />

          {/* Expressive Mouth */}
          {submitted ? (
            <path
              d="M96 134 Q115 152 134 134"
              stroke="#F26422"
              strokeWidth="5.5"
              strokeLinecap="round"
              fill="none"
            />
          ) : name.trim() ? (
            <path
              d="M100 135 Q115 147 130 135"
              stroke="#181716"
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
            />
          ) : (
            <path
              d="M104 137 Q115 143 126 137"
              stroke="#181716"
              strokeWidth="4.5"
              strokeLinecap="round"
              fill="none"
            />
          )}

          {/* Bottom Little Legs / Stand */}
          <rect x="82" y="190" width="18" height="20" rx="9" fill="#181716" />
          <rect x="130" y="190" width="18" height="20" rx="9" fill="#181716" />
        </svg>
      </motion.button>

      <p className="mt-3 text-[11px] font-medium text-[#3F3A34]/70">
        {pokeCount > 0
          ? `Poked ${pokeCount}x · Move cursor or type on the left`
          : 'Try moving your cursor or clicking me'}
      </p>
    </div>
  );
};
