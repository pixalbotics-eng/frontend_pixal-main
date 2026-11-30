'use client';

import { useEffect, useState } from 'react';

/** Like framer's useReducedMotion, but always false on the server and first
 *  client render, so SSR and hydration produce identical markup. */
export function useReducedMotionSafe() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduce(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return reduce;
}
