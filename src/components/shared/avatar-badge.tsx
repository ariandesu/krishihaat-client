import { FarmImage } from './farm-image';
import { cn } from '@/lib/utils';

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]!.toUpperCase()).join('');

export function AvatarBadge({ name, image, large }: { name: string; image?: string | null; large?: boolean }) {
  return <span className={cn('kh-av relative', large && 'kh-l')} aria-hidden="true">{image ? <FarmImage src={image} alt="" sizes={large ? '96px' : '40px'} /> : initials(name)}</span>;
}
