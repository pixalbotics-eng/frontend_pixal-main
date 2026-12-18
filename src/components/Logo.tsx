import Image from 'next/image';
import Link from 'next/link';
import { HEADER_LOGO } from '@/images';

interface LogoProps {
  className?: string;
  /** Height classes for the logo image. */
  imageClassName?: string;
}

/** Full transparent PIXALBOTICS lockup used in the navbar and footer. */
export default function Logo({
  className = '',
  imageClassName = 'h-10 sm:h-12 lg:h-[3.9rem]',
}: LogoProps) {
  return (
    <Link
      href="/"
      className={`inline-flex h-auto shrink-0 items-center ${className}`}
      aria-label="Pixalbotics home"
    >
      <Image
        src={HEADER_LOGO}
        alt="Pixalbotics — World of AI"
        width={1200}
        height={252}
        sizes="(min-width: 1024px) 280px, 220px"
        className={`w-auto ${imageClassName}`}
        priority
      />
    </Link>
  );
}
