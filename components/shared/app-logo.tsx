import type { Route } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { PRODUCT_NAME } from '@/lib/brand';

export function AppLogo({ href = '/dashboard' }: { href?: Route }) {
  return (
    <Link href={href} className="inline-flex items-center" aria-label={`${PRODUCT_NAME} home`}>
      <Image src="/logo.svg" alt={PRODUCT_NAME} width={182} height={36} priority />
    </Link>
  );
}
