import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, AnimatePresence } from 'framer-motion';
import { Mail, RotateCcw, Send } from 'lucide-react';

export type BookCallButtonStatus = 'idle' | 'submitting' | 'confirmed';

interface BookACallLottieButtonProps {
  type?: 'button' | 'submit' | 'reset';
  status?: BookCallButtonStatus;
  theme?: 'orange' | 'sage';
  channel?: 'whatsapp' | 'email' | 'call';
  submittingLabel?: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onClickAnimComplete?: () => void;
  onReset?: () => void;
  className?: string;
}

export const BookACallLottieButton: React.FC<BookACallLottieButtonProps> = ({
  type = 'submit',
  status = 'idle',
  theme = 'orange',
  channel = 'call',
  submittingLabel = 'Confirming Call...',
  onClick,
  onClickAnimComplete,
  onReset,
  className = '',
}) => {
  const [hovered, setHovered] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const onCompleteRef = useRef(onClickAnimComplete);
  onCompleteRef.current = onClickAnimComplete;

  useEffect(() => {
    if (status !== 'submitting') return;
    const delay = prefersReducedMotion ? 80 : 850;
    const timer = window.setTimeout(() => {
      onCompleteRef.current?.();
    }, delay);
    return () => window.clearTimeout(timer);
  }, [status, prefersReducedMotion]);

  const isSubmitting = status === 'submitting';
  const isConfirmed = status === 'confirmed';
  const isIdle = status === 'idle';

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isConfirmed) {
      e.preventDefault();
      onReset?.();
      return;
    }
    onClick?.(e);
  };

  return (
    <motion.button
      type={isConfirmed ? 'button' : type}
      onClick={handleClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
      animate={
        isSubmitting && !prefersReducedMotion
          ? { scale: [1, 0.96, 1.02, 1] }
          : { scale: 1 }
      }
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      aria-label={
        isConfirmed
          ? 'Send another request'
          : isSubmitting
            ? 'Sending request'
            : 'Get in Touch'
      }
      className={`relative inline-flex items-center w-[248px] h-[60px] p-[6px] rounded-full bg-[#1E261D] border border-white/15 shadow-[0_10px_28px_-8px_rgba(30,38,29,0.45),inset_0_1px_0_rgba(255,255,255,0.22)] cursor-pointer overflow-hidden select-none focus:outline-none focus-visible:ring-2 ${
        theme === 'sage'
          ? 'focus-visible:ring-[#789575] focus-visible:ring-offset-2 focus-visible:ring-offset-[#E5E8CE]'
          : 'focus-visible:ring-[#D1462F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F2EA]'
      } ${className}`}
    >
      {/* Top glossy highlight rim */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-[3px] h-[1px] rounded-full bg-gradient-to-r from-transparent via-white/45 to-transparent"
      />

      {/* Orange Liquid Pill: bounces slightly on hover, completes full bar on click */}
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={
          isSubmitting
            ? { width: 'calc(100% - 12px)' }
            : hovered && !prefersReducedMotion
              ? { width: ['70px', '84px', '73px', '80px', '74px'] }
              : { width: '70px' }
        }
        transition={
          isSubmitting
            ? { type: 'spring', stiffness: 320, damping: 26 }
            : hovered && !prefersReducedMotion
              ? { duration: 1.35, repeat: Infinity, ease: 'easeInOut' }
              : { type: 'spring', stiffness: 380, damping: 24 }
        }
        className={`absolute left-[6px] top-[6px] bottom-[6px] rounded-full ${
          theme === 'sage'
            ? 'bg-gradient-to-br from-[#8FAD8C] via-[#789575] to-[#5F7A5C] shadow-[0_2px_12px_rgba(120,149,117,0.45)]'
            : 'bg-gradient-to-br from-[#FF8A4C] via-[#D1462F] to-[#E55314] shadow-[0_2px_12px_rgba(209,70,47,0.45)]'
        }`}
      />

      {/* Icon Slot (Left) */}
      <span className="relative z-10 w-[70px] h-full flex items-center justify-center shrink-0">
        <AnimatePresence mode="wait" initial={false}>
          {isSubmitting ? (
            channel === 'email' ? (
              <motion.span
                key="mail"
                className="inline-flex items-center justify-center text-[#181716]"
                initial={{ opacity: 0, scale: 0.6, y: 4 }}
                animate={
                  prefersReducedMotion
                    ? { opacity: 1, scale: 1 }
                    : { opacity: 1, scale: 1, y: [0, -3, 0] }
                }
                transition={{ duration: 0.5 }}
              >
                <Mail className="w-5 h-5" strokeWidth={2.1} />
              </motion.span>
            ) : channel === 'whatsapp' ? (
              <motion.svg
                key="whatsapp"
                viewBox="0 0 24 24"
                className="w-5 h-5 text-[#181716]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ opacity: 0, scale: 0.6 }}
                animate={
                  prefersReducedMotion
                    ? { opacity: 1, scale: 1 }
                    : { opacity: 1, scale: [0.85, 1.08, 1] }
                }
                transition={{ duration: 0.45 }}
              >
                <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
                <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
              </motion.svg>
            ) : (
              <motion.svg
                key="phone"
                viewBox="0 0 24 24"
                className="w-5 h-5 text-[#181716]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ opacity: 0, scale: 0.6, rotate: -20 }}
                animate={
                  prefersReducedMotion
                    ? { opacity: 1, scale: 1 }
                    : {
                        opacity: 1,
                        scale: 1,
                        rotate: [0, -14, 14, -10, 10, 0],
                      }
                }
                transition={{ duration: 0.55 }}
              >
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
              </motion.svg>
            )
          ) : isConfirmed ? (
            <motion.span
              key="reset"
              initial={{ opacity: 0, rotate: -90, scale: 0.7 }}
              animate={{
                opacity: 1,
                rotate: hovered && !prefersReducedMotion ? -35 : 0,
                scale: 1,
              }}
              transition={{ type: 'spring', stiffness: 360, damping: 22 }}
              className="inline-flex items-center justify-center text-[#181716]"
            >
              <RotateCcw className="w-[18px] h-[18px]" strokeWidth={2.2} />
            </motion.span>
          ) : (
            <motion.span
              key="send"
              className="inline-flex items-center justify-center text-[#181716]"
              animate={
                hovered && !prefersReducedMotion
                  ? { x: [0, 4, 0, 3, 0] }
                  : { x: 0 }
              }
              transition={
                hovered && !prefersReducedMotion
                  ? { duration: 1.35, repeat: Infinity, ease: 'easeInOut' }
                  : { type: 'spring', stiffness: 400, damping: 24 }
              }
            >
              <Send className="w-[17px] h-[17px] rotate-45 -translate-x-[1px]" strokeWidth={2.2} />
            </motion.span>
          )}
        </AnimatePresence>
      </span>

      {/* Label with Left-to-Right Soft Wave Glow on Hover */}
      <span className="relative z-10 flex-1 text-center pr-3 font-hero-display text-[14.5px] font-semibold tracking-tight whitespace-nowrap">
        {isSubmitting ? (
          <span className="text-[#181716]">{submittingLabel}</span>
        ) : isConfirmed ? (
          <motion.span
            animate={
              hovered && !prefersReducedMotion
                ? { backgroundPosition: ['120% 0%', '-120% 0%'] }
                : { backgroundPosition: '120% 0%' }
            }
            transition={
              hovered && !prefersReducedMotion
                ? { duration: 1.4, repeat: Infinity, ease: 'linear' }
                : { duration: 0.25 }
            }
            style={{
              backgroundImage:
                'linear-gradient(90deg, #EFE9DD 0%, #EFE9DD 35%, #FFFFFF 50%, #FFB088 58%, #EFE9DD 70%, #EFE9DD 100%)',
              backgroundSize: '220% 100%',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            Send another request
          </motion.span>
        ) : (
          <motion.span
            animate={
              isIdle && hovered && !prefersReducedMotion
                ? { backgroundPosition: ['120% 0%', '-120% 0%'] }
                : { backgroundPosition: '120% 0%' }
            }
            transition={
              isIdle && hovered && !prefersReducedMotion
                ? { duration: 1.4, repeat: Infinity, ease: 'linear' }
                : { duration: 0.25 }
            }
            style={{
              backgroundImage:
                'linear-gradient(90deg, #EFE9DD 0%, #EFE9DD 35%, #FFFFFF 50%, #FFB088 58%, #EFE9DD 70%, #EFE9DD 100%)',
              backgroundSize: '220% 100%',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            Get in Touch
          </motion.span>
        )}
      </span>
    </motion.button>
  );
};
