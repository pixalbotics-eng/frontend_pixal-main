import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

interface LogoProps {
  className?: string;
  showText?: boolean;
  /** force light text (for the always-dark footer) */
  onDark?: boolean;
}

export default function Logo({ className = '', showText = true, onDark = false }: LogoProps) {
  return (
    <Link href="/" className={`group flex items-center gap-2.5 ${className}`} aria-label="Pixalbotics home">
      <span className="relative flex h-9 w-9 items-center justify-center rounded-[10px] bg-brand shadow-[0_3px_0_0_var(--brand-deep)] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:rotate-[-6deg]">
        <Image src="/images/brand/mark-alpha.png" alt="" width={22} height={22} className="h-[22px] w-[22px]" priority />
      </span>
      {showText && (
        <span className={`font-display text-[1.3rem] font-semibold tracking-[-0.035em] ${onDark ? 'text-white' : 'text-ink'}`}>
          pixalbotics
        </span>
      )}
    </Link>
  );
}
