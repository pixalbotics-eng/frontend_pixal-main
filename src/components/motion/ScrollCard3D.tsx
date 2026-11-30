'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Card3D from './Card3D';
import { useReducedMotionSafe } from './useReducedMotionSafe';

type Props = {
  children: React.ReactNode;
  className?: string;
  /** Outer wrapper classes (grid item) */
  wrapperClassName?: string;
  delay?: number;
  maxTilt?: number;
  glare?: boolean;
  as?: 'div' | 'li' | 'article';
  /** Stretch to parent height (equal-height grids). Off by default — on list stacks it balloons each item. */
  fill?: boolean;
};

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * Card shell: scroll-in rise + 3D tilt/glare. One primitive for homepage sections.
 */
export default function ScrollCard3D({
  children,
  className = '',
  wrapperClassName = '',
  delay = 0,
  maxTilt = 10,
  glare = true,
  as = 'div',
  fill = false,
}: Props) {
  const reduce = useReducedMotionSafe();
  const Comp = motion[as];

  return (
    <Comp
      className={`${fill ? 'h-full' : ''} ${wrapperClassName}`}
      initial={reduce ? false : { opacity: 0, y: 20 }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.45, delay: Math.min(delay, 0.18), ease }}
    >
      <Card3D max={reduce ? 0 : maxTilt} glare={!reduce && glare} className={className} fill={fill}>
        {children}
      </Card3D>
    </Comp>
  );
}
