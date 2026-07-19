import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      className={cn("h-7 w-7", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="fc-tile" x1="0" y1="0" x2="28" y2="28">
          <stop offset="0" stopColor="#0F2A1F" />
          <stop offset="1" stopColor="#0A0F0D" />
        </linearGradient>
        <linearGradient id="fc-line" x1="4" y1="22" x2="24" y2="6">
          <stop offset="0" stopColor="#0FA672" />
          <stop offset="1" stopColor="#2DE3A0" />
        </linearGradient>
      </defs>
      <rect x="0.5" y="0.5" width="27" height="27" rx="8" fill="url(#fc-tile)" />
      <rect
        x="0.5"
        y="0.5"
        width="27"
        height="27"
        rx="8"
        stroke="rgba(45,227,160,0.35)"
        strokeWidth="1"
      />
      {/* past: known line */}
      <path
        d="M5.5 19.5 L10.5 13.5 L14 16"
        stroke="url(#fc-line)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* future: cast forward */}
      <path
        d="M14 16 L21.5 8"
        stroke="#2DE3A0"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="0.5 3.6"
      />
      <circle cx="21.5" cy="8" r="2.1" fill="#2DE3A0" />
      <circle cx="21.5" cy="8" r="3.8" fill="#2DE3A0" opacity="0.18" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="text-[17px] font-semibold tracking-[-0.02em] text-ink">
        Future<span className="text-mint">Cast</span>
      </span>
    </span>
  );
}
