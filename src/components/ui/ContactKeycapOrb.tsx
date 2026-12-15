import React from 'react';
import { motion, type MotionValue } from 'framer-motion';
import KeycapOrb from './keycap-orb';
import { CONTACT_ORB_KEYCAPS } from './contact-orb-icons';
import type { EnquiryChannel } from '../../lib/enquiry';

interface ContactKeycapOrbProps {
  prefersReducedMotion?: boolean | null;
  opacity?: MotionValue<number>;
  y?: MotionValue<number>;
  scale?: MotionValue<number>;
  onSelectChannel?: (channel: EnquiryChannel) => void;
}

export const ContactKeycapOrb: React.FC<ContactKeycapOrbProps> = ({
  prefersReducedMotion,
  opacity,
  y,
  scale,
  onSelectChannel,
}) => {
  return (
    <motion.div
      style={
        prefersReducedMotion
          ? undefined
          : {
              opacity,
              y,
              scale,
              WebkitMaskImage:
                'radial-gradient(ellipse 58% 54% at 50% 50%, black 42%, transparent 94%)',
              maskImage:
                'radial-gradient(ellipse 58% 54% at 50% 50%, black 42%, transparent 94%)',
            }
      }
      className="hidden lg:flex lg:col-span-6 items-center justify-center"
    >
      <KeycapOrb
        keys={CONTACT_ORB_KEYCAPS}
        rings={10}
        scale={0.7}
        height="500px"
        background="#E5E8CE"
        glow="#789575"
        speed={-0.65}
        palette={{
          ink: { cap: '#243023', legend: '#E5E8CE' },
          ash: { cap: '#D6DAB8', legend: '#243023' },
          cobalt: { cap: '#789575', legend: '#E5E8CE' },
          lime: { cap: '#93AF90', legend: '#1E261D' },
          glass: { cap: '#C9D6B8', legend: '#4F6B4D' },
        }}
        onKeyPress={(key) => {
          if (key.hotkey === 'w') {
            onSelectChannel?.('whatsapp');
          } else if (key.hotkey === 'e' || key.icon === 'at') {
            onSelectChannel?.('email');
          }
        }}
      />
    </motion.div>
  );
};
