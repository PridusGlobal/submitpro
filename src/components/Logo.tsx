import Link from "next/link";

// Gradient mark: a document whose corner fold becomes a check, i.e. "submittal, approved"
export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="logo-mark">
      <defs>
        <linearGradient id="sp-grad" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#F472B6" />
          <stop offset="0.38" stopColor="#8B5CF6" />
          <stop offset="0.7" stopColor="#3B82F6" />
          <stop offset="1" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="28" height="28" rx="9" fill="url(#sp-grad)" />
      <path d="M10 9.5h8.5l4 4V22a1.5 1.5 0 0 1-1.5 1.5H10A1.5 1.5 0 0 1 8.5 22V11A1.5 1.5 0 0 1 10 9.5Z" fill="#fff" fillOpacity=".92" />
      <path d="m12 17 2.6 2.6L20 14.2" fill="none" stroke="#6D4AE8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="logo" aria-label="SubmitPro home">
      <LogoMark />
      <span className="logo-word">SubmitPro</span>
    </Link>
  );
}
