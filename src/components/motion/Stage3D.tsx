'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { useReducedMotionSafe } from './useReducedMotionSafe';

/**
 * Scroll-linked 3D entrance: the block starts tilted back in perspective,
 * swings flat as it reaches the middle of the screen, and tips slightly
 * forward as it leaves. Purely transform/opacity, so it stays on the GPU.
 */
export default function Stage3D({
  children,
  className = '',
  tilt = 16,
  depth = 120,
}: {
  children: React.ReactNode;
  className?: string;
  /** max rotateX in degrees at entry */
  tilt?: number;
  /** translateZ pushback in px at entry */
  depth?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });

  const rotateX = useTransform(p, [0, 0.35, 0.7, 1], [tilt, 0, 0, -tilt * 0.35]);
  const z = useTransform(p, [0, 0.35, 0.7, 1], [-depth, 0, 0, -depth * 0.4]);
  const opacity = useTransform(p, [0, 0.15, 0.9, 1], [0.45, 1, 1, 0.8]);

  return (
    <div ref={ref} className={className} style={{ perspective: 1400, perspectiveOrigin: '50% 30%' }}>
      <motion.div
        style={reduce ? undefined : { rotateX, z, opacity, transformOrigin: '50% 0%', willChange: 'transform' }}
      >
        {children}
      </motion.div>
    </div>
  );
}
