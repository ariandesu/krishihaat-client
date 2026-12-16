import Link from 'next/link';

export function LogoMark() {
  return (
    <svg viewBox="0 0 36 36" aria-hidden="true">
      <rect width="36" height="36" rx="7" fill="#1f7a48" />
      <path d="M18 25V14" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M17.2 17.5C10.6 18 7.6 14.2 7.8 8.2c6-.2 9.8 2.8 9.4 9.3Z" fill="#fff" />
      <path d="M18.8 15.2c-.3-5.2 2.7-8 8.8-7.9.2 5.7-3 8.6-8.8 7.9Z" fill="#8fc9a3" />
      <path d="M7 25h22v4.5H7z" fill="#c92a4b" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="kh-logo" aria-label="KrishiHaat home">
      <LogoMark />
      <span>KrishiHaat</span>
    </Link>
  );
}
