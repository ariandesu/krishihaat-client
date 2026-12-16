import Image from 'next/image';
import { cn } from '@/lib/utils';

const optimised = (src: string) => src.startsWith('/') || src.startsWith('https://i.ibb.co/') || src.startsWith('https://lh3.googleusercontent.com/');

/** Fills its parent, which needs a size and "relative". Photos from unknown hosts skip the optimiser. */
export function FarmImage({ src, alt, sizes = '(max-width: 640px) 100vw, 400px', priority, className }: { src: string; alt: string; sizes?: string; priority?: boolean; className?: string }) {
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} unoptimized={!optimised(src)} className={cn('object-cover', className)} />;
}

/** The small square photo used in tables. */
export function Thumb({ src, alt = '' }: { src: string; alt?: string }) {
  return <span className="relative size-13 flex-none overflow-hidden rounded-[13px]"><FarmImage src={src} alt={alt} sizes="52px" /></span>;
}
